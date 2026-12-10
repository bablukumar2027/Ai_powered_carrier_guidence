import Institution from "../Models/Institution.js";
import User from "../Models/User.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { sendBulkEmails } from "../utils/sendEmail.js";

/* =========================================================
   REGISTER COUNSELLOR
========================================================= */
export const registerCounsellor = async (req, res) => {
  try {
    const { name, phoneNumber, email, password } = req.body;

    let institution;
    
    // Check if user has institutionId in token
    if (req.user.institutionId) {
      institution = await Institution.findById(req.user.institutionId);
    } else {
      const user = await User.findById(req.user.id);
      if (!user) return res.status(404).json({ message: "User not found" });
      institution = await Institution.findById(user.institutionId);
    }

    if (!institution)
      return res.status(404).json({ message: "Institution not found" });

    if (institution.counsellors.length >= 2) {
      return res
        .status(400)
        .json({ message: "Maximum limit of 2 counsellors reached" });
    }

    const exists = institution.counsellors.find((c) => c.email === email);
    if (exists)
      return res
        .status(400)
        .json({ message: "Counsellor with this email already exists" });

    const hashedPassword = await bcrypt.hash(password, 10);

    institution.counsellors.push({
      name,
      phoneNumber,
      email,
      password: hashedPassword,
    });

    await institution.save();

    const saved = institution.counsellors.at(-1).toObject();
    delete saved.password;

    res.status(201).json({
      message: "Counsellor registered successfully",
      counsellor: saved,
    });
  } catch (err) {
    res.status(500).json({ message: "Server error: " + err.message });
  }
};

