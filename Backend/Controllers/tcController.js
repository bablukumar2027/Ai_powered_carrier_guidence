import User from '../Models/User.js';
import TC from '../Models/TC.js';
import Institution from '../Models/Institution.js';
import SchollegeUser from '../Models/schollegeMod.js';

// Search student by unique ID for TC issuance

// Assuming your student model is User

// ... existing functions ...

// NEW: Toggle TC Status directly (Approved/Not Approved)
export const toggleStudentTCStatus = async (req, res) => {
  try {
    const { studentId, status } = req.body; // status will be boolean (true = Approved/Issued, false = Not Approved)

    // Find student and update specifically the tcIssued flag
    const student = await User.findByIdAndUpdate(
      studentId,
      { 
        tcIssued: status,
        // Optional: If approving, generate a temp TC number if none exists
        ...(status && { remarks: 'TC Approved via Management Panel' }) 
      },
      { new: true }
    );

    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }

    res.status(200).json({
      success: true,
      message: `TC Status updated to ${status ? 'Approved' : 'Not Approved'}`,
      student: student
    });

  } catch (error) {
    console.error('Error toggling TC status:', error);
    res.status(500).json({ success: false, message: 'Server error updating status' });
  }
};



export const searchStudentForTC = async (req, res) => {
  try {
    const { uniqueId } = req.params;
    
    if (!uniqueId) {
      return res.status(400).json({ success: false, message: "Unique ID is required" });
    }

    console.log("🔍 TC Search - Request user object:", req.user);
    
    // Get SchollegeUser ID from token (same logic as studentRequestController)
    const userId = req.user.id;
    console.log("🔍 TC Search - Looking up SchollegeUser with ID:", userId);
    const sUser = await SchollegeUser.findById(userId);
    
    if (!sUser) {
      return res.status(404).json({ success: false, message: "Schollege user not found" });
    }
    
    const institutionId = sUser.institutionId;
    console.log("🔍 TC Search - Found institutionId from SchollegeUser:", institutionId);
    
    if (!institutionId) {
      return res.status(400).json({ success: false, message: "Institution ID not found for user" });
    }
    
    const institution = await Institution.findById(institutionId);
    
    if (!institution) {
      return res.status(404).json({ success: false, message: "Institution not found" });
    }

    console.log(`🔍 TC Search - Searching for student: ${uniqueId.toUpperCase()} in institution: ${institution.institutionName}`);

    // Use same search logic as studentRequestController - match by institution name
    let student = await User.findOne({
      uniqueId: uniqueId.toUpperCase(),
      institutionName: { $regex: new RegExp(`^${institution.institutionName}`, 'i') }
    }).select('-password');

    if (!student) {
      console.log(`❌ TC Search - Student not found: ${uniqueId.toUpperCase()} in institution: ${institution.institutionName}`);
      return res.status(404).json({ 
        success: false, 
        message: "Student not found in your institution" 
      });
    }

    console.log(`✅ TC Search - Student found: ${student.name} (${student.uniqueId})`);

    // Check if student has active session at this school
    const currentSession = student.getCurrentSession();
    
    if (!currentSession) {
      return res.status(400).json({ 
        success: false, 
        message: 'Student has no active session' 
      });
    }

    // Check if TC already exists
    const existingTC = await TC.hasActiveTC(student._id);
    
    if (existingTC) {
      return res.status(400).json({ 
        success: false, 
        message: `TC already ${existingTC.tcStatus} for this student`,
        existingTC: existingTC
      });
    }

    // Return student details for TC processing
    res.status(200).json({
      success: true,
      student: {
        _id: student._id,
        name: student.name,
        uniqueId: student.uniqueId,
        email: student.email,
        currentClass: currentSession.class,
        academicYear: currentSession.academicYear,
        admissionDate: currentSession.admittedAt,
        attendancePercentage: student.attendanceData?.percentage || 0,
        behaviorScore: student.behaviorScore || 0,
        tcIssued: student.tcIssued,
        tcNumber: student.tcNumber
      }
    });

  } catch (error) {
    console.error('Error searching student for TC:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Internal server error' 
    });
  }
};

// Issue TC to a student
export const issueTC = async (req, res) => {
  try {
    const { studentId, reasonForLeaving, remarks, hasDues, duesAmount } = req.body;
    
    // Get SchollegeUser ID from token (same logic as studentRequestController)
    const userId = req.user.id;
    const sUser = await SchollegeUser.findById(userId);
    
    if (!sUser) {
      return res.status(404).json({ success: false, message: "Schollege user not found" });
    }
    
    const institutionId = sUser.institutionId;
    const institution = await Institution.findById(institutionId);
    
    if (!institution) {
      return res.status(404).json({ success: false, message: "Institution not found" });
    }

    // Find student
    const student = await User.findById(studentId);
    if (!student) {
      return res.status(404).json({ 
        success: false, 
        message: 'Student not found' 
      });
    }

    // Verify student belongs to this institution using same logic as search
    if (!student.institutionName.match(new RegExp(`^${institution.institutionName}`, 'i'))) {
      return res.status(400).json({ 
        success: false, 
        message: 'Student is not enrolled at your institution' 
      });
    }

    // Get current session
    const currentSession = student.getCurrentSession();
    if (!currentSession) {
      return res.status(400).json({ 
        success: false, 
        message: 'Student has no active session' 
      });
    }

    // Check if TC already exists
    const existingTC = await TC.hasActiveTC(studentId);
    if (existingTC) {
      return res.status(400).json({ 
        success: false, 
        message: `TC already ${existingTC.tcStatus} for this student` 
      });
    }

    // Generate TC number
    const currentYear = new Date().getFullYear();
    const sequence = await TC.countDocuments({}) + 1;
    const paddedSequence = sequence.toString().padStart(6, '0');
    const tcNumber = `TC-${currentYear}-${paddedSequence}`;

    // Create TC record
    const tc = new TC({
      studentId: student._id,
      uniqueId: student.uniqueId,
      studentName: student.name,
      fromSchoolId: institutionId,
      fromSchoolName: institution.institutionName,
      currentClass: currentSession.class,
      lastAcademicYear: currentSession.academicYear,
      reasonForLeaving: reasonForLeaving || "",
      tcStatus: 'issued',
      tcNumber: tcNumber,
      issuedDate: new Date(),
      approvedBy: institutionId,
      approvedDate: new Date(),
      remarks: remarks || "",
      hasDues: hasDues || false,
      duesAmount: duesAmount || 0,
      lastAttendancePercentage: student.attendanceData?.percentage || 0,
    });

    await tc.save();

    // Update student record
    student.tcIssued = true;
    student.tcNumber = tcNumber;
    student.tcIssuedDate = new Date();
    student.tcIssuedBy = institutionId;
    
    // Update current session
    currentSession.status = 'transferred';
    currentSession.tcApproved = true;
    currentSession.leftAt = new Date();
    
    await student.save();

    res.status(200).json({
      success: true,
      message: 'TC issued successfully',
      tc: tc,
      student: {
        name: student.name,
        uniqueId: student.uniqueId,
        tcNumber: tcNumber,
        tcIssuedDate: student.tcIssuedDate
      }
    });

  } catch (error) {
    console.error('Error issuing TC:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Internal server error' 
    });
  }
};

// Get all TCs issued by this school
export const getSchoolTCs = async (req, res) => {
  try {
    // Get SchollegeUser ID from token (same logic as other functions)
    const userId = req.user.id;
    const sUser = await SchollegeUser.findById(userId);
    
    if (!sUser) {
      return res.status(404).json({ success: false, message: "Schollege user not found" });
    }
    
    const institutionId = sUser.institutionId;
    
    const { status, page = 1, limit = 10 } = req.query;

    // Build query
    const query = { fromSchoolId: institutionId };
    if (status) {
      query.tcStatus = status;
    }

    // Get TCs with pagination
    const tcs = await TC.find(query)
      .populate('studentId', 'name uniqueId email')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    // Get total count
    const total = await TC.countDocuments(query);

    res.status(200).json({
      success: true,
      tcs: tcs,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: total,
        pages: Math.ceil(total / limit)
      }
    });

  } catch (error) {
    console.error('Error getting school TCs:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Internal server error' 
    });
  }
};

// Get TC details by TC number
export const getTCByNumber = async (req, res) => {
  try {
    const { tcNumber } = req.params;

    const tc = await TC.findOne({ tcNumber: tcNumber.toUpperCase() })
      .populate('studentId', 'name uniqueId email aadhaarLast4 dateOfBirth')
      .populate('fromSchoolId', 'name address state district')
      .populate('toSchoolId', 'name address state district')
      .populate('approvedBy', 'name');

    if (!tc) {
      return res.status(404).json({ 
        success: false, 
        message: 'TC not found with this number' 
      });
    }

    res.status(200).json({
      success: true,
      tc: tc
    });

  } catch (error) {
    console.error('Error getting TC by number:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Internal server error' 
    });
  }
};

// Check TC status before school change request
export const checkTCStatus = async (req, res) => {
  try {
    const { uniqueId } = req.params;

    // Find student
    const student = await User.findOne({ uniqueId: uniqueId.toUpperCase() });
    
    if (!student) {
      return res.status(404).json({ 
        success: false, 
        message: 'Student not found' 
      });
    }

    // Check if TC is issued
    if (student.tcIssued) {
      return res.status(200).json({
        success: true,
        tcIssued: true,
        tcNumber: student.tcNumber,
        tcIssuedDate: student.tcIssuedDate,
        message: 'TC already issued to this student'
      });
    }

    // Check if there's a pending TC
    const pendingTC = await TC.findOne({ 
      studentId: student._id, 
      tcStatus: 'pending' 
    });

    if (pendingTC) {
      return res.status(200).json({
        success: true,
        tcIssued: false,
        tcPending: true,
        message: 'TC request is pending'
      });
    }

    res.status(200).json({
      success: true,
      tcIssued: false,
      tcPending: false,
      message: 'No TC issued or pending for this student'
    });

  } catch (error) {
    console.error('Error checking TC status:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Internal server error' 
    });
  }
};

// Update TC status (for admin purposes)
export const updateTCStatus = async (req, res) => {
  try {
    const { tcId } = req.params;
    const { status, rejectionReason, remarks } = req.body;

    const tc = await TC.findById(tcId);
    if (!tc) {
      return res.status(404).json({ 
        success: false, 
        message: 'TC not found' 
      });
    }

    // Update status
    tc.tcStatus = status;
    
    if (status === 'rejected') {
      tc.rejectionReason = rejectionReason || '';
    }
    
    if (remarks) {
      tc.remarks = remarks;
    }

    await tc.save();

    res.status(200).json({
      success: true,
      message: 'TC status updated successfully',
      tc: tc
    });

  } catch (error) {
    console.error('Error updating TC status:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Internal server error' 
    });
  }
};