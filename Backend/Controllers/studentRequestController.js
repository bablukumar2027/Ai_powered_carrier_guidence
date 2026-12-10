import StudentRequest from "../Models/StudentRequest.js";
import User from "../Models/User.js";
import Institution from "../Models/Institution.js";
import SchoolChangeRequest from "../Models/SchoolChangeRequest.js";
import SchollegeUser from "../Models/schollegeMod.js"; 
import jwt from "jsonwebtoken";
import { AttendanceController } from "./attendanceManagementController.js";

// ==========================================
//  STUDENT REGISTRATION REQUESTS (Initial Sign up)
// ==========================================

/**
 * @desc Get student registration requests for institution dashboard
 * @route GET /api/student-requests/institution/:institutionId
 */
export const getInstitutionRequests = async (req, res) => {
  try {
    // Support both param and user-based fetching
    let institutionId = req.params.institutionId;
    
    // If accessed via route without param, get from token
    if (!institutionId || institutionId === 'institution') {
       const userId = req.user.userId || req.user.id;
       const sUser = await SchollegeUser.findById(userId);
       if(sUser) institutionId = sUser.institutionId;
    }

    const institution = await Institution.findById(institutionId);
    if (!institution) return res.status(404).json({ success: false, message: "Institution not found" });

    const institutionNameLower = institution.institutionName.toLowerCase();
    const expectedType = institution.institutionType === "school" ? "School" : "College";

    const requests = await StudentRequest.find({
      status: "pending",
      institutionType: expectedType,
      institutionName: { $regex: new RegExp(`^${institutionNameLower}$`, 'i') }
    }).sort({ createdAt: -1 });

    res.status(200).json({ success: true, count: requests.length, requests });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc Approve a student REGISTRATION request
 */
export const approveRequest = async (req, res) => {
  try {
    const { requestId } = req.params;
    
    console.log('🔍 Approve request - req.user:', JSON.stringify(req.user, null, 2));
    
    // 1. Authenticate User - handle different user ID formats
    let userId = req.user.id || req.user.userId || req.user._id;
    console.log('🔍 Looking for SchollegeUser with ID:', userId);
    
    const sUser = await SchollegeUser.findById(userId);
    if (!sUser) {
      console.log('❌ SchollegeUser not found with ID:', userId);
      return res.status(404).json({ success: false, message: "Schollege user not found" });
    }
    
    console.log('✅ Found SchollegeUser:', sUser._id, 'institutionId:', sUser.institutionId);
    
    // 2. Validate Institution
    console.log('🔍 Looking for Institution with ID:', sUser.institutionId);
    const institution = await Institution.findById(sUser.institutionId);
    if (!institution) {
      console.log('❌ Institution not found with ID:', sUser.institutionId);
      return res.status(404).json({ success: false, message: "Institution not found for your account" });
    }
    
    console.log('✅ Found Institution:', institution.institutionName, 'type:', institution.institutionType);
    
    // 3. Find Request
    console.log('🔍 Looking for StudentRequest with ID:', requestId);
    const request = await StudentRequest.findById(requestId);
    if (!request) {
      console.log('❌ StudentRequest not found with ID:', requestId);
      return res.status(404).json({ success: false, message: "Request not found" });
    }
    
    if (request.status !== "pending") {
      console.log('❌ Request not pending. Current status:', request.status);
      return res.status(404).json({ success: false, message: "Request has already been processed" });
    }
    
    console.log('✅ Found StudentRequest:', request.name, 'status:', request.status, 'institutionName:', request.institutionName);

    // 4. Permission Check
    const institutionNameLower = institution.institutionName.toLowerCase();
    const expectedType = institution.institutionType === "school" ? "School" : "College";
    
    console.log('🔍 Permission check:');
    console.log('  - Request institutionType:', request.institutionType, 'Expected:', expectedType);
    console.log('  - Request institutionName:', request.institutionName.toLowerCase(), 'Expected:', institutionNameLower);
    
    if (request.institutionType !== expectedType || 
        request.institutionName.toLowerCase() !== institutionNameLower) {
      console.log('❌ Permission denied - institution mismatch');
      return res.status(403).json({ 
        success: false, 
        message: "You can only approve requests for your institution",
        details: {
          yourInstitution: institution.institutionName,
          yourType: institution.institutionType,
          requestInstitution: request.institutionName,
          requestType: request.institutionType
        }
      });
    }
    
    console.log('✅ Permission check passed');

    // ============================================================
    // 🛠️ FIX: UNIQUE ID CONFLICT HANDLER
    // ============================================================
    
    let finalUniqueId = request.uniqueId;

    // Step A: If ID is null/empty, generate it
    if (!finalUniqueId) {
        const prefix = request.name.substring(0, 3).toUpperCase();
        const randomNum = Math.floor(100000 + Math.random() * 900000);
        finalUniqueId = `${prefix}${randomNum}`;
        console.log(`⚠️ Unique ID missing. Generated new ID: ${finalUniqueId}`);
    }

    // Step B: Check if ID exists in User table
    const existingUser = await User.findOne({ uniqueId: finalUniqueId });
    if (existingUser) {
        console.log(`⚠️ Conflict: ID ${finalUniqueId} already exists.`);
        // Add random 4 digit suffix
        const randomSuffix = Math.floor(1000 + Math.random() * 9000);
        finalUniqueId = `${finalUniqueId}-${randomSuffix}`;
        console.log(`✅ Solved: New Unique ID is ${finalUniqueId}`);
    }

    // Aadhaar Logic
    const aadhaarNumber = request.aadharAbcId || finalUniqueId;
    const aadhaarHash = await User.hashAadhaar(aadhaarNumber);
    const aadhaarLast4 = aadhaarNumber.slice(-4);

    // ============================================================
    // 🛠️ END FIX
    // ============================================================

    // 5. Create User
    const newUser = new User({
      uniqueId: finalUniqueId, 
      name: request.name,
      email: request.email,
      password: request.password,
      role: "user",
      institutionType: request.institutionType,
      currentClass: request.currentClass,
      degree: request.degree,
      year: request.year,
      institutionName: request.institutionName,
      schoolCollege: request.schoolCollege, 
      mobile: request.mobile,
      parentName: request.parentName,
      parentMobile: request.parentMobile,
      aadharAbcId: request.aadharAbcId || '',
      interests: request.interests,
      address: request.address || '',
      pincode: request.pincode || '',
      state: request.state || '',
      district: request.district || '',
      requestStatus: "approved",
      originalRequest: request._id,
      aadhaarHash: aadhaarHash,
      aadhaarLast4: aadhaarLast4,
      dateOfBirth: request.dateOfBirth ? new Date(request.dateOfBirth) : new Date('2000-01-01'),
      parents: {
        fatherName: request.parentName || "Not Provided",
        motherName: request.motherName || "Not Provided"
      },
      sessions: [{
        academicYear: `${new Date().getFullYear()}-${new Date().getFullYear() + 1}`,
        schoolId: institution._id,
        schoolName: institution.institutionName,
        class: request.currentClass || request.degree || "N/A",
        status: "active",
        tcApproved: false,
        admittedAt: new Date()
      }]
    });

    console.log(`💾 Saving user: ${newUser.name} with ID: ${newUser.uniqueId}`);
    await newUser.save();

    // 6. Auto-register for attendance
    const attendanceRecord = await AttendanceController.autoRegisterStudentForAttendance({
      uniqueId: newUser.uniqueId,
      name: newUser.name,
      schoolId: institution._id,
      currentClass: newUser.currentClass,
      sessions: newUser.sessions
    });

    // 7. Update Request Status
    request.status = "approved";
    request.uniqueId = finalUniqueId; 
    request.processedBy = institution._id;
    request.processedAt = new Date();
    await request.save();

    res.status(200).json({ 
      success: true, 
      message: "Approved successfully",
      student: {
        name: newUser.name,
        uniqueId: newUser.uniqueId,
        institutionName: newUser.institutionName,
        attendanceRegistered: !!attendanceRecord
      }
    });

  } catch (error) {
    console.error('❌ Approval error:', error);
    
    // ============================================================
    // 🛠️ IMPROVED ERROR MESSAGE FOR DUPLICATES
    // ============================================================
    if (error.code === 11000) {
        // Find which field is duplicate
        const field = Object.keys(error.keyValue)[0];
        const value = error.keyValue[field];
        
        return res.status(400).json({ 
            success: false, 
            message: `Approval Failed: The ${field} '${value}' is already registered with another student.` 
        });
    }

    res.status(500).json({ 
      success: false, 
      message: error.message,
      details: error.errors ? Object.keys(error.errors) : null
    });
  }
};

/**
 * @desc Reject a student REGISTRATION request
 */
export const rejectRequest = async (req, res) => {
  try {
    const { requestId } = req.params;
    const { rejectionReason } = req.body;

    console.log('🔍 Reject request - req.user:', JSON.stringify(req.user, null, 2));
    console.log('🔍 Rejecting request ID:', requestId, 'Reason:', rejectionReason);

    // Get authenticated user's institution - handle different user ID formats
    let userId = req.user.id || req.user.userId || req.user._id;
    console.log('🔍 Looking for SchollegeUser with ID:', userId);
    
    const sUser = await SchollegeUser.findById(userId);
    if (!sUser) {
      console.log('❌ SchollegeUser not found with ID:', userId);
      return res.status(404).json({ success: false, message: "Schollege user not found" });
    }

    console.log('🔍 Looking for Institution with ID:', sUser.institutionId);
    const institution = await Institution.findById(sUser.institutionId);
    if (!institution) {
      console.log('❌ Institution not found with ID:', sUser.institutionId);
      return res.status(404).json({ success: false, message: "Institution not found" });
    }

    console.log('✅ Found Institution:', institution.institutionName, 'type:', institution.institutionType);

    console.log('🔍 Looking for StudentRequest with ID:', requestId);
    const request = await StudentRequest.findById(requestId);
    if (!request) {
      console.log('❌ StudentRequest not found with ID:', requestId);
      return res.status(404).json({ success: false, message: "Request not found" });
    }

    if (request.status !== "pending") {
      console.log('❌ Request not pending. Current status:', request.status);
      return res.status(400).json({ success: false, message: "Request has already been processed" });
    }

    console.log('✅ Found StudentRequest:', request.name, 'status:', request.status, 'institutionName:', request.institutionName);

    // Validate that the request belongs to this institution
    const institutionNameLower = institution.institutionName.toLowerCase();
    const expectedType = institution.institutionType === "school" ? "School" : "College";
    
    console.log('🔍 Permission check:');
    console.log('  - Request institutionType:', request.institutionType, 'Expected:', expectedType);
    console.log('  - Request institutionName:', request.institutionName.toLowerCase(), 'Expected:', institutionNameLower);
    
    if (request.institutionType !== expectedType || 
        request.institutionName.toLowerCase() !== institutionNameLower) {
      console.log('❌ Permission denied - institution mismatch');
      return res.status(403).json({ 
        success: false, 
        message: "You can only reject requests for your institution",
        details: {
          yourInstitution: institution.institutionName,
          yourType: institution.institutionType,
          requestInstitution: request.institutionName,
          requestType: request.institutionType
        }
      });
    }

    console.log('✅ Permission check passed - rejecting request');

    // Update request status
    request.status = "rejected";
    request.processedAt = new Date();
    request.rejectionReason = rejectionReason || "Rejected by institution";
    request.processedBy = institution._id;
    request.canReRegister = true; // Allow student to try again with different institution
    await request.save();

    console.log('✅ Request successfully rejected - student can re-register');

    res.status(200).json({ 
      success: true, 
      message: "Request rejected successfully. Student can register again with a different institution.",
      request: {
        id: request._id,
        name: request.name,
        status: request.status,
        rejectionReason: request.rejectionReason,
        canReRegister: request.canReRegister
      }
    });
  } catch (error) {
    console.error('❌ Error rejecting request:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// ==========================================
//  SCHOOL CHANGE / TRANSFER REQUESTS
// ==========================================

/**
 * @desc Submit school change request (Student Side)
 */
export const submitSchoolChangeRequest = async (req, res) => {
  try {
    const { oldSchool, newSchool, reason, academicYear, uniqueId, studentName, email } = req.body;

    console.log('📝 Submitting school change request:', {
      oldSchool,
      newSchool,
      uniqueId,
      studentName
    });

    if (!oldSchool || !newSchool || !reason || !academicYear || !uniqueId) {
      return res.status(400).json({ success: false, message: "All fields are required" });
    }

    const existing = await SchoolChangeRequest.findOne({ 
      uniqueId: uniqueId.toUpperCase(), 
      status: { $in: ['pending', 'current_approved'] } 
    });
    if (existing) return res.status(400).json({ success: false, message: "Request already in process." });

    const newRequest = new SchoolChangeRequest({
      uniqueId: uniqueId.toUpperCase(),
      studentName,
      email,
      oldSchool: oldSchool.trim(),
      newSchool: newSchool.trim(),
      reason: reason.trim(),
      academicYear: academicYear.trim(),
      status: 'pending',
      currentSchoolApproval: false,
      newSchoolApproval: false,
      requestedAt: new Date()
    });

    await newRequest.save();

    console.log(`✅ School change request created: ${newRequest._id}`);
    console.log(`📍 From: ${newRequest.oldSchool} To: ${newRequest.newSchool}`);

    await User.findOneAndUpdate(
      { uniqueId: uniqueId.toUpperCase() },
      { $set: { schoolChangeStatus: 'pending', schoolChangeRequest: newRequest._id } }
    );

    res.status(201).json({ success: true, message: "Request submitted", request: newRequest });
  } catch (error) {
    console.error('❌ Error submitting school change request:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc Get requests pending for CURRENT school (Outgoing)
 */
export const getPendingCurrentSchoolRequests = async (req, res) => {
  try {
    const userId = req.user.id; // For schollege users, token contains { user: { id } }
    const sUser = await SchollegeUser.findById(userId);
    if (!sUser) return res.status(404).json({ message: "User not found" });
    
    if (!sUser.institutionId) {
      return res.status(400).json({ success: false, message: "Institution ID not found for user" });
    }
    
    const institution = await Institution.findById(sUser.institutionId);
    if (!institution) return res.status(404).json({ message: "Institution not found" });

    console.log(`🔍 Looking for outgoing requests from: ${institution.institutionName}`);

    // Match oldSchool name case-insensitive with exact match
    const requests = await SchoolChangeRequest.find({
      oldSchool: { $regex: new RegExp(`^${institution.institutionName}$`, 'i') }, // Exact match
      status: 'pending',
      currentSchoolApproval: false
    }).sort({ requestedAt: -1 });

    console.log(`📋 Found ${requests.length} outgoing requests for: ${institution.institutionName}`);

    res.status(200).json({ success: true, requests, institutionType: 'current' });
  } catch (error) {
    console.error('❌ Error getting current school requests:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc Get requests pending for NEW school (Incoming)
 */
export const getPendingNewSchoolRequests = async (req, res) => {
  try {
    const userId = req.user.id; // For schollege users, token contains { user: { id } }
    const sUser = await SchollegeUser.findById(userId);
    
    if (!sUser) {
      return res.status(404).json({ message: "User not found" });
    }
    
    if (!sUser.institutionId) {
      return res.status(400).json({ success: false, message: "Institution ID not found for user" });
    }
    
    const institution = await Institution.findById(sUser.institutionId);
    
    if (!institution) {
      return res.status(404).json({ message: "Institution not found" });
    }

    console.log(`🔍 Looking for incoming requests to: ${institution.institutionName}`);

    // Only show requests that have been approved by the OLD school
    const requests = await SchoolChangeRequest.find({
      newSchool: { $regex: new RegExp(`^${institution.institutionName}$`, 'i') },
      status: 'current_approved',
      currentSchoolApproval: true,
      newSchoolApproval: false
    }).sort({ currentSchoolApprovedAt: -1 });

    console.log(`📋 Found ${requests.length} incoming requests for: ${institution.institutionName}`);

    res.status(200).json({ success: true, requests, institutionType: 'new' });
  } catch (error) {
    console.error('❌ Error getting new school requests:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc Step 1: Current School Approves (Releases Student)
 */
export const approveCurrentSchoolRequest = async (req, res) => {
  try {
    const { requestId } = req.params;
    const userId = req.user.id; // For schollege users, token contains { user: { id } }
    const sUser = await SchollegeUser.findById(userId);
    const institution = await Institution.findById(sUser.institutionId);

    const request = await SchoolChangeRequest.findById(requestId);
    if (!request) return res.status(404).json({ message: "Request not found" });

    // Validate ownership logic here if needed

    request.status = 'current_approved';
    request.currentSchoolApproval = true;
    request.currentSchoolApprovedAt = new Date();
    request.currentSchoolApprovedBy = institution._id;
    await request.save();

    res.status(200).json({ success: true, message: "Student released. Sent to new institution." });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc Step 2: New School Approves (Admits Student) + TRANSFERS DATA
 */
export const approveNewSchoolRequest = async (req, res) => {
  try {
    const { requestId } = req.params;
    const userId = req.user.id; // For schollege users, token contains { user: { id } }
    const sUser = await SchollegeUser.findById(userId);
    const institution = await Institution.findById(sUser.institutionId);

    const request = await SchoolChangeRequest.findById(requestId);
    if (!request) return res.status(404).json({ message: "Request not found" });

    if (request.status !== 'current_approved') {
        return res.status(400).json({ message: "Current school hasn't approved yet." });
    }

    // 1. Update Request Status
    request.status = 'completed';
    request.newSchoolApproval = true;
    request.newSchoolApprovedAt = new Date();
    request.newSchoolApprovedBy = institution._id;
    await request.save();

    // 2. AUTOMATICALLY TRANSFER STUDENT
    const user = await User.findOne({ uniqueId: request.uniqueId });
    if (user) {
        // Close old session
        if (user.sessions?.length > 0) {
            const currentSess = user.sessions.find(s => s.status === 'active');
            if (currentSess) {
                currentSess.status = 'transferred';
                currentSess.leftAt = new Date();
                currentSess.tcApproved = true; // Auto-approve TC on release
            }
        }

        // Add new session
        user.sessions.push({
            academicYear: request.academicYear,
            schoolId: institution._id,
            schoolName: institution.institutionName,
            class: user.currentClass || "Assigned on Arrival",
            status: "active",
            admittedAt: new Date()
        });

        // Update Profile Fields
        user.institutionName = institution.institutionName;
        user.schoolCollege = institution.institutionName;
        user.institutionType = institution.institutionType === 'school' ? 'School' : 'College';
        user.schoolChangeStatus = 'completed'; // Clear pending

        // Reset attendance and behavior to 0 for new school
        user.attendanceData = {
          last30Days: 0,
          lastUpdated: null,
          percentage: 0
        };
        user.behaviorScore = 0;

        console.log(`🔄 Reset attendance and behavior for student ${user.uniqueId} on transfer to ${institution.institutionName}`);

        await user.save();
    }

    res.status(200).json({ success: true, message: "Student admitted and transferred successfully." });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc Reject a transfer request
 */
export const rejectSchoolChangeRequest = async (req, res) => {
  try {
    const { requestId } = req.params;
    const { rejectionReason } = req.body;
    
    const request = await SchoolChangeRequest.findById(requestId);
    if (!request) return res.status(404).json({ message: "Not found" });

    request.status = 'rejected';
    request.rejectionReason = rejectionReason || 'Rejected by institution';
    request.processedAt = new Date();
    await request.save();

    // Reset User Status
    await User.findOneAndUpdate(
        { uniqueId: request.uniqueId },
        { $set: { schoolChangeStatus: 'rejected' } }
    );

    res.status(200).json({ success: true, message: "Request rejected" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ==========================================
//  GENERAL HELPERS
// ==========================================

/**
 * @desc Get approved students for the logged-in institution
 */
export const getInstitutionStudents = async (req, res) => {
  try {
    const userId = req.user.id; // For schollege users, token contains { user: { id } }
    const sUser = await SchollegeUser.findById(userId);
    
    if (!sUser) {
      return res.status(404).json({ success: false, message: "Schollege user not found" });
    }
    
    if (!sUser.institutionId) {
      return res.status(400).json({ success: false, message: "Institution ID not found for user" });
    }
    
    const institution = await Institution.findById(sUser.institutionId);
    
    if (!institution) {
      return res.status(404).json({ success: false, message: "Institution not found" });
    }

    console.log(`📋 Fetching students for institution: ${institution.institutionName}`);

    // Find active users matching this institution
    const students = await User.find({
      role: "user",
      // Regex allows for slight name variations or case differences
      institutionName: { $regex: new RegExp(`^${institution.institutionName}`, 'i') }
    }).select('-password').sort({ createdAt: -1 });

    console.log(`✅ Found ${students.length} students for institution: ${institution.institutionName}`);
    res.status(200).json({ success: true, count: students.length, students });
  } catch (error) {
    console.error('❌ Get institution students error:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc Search student by unique ID
 */
export const searchStudentByUniqueId = async (req, res) => {
  try {
    const { uniqueId } = req.params;
    
    if (!uniqueId) {
      return res.status(400).json({ success: false, message: "Unique ID is required" });
    }

    console.log("🔍 Request user object:", req.user);
    
    // Validate req.user structure
    if (!req.user || !req.user.id) {
      console.log("❌ Invalid user structure in request:", req.user);
      return res.status(401).json({ success: false, message: "Invalid authentication token" });
    }
    
    // Get SchollegeUser ID from token
    const userId = req.user.id;
    console.log("🔍 Looking up SchollegeUser with ID:", userId);
    
    // Try to find SchollegeUser with better error handling
    let sUser;
    try {
      sUser = await SchollegeUser.findById(userId);
    } catch (dbError) {
      console.error("❌ Database error finding SchollegeUser:", dbError.message);
      return res.status(500).json({ success: false, message: "Database error occurred" });
    }
    
    if (!sUser) {
      console.log("❌ SchollegeUser not found for ID:", userId);
      // Try alternative lookup - maybe the user ID is in a different format
      try {
        sUser = await SchollegeUser.findOne({ 
          $or: [
            { _id: userId },
            { userId: userId },
            { email: req.user.email }
          ]
        });
      } catch (altError) {
        console.error("❌ Alternative lookup failed:", altError.message);
      }
      
      if (!sUser) {
        return res.status(404).json({ 
          success: false, 
          message: "Schollege user not found. Please ensure you are logged in with the correct credentials." 
        });
      }
    }
    
    const institutionId = sUser.institutionId;
    console.log("🔍 Found institutionId from SchollegeUser:", institutionId);
    
    if (!institutionId) {
      return res.status(400).json({ success: false, message: "Institution ID not found for user" });
    }
    
    const institution = await Institution.findById(institutionId);
    
    if (!institution) {
      return res.status(404).json({ success: false, message: "Institution not found" });
    }

    console.log(`🔍 Searching for student: ${uniqueId.toUpperCase()} in institution: ${institution.institutionName}`);

    let student = await User.findOne({
      uniqueId: uniqueId.toUpperCase(),
      institutionName: { $regex: new RegExp(`^${institution.institutionName}`, 'i') }
    }).select('-password');

    if (!student) {
      console.log(`❌ Student not found: ${uniqueId.toUpperCase()} in institution: ${institution.institutionName}`);
      return res.status(404).json({ success: false, message: "Student not found in your institution" });
    }

    console.log(`✅ Student found: ${student.name} (${student.uniqueId})`);
    res.status(200).json({ success: true, student });
  } catch (error) {
    console.error('❌ Search student error:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getAllInstitutions = async (req, res) => {
  try {
    const institutions = await Institution.find({}).select('institutionName institutionType').sort({ institutionName: 1 });
    res.status(200).json({ success: true, institutions });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getMyRequests = async (req, res) => {
  try {
    const decoded = jwt.verify(req.headers.authorization.split(" ")[1], process.env.JWT_SECRET);
    const user = await User.findById(decoded.userId);
    const requests = await SchoolChangeRequest.find({ uniqueId: user.uniqueId }).sort({ requestedAt: -1 });
    res.status(200).json({ success: true, requests });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getAllRequests = async (req, res) => { /* Admin Use Only */ };

/**
 * @desc Withdraw/Cancel school change request (Student Side)
 */
export const withdrawSchoolChangeRequest = async (req, res) => {
  try {
    const { requestId } = req.params;
    const token = req.headers.authorization?.split(" ")[1];
    
    if (!token) {
      return res.status(401).json({ success: false, message: "Authentication required" });
    }
    
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);
    
    if (!user) {
      return res.status(401).json({ success: false, message: "Invalid authentication" });
    }

    const request = await SchoolChangeRequest.findById(requestId);
    if (!request) {
      return res.status(404).json({ success: false, message: "Request not found" });
    }

    // Check if this request belongs to the authenticated user
    if (request.uniqueId !== user.uniqueId) {
      return res.status(403).json({ success: false, message: "Unauthorized to withdraw this request" });
    }

    // Check if request can be withdrawn (only pending or current_approved)
    if (!['pending', 'current_approved'].includes(request.status)) {
      return res.status(400).json({ 
        success: false, 
        message: "Cannot withdraw request at this stage. Request already processed by new institution." 
      });
    }

    // Update request status
    request.status = 'cancelled';
    request.processedAt = new Date();
    request.rejectionReason = 'Withdrawn by student';
    await request.save();

    // Reset user's school change status
    await User.findOneAndUpdate(
      { uniqueId: user.uniqueId },
      { 
        $unset: { schoolChangeStatus: 1, schoolChangeRequest: 1 }
      }
    );

    res.status(200).json({ 
      success: true, 
      message: "Request withdrawn successfully. You can continue at your current institution." 
    });

  } catch (error) {
    console.error('Withdraw request error:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc Get all pending school change requests (for institutions)
 */
export const getPendingSchoolChangeRequests = async (req, res) => {
  try {
    const userId = req.user.id; // For schollege users, token contains { user: { id } }
    const sUser = await SchollegeUser.findById(userId);
    if (!sUser) return res.status(404).json({ message: "User not found" });
    
    const institution = await Institution.findById(sUser.institutionId);
    if (!institution) return res.status(404).json({ message: "Institution not found" });

    // Get both outgoing and incoming requests
    const outgoingRequests = await SchoolChangeRequest.find({
      oldSchool: { $regex: new RegExp(`^${institution.institutionName}$`, 'i') },
      status: { $in: ['pending', 'current_approved'] }
    });

    const incomingRequests = await SchoolChangeRequest.find({
      newSchool: { $regex: new RegExp(`^${institution.institutionName}$`, 'i') },
      status: { $in: ['current_approved', 'pending'] }
    });

    const allRequests = [...outgoingRequests, ...incomingRequests].sort((a, b) => 
      new Date(b.requestedAt) - new Date(a.requestedAt)
    );

    res.status(200).json({ success: true, requests: allRequests });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc Approve school change request (generic approval)
 */
export const approveSchoolChangeRequest = async (req, res) => {
  try {
    const { requestId } = req.params;
    const userId = req.user.id; // For schollege users, token contains { user: { id } }
    const sUser = await SchollegeUser.findById(userId);
    const institution = await Institution.findById(sUser.institutionId);

    const request = await SchoolChangeRequest.findById(requestId);
    if (!request) return res.status(404).json({ message: "Request not found" });

    // Check if this is the current school (outgoing) or new school (incoming)
    const isCurrentSchool = institution.institutionName.toLowerCase() === request.oldSchool.toLowerCase();
    const isNewSchool = institution.institutionName.toLowerCase() === request.newSchool.toLowerCase();

    if (isCurrentSchool && !request.currentSchoolApproval) {
      // Current school approval
      request.status = 'current_approved';
      request.currentSchoolApproval = true;
      request.currentSchoolApprovedAt = new Date();
      request.currentSchoolApprovedBy = institution._id;
      
      await request.save();
      return res.status(200).json({ success: true, message: "Current school approval granted." });

    } else if (isNewSchool && request.currentSchoolApproval && !request.newSchoolApproval) {
      // New school approval - complete the transfer
      request.status = 'completed';
      request.newSchoolApproval = true;
      request.newSchoolApprovedAt = new Date();
      request.newSchoolApprovedBy = institution._id;
      
      await request.save();

      // Transfer student data
      const user = await User.findOne({ uniqueId: request.uniqueId });
      if (user) {
        // Close old session
        if (user.sessions?.length > 0) {
          const currentSess = user.sessions.find(s => s.status === 'active');
          if (currentSess) {
            currentSess.status = 'transferred';
            currentSess.leftAt = new Date();
            currentSess.tcApproved = true;
          }
        }

        // Add new session
        user.sessions.push({
          academicYear: request.academicYear,
          schoolId: institution._id,
          schoolName: institution.institutionName,
          class: user.currentClass || "Assigned on Arrival",
          status: "active",
          admittedAt: new Date()
        });

        // Update profile
        user.institutionName = institution.institutionName;
        user.schoolCollege = institution.institutionName;
        user.institutionType = institution.institutionType === 'school' ? 'School' : 'College';
        user.schoolChangeStatus = 'completed';

        // Reset attendance and behavior data for new school
        user.attendanceData = {
          last30Days: 0,
          lastUpdated: null,
          percentage: 0
        };
        user.behaviorScore = 0;

        await user.save();
      }
      return res.status(200).json({ success: true, message: "Transfer completed successfully." });
    } else {
      return res.status(400).json({ message: "Cannot approve this request at this stage." });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};