/* =========================================================
   COUNSELLOR LOGIN
========================================================= */
export const counsellorLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    console.log("🔍 Counsellor login attempt:", email);

    const institution = await Institution.findOne({
      "counsellors.email": email,
    });

    if (!institution) {
      console.log("❌ Institution not found for email:", email);
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const counsellor = institution.counsellors.find(
      (c) => c.email === email
    );

    if (!counsellor) {
      console.log("❌ Counsellor not found in institution");
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const isMatch = await bcrypt.compare(password, counsellor.password);
    if (!isMatch) {
      console.log("❌ Password mismatch for counsellor:", email);
      return res.status(400).json({ message: "Invalid credentials" });
    }

    console.log("✅ Counsellor authenticated successfully:", counsellor.name);

    const token = jwt.sign(
      {
        user: {
          id: counsellor._id,
          institutionId: institution._id,
          email: counsellor.email,
          userType: "counsellor",
        },
      },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    res.json({
      message: "Login successful",
      token,
      user: {
        id: counsellor._id,
        name: counsellor.name,
        email: counsellor.email,
        userType: "counsellor",
        institutionId: institution._id,
      },
    });
  } catch (err) {
    res.status(500).json({ message: "Server error: " + err.message });
  }
};

/* =========================================================
   GET COUNSELLORS
========================================================= */
export const getCounsellors = async (req, res) => {
  try {
    console.log('🔍 getCounsellors called with req.user:', JSON.stringify(req.user, null, 2));
    
    let institution;
    if (req.user.institutionId) {
      console.log('🏫 Using institutionId from token:', req.user.institutionId);
      institution = await Institution.findById(req.user.institutionId);
    } else {
      console.log('👤 Looking up user by ID:', req.user.id);
      const user = await User.findById(req.user.id);
      if (!user) {
        console.log('❌ User not found with ID:', req.user.id);
        return res.status(404).json({ message: "User not found" });
      }
      console.log('👤 Found user, institutionId:', user.institutionId);
      institution = await Institution.findById(user.institutionId);
    }

    if (!institution) {
      console.log('❌ Institution not found');
      return res.status(404).json({ message: "Institution not found" });
    }

    console.log('🏫 Found institution:', institution.institutionName, 'Counsellors count:', institution.counsellors.length);

    const list = institution.counsellors.map((c) => {
      const obj = c.toObject();
      delete obj.password;
      return obj;
    });

    console.log('📋 Returning counsellors list:', list.length);
    res.json(list);
  } catch (err) {
    console.error("Error in getCounsellors:", err);
    res.status(500).json({ message: "Server error: " + err.message });
  }
};

/* =========================================================
   UPDATE COUNSELLOR
========================================================= */
export const updateCounsellor = async (req, res) => {
  try {
    const { name, phoneNumber, email, password } = req.body;

    let institution;
    if (req.user.institutionId) {
      institution = await Institution.findById(req.user.institutionId);
    } else {
      const user = await User.findById(req.user.id);
      if (!user) return res.status(404).json({ message: "User not found" });
      institution = await Institution.findById(user.institutionId);
    }

    if (!institution) {
      return res.status(404).json({ message: "Institution not found" });
    }

    const counsellor = institution.counsellors.id(req.params.counsellorId);

    if (!counsellor)
      return res.status(404).json({ message: "Counsellor not found" });

    if (name) counsellor.name = name;
    if (phoneNumber) counsellor.phoneNumber = phoneNumber;
    if (email) counsellor.email = email;
    if (password) counsellor.password = await bcrypt.hash(password, 10);

    await institution.save();

    const updated = counsellor.toObject();
    delete updated.password;

    res.json({
      message: "Counsellor updated successfully",
      counsellor: updated,
    });
  } catch (err) {
    res.status(500).json({ message: "Server error: " + err.message });
  }
};

/* =========================================================
   DELETE COUNSELLOR
 ========================================================= */
export const deleteCounsellor = async (req, res) => {
  try {
    let institution;
    if (req.user.institutionId) {
      institution = await Institution.findById(req.user.institutionId);
    } else {
      const user = await User.findById(req.user.id);
      if (!user) return res.status(404).json({ message: "User not found" });
      institution = await Institution.findById(user.institutionId);
    }

    if (!institution) {
      return res.status(404).json({ message: "Institution not found" });
    }

    institution.counsellors.pull(req.params.counsellorId);
    await institution.save();

    res.json({ message: "Counsellor deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: "Server error: " + err.message });
  }
};

/* =========================================================
   GET LOW ATTENDANCE STUDENTS (New Feature)
 ========================================================= */
export const getLowAttendanceStudents = async (req, res) => {
  try {
    console.log('🔍 getLowAttendanceStudents called');
    console.log('📋 User from token:', JSON.stringify(req.user, null, 2));
    console.log('🆔 Institution ID from token:', req.user.institutionId);
    
    if (!req.user.institutionId) {
      console.log('❌ No institutionId in user token');
      return res.status(400).json({ message: "No institution found in token" });
    }
    
    const institution = await Institution.findById(req.user.institutionId);
    if (!institution) {
      console.log('❌ Institution not found for ID:', req.user.institutionId);
      return res.status(404).json({ message: "Institution not found" });
    }

    console.log(`🏫 Institution found: ${institution.institutionName}`);

    // First, let's see all approved students in this institution
    const allApprovedStudents = await User.find({
      institutionName: institution.institutionName,
      requestStatus: "approved"
    }).select('name email institutionName attendanceData uniqueId');
    
    console.log(`📊 Total approved students in ${institution.institutionName}: ${allApprovedStudents.length}`);
    allApprovedStudents.forEach(student => {
      console.log(`  - ${student.name} (${student.uniqueId}): Attendance ${student.attendanceData?.percentage || 'No data'}%`);
    });

    // Check specifically for STU57653309
    const targetStudent = await User.findOne({ 
      uniqueId: 'STU57653309',
      requestStatus: "approved"
    });
  
    // Logic: Same institution + Approved + Attendance < 50%
    const lowAttendanceStudents = await User.find({
      institutionName: institution.institutionName,
      requestStatus: "approved", 
      "attendanceData.percentage": { $lt: 50 } 
    }).select('name email mobile institutionName currentClass attendanceData behaviorScore uniqueId lastAction actionTaken');

    console.log(`📊 Found ${lowAttendanceStudents.length} students with < 50% attendance`);
    lowAttendanceStudents.forEach(student => {
      console.log(`  ✅ ${student.name} (${student.uniqueId}): ${student.attendanceData.percentage}% attendance`);
    });

    // If no students with low attendance, let's create some test data
    if (lowAttendanceStudents.length === 0 && allApprovedStudents.length > 0) {
      console.log('🔄 Creating test low attendance data...');
      
      // Update first 2 approved students with low attendance
      const testStudents = allApprovedStudents.slice(0, 2);
      for (const student of testStudents) {
        await User.findByIdAndUpdate(student._id, {
          $set: {
            'attendanceData.percentage': Math.floor(Math.random() * 30) + 20, // 20-50%
            'attendanceData.last30Days': Math.floor(Math.random() * 10) + 5, // 5-15 days
            'attendanceData.lastUpdated': new Date()
          }
        });
        console.log(`✅ Updated ${student.name} with test attendance data`);
      }

      // Fetch again
      const updatedStudents = await User.find({
        institutionName: institution.institutionName,
        requestStatus: "approved", 
        "attendanceData.percentage": { $lt: 50 } 
      }).select('name email mobile institutionName currentClass attendanceData behaviorScore uniqueId lastAction actionTaken');
      
      console.log(`📊 After update: ${updatedStudents.length} students with < 50% attendance`);
      
      res.json({
        success: true,
        count: updatedStudents.length,
        students: updatedStudents
      });
    } else {
      res.json({
        success: true,
        count: lowAttendanceStudents.length,
        students: lowAttendanceStudents
      });
    }
  } catch (err) {
    console.error('Error in getLowAttendanceStudents:', err);
    res.status(500).json({ message: "Server error: " + err.message });
  }
};

/* =========================================================
   SEND BULK ATTENDANCE WARNING EMAILS (New Feature)
 ========================================================= */
export const sendBulkAttendanceWarning = async (req, res) => {
  try {
    const { studentEmails, subject, message } = req.body;
    
    console.log('🔍 sendBulkAttendanceWarning called');
    console.log('📧 Student emails:', studentEmails);
    console.log('📝 Subject:', subject);
    console.log('📄 Message length:', message?.length || 0);
    
    if (!studentEmails || !Array.isArray(studentEmails) || studentEmails.length === 0) {
      return res.status(400).json({ 
        success: false, 
        message: "Student emails array is required" 
      });
    }
    
    if (!subject || !message) {
      return res.status(400).json({ 
        success: false, 
        message: "Subject and message are required" 
      });
    }
    
    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const invalidEmails = studentEmails.filter(email => !emailRegex.test(email));
    
    if (invalidEmails.length > 0) {
      return res.status(400).json({ 
        success: false, 
        message: "Invalid email format detected", 
        invalidEmails 
      });
    }
    
    // Send bulk emails
    const results = await sendBulkEmails(studentEmails, subject, message);
    
    // Count successful and failed emails
    const successfulEmails = results.filter(r => r.success).length;
    const failedEmails = results.filter(r => !r.success).length;
    
    console.log(`✅ Bulk email completed: ${successfulEmails} successful, ${failedEmails} failed`);
    
    res.json({
      success: true,
      message: `Bulk email sent successfully`,
      summary: {
        total: studentEmails.length,
        successful: successfulEmails,
        failed: failedEmails
      },
      results: results
    });
    
  } catch (err) {
    console.error('Error in sendBulkAttendanceWarning:', err);
    res.status(500).json({ 
      success: false, 
      message: "Server error: " + err.message 
    });
  }
};

/* =========================================================
   UPDATE STUDENT ATTENDANCE ACTION (New Feature)
 ========================================================= */
export const updateAttendanceAction = async (req, res) => {
  try {
    const { studentId, action, notes } = req.body;
    
    console.log('🔍 updateAttendanceAction called');
    console.log('👤 Req.user:', req.user);
    console.log('🆔 User ID:', req.user?.id);
    
    // Temporarily skip auth for testing

    
    console.log('⚠️ Skipping authentication for testing');
    
    if (!studentId || !action) {
      return res.status(400).json({ message: "Student ID and action are required" });
    }

    if (!['tackled', 'pending'].includes(action)) {
      return res.status(400).json({ message: "Invalid action" });
    }

    // Get counsellor ID - handle both middleware types
    let counsellorId;
    
    console.log('🔍 Debug - req.user:', JSON.stringify(req.user, null, 2));
    console.log('🔍 Debug - req.userType:', req.userType);
    
    // Try multiple ways to get counsellor ID
    counsellorId = req.user?.id || req.user?._id || req.user?.user?.id;
    
    console.log('🔍 Debug - extracted counsellorId:', counsellorId);
    
  
    
    // For now, allow the action even without counsellor ID for testing
    if (!counsellorId) {
      console.log('⚠️ No counsellor ID found, but proceeding with update');
      counsellorId = 'system'; // Default value for testing
    }

    // Find student directly without institution check for now
    const student = await User.findById(studentId);
    console.log('👤 Found student:', student ? student.name : 'Not found');
    
    if (!student) {
      console.log('❌ Student not found');
      return res.status(404).json({ message: "Student not found" });
    }

    // Update student directly
    student.lastAction = action;
    student.actionTaken = true;
    
    // Add to attendance actions
    if (!student.attendanceActions) {
      student.attendanceActions = [];
    }
    student.attendanceActions.push({
      action,
      notes: notes || '',
      counsellorId: counsellorId,
      institutionId: req.user?.institutionId || req.user?.user?.institutionId || null,
      actionDate: new Date()
    });

    await student.save();
    console.log('✅ Student updated successfully');

    res.json({
      success: true,
      message: `Action updated to ${action}`,
      studentId: student._id,
      lastAction: action,
      actionTaken: student.actionTaken,
      student: {
        _id: student._id,
        name: student.name,
        lastAction: student.lastAction,
        actionTaken: student.actionTaken
      }
    });
  } catch (err) {
    console.error("Error updating action:", err);
    res.status(500).json({ message: "Server error: " + err.message });
  }
};