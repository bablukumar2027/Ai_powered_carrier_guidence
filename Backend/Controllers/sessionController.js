import User from "../Models/User.js";
import Institution from "../Models/Institution.js";
import bcrypt from "bcryptjs";
import { 
  getCurrentAcademicYear, 
  validateAcademicYearFormat,
  getAcademicYearFromDate 
} from "../utils/academicYear.js";

/**
 * @desc Register new student with Aadhaar-based Unique ID
 * @route POST /api/student/register
 */
export const registerStudent = async (req, res) => {
  try {
    const {
      name,
      aadhaarNumber,
      dateOfBirth,
      email,
      password,
      mobile,
      parents,
      address,
      pincode,
      state,
      district,
      gender,
      initialSession // { schoolId, schoolName, academicYear, class, division }
    } = req.body;

    // Validate required fields
    if (!name || !aadhaarNumber || !dateOfBirth || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required fields: name, Aadhaar, DOB, email, password",
      });
    }

    // Hash Aadhaar
    const aadhaarHash = await User.hashAadhaar(aadhaarNumber);
    const aadhaarLast4 = aadhaarNumber.slice(-4);

    // Check if Aadhaar already registered
    const existingAadhaar = await User.findOne({ aadhaarHash });
    if (existingAadhaar) {
      return res.status(400).json({
        success: false,
        message: "Aadhaar already registered. Please login with your existing account.",
        uniqueId: existingAadhaar.uniqueId
      });
    }

    // Generate Unique ID
    const uniqueId = await User.generateUniqueId(aadhaarHash, state || "JK");

    // Validate academic year if provided
    if (initialSession && initialSession.academicYear) {
      if (!validateAcademicYearFormat(initialSession.academicYear)) {
        return res.status(400).json({
          success: false,
          message: "Invalid academic year format. Use YYYY-YYYY format (e.g., 2024-2025)",
        });
      }
    } else {
      // Use current academic year if not provided
      initialSession.academicYear = getCurrentAcademicYear();
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create student with initial session
    const student = new User({
      name,
      uniqueId,
      email,
      password: hashedPassword,
      aadhaarHash,
      aadhaarLast4,
      dateOfBirth,
      parents: parents || {
        fatherName: "",
        motherName: "",
        guardianName: ""
      },
      mobile: mobile || "",
      address: address || "",
      pincode: pincode || "",
      state: state || "",
      district: district || "",
      gender: gender || "Other",
      role: "user",
      sessions: initialSession ? [{
        ...initialSession,
        admittedAt: new Date(),
        status: 'active',
        tcApproved: false,
      }] : []
    });

    await student.save();

    res.status(201).json({
      success: true,
      message: "Student registered successfully",
      student: {
        id: student._id,
        uniqueId: student.uniqueId,
        name: student.name,
        email: student.email,
        aadhaarLast4: student.aadhaarLast4,
        currentSession: student.getCurrentSession()
      }
    });
  } catch (error) {
    console.error("Student registration error:", error);
    res.status(500).json({
      success: false,
      message: "Server error during registration",
      error: error.message,
    });
  }
};

/**
 * @desc Admit student to new school (TC check)
 * @route POST /api/student/admit
 */
export const admitStudent = async (req, res) => {
  try {
    const { uniqueId, schoolId, schoolName, academicYear, class: studentClass, division } = req.body;

    if (!uniqueId || !schoolId || !schoolName || !academicYear || !studentClass) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required fields for admission",
      });
    }

    // Validate academic year format
    if (!validateAcademicYearFormat(academicYear)) {
      return res.status(400).json({
        success: false,
        message: "Invalid academic year format. Use YYYY-YYYY format (e.g., 2024-2025)",
      });
    }

    // Find student
    const student = await User.findOne({ uniqueId: uniqueId.toUpperCase() });
    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found with this Unique ID",
      });
    }

    // Verify school exists
    const school = await Institution.findById(schoolId);
    if (!school) {
      return res.status(404).json({
        success: false,
        message: "School not found",
      });
    }

    try {
      // Add new session (this will check TC approval)
      await student.addSession({
        academicYear,
        schoolId,
        schoolName,
        class: studentClass,
        division: division || "",
      });

      res.status(200).json({
        success: true,
        message: "Student admitted successfully",
        student: {
          uniqueId: student.uniqueId,
          name: student.name,
          currentSession: student.getCurrentSession()
        }
      });
    } catch (error) {
      if (error.message.includes("TC not approved")) {
        return res.status(403).json({
          success: false,
          message: "TC not approved by previous school. Student cannot be admitted.",
          requiresTC: true,
          previousSession: student.getCurrentSession()
        });
      }
      throw error;
    }
  } catch (error) {
    console.error("Student admission error:", error);
    res.status(500).json({
      success: false,
      message: "Server error during admission",
      error: error.message,
    });
  }
};

/**
 * @desc Approve TC for student (School admin only)
 * @route POST /api/student/approve-tc
 */
export const approveTC = async (req, res) => {
  try {
    const { uniqueId, schoolId } = req.body;

    if (!uniqueId || !schoolId) {
      return res.status(400).json({
        success: false,
        message: "Please provide student Unique ID and school ID",
      });
    }

    const student = await User.findOne({ uniqueId: uniqueId.toUpperCase() });
    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found",
      });
    }

    await student.approveTC(schoolId);

    res.status(200).json({
      success: false,
      message: "TC approved successfully. Student can now be admitted to new school.",
    });
  } catch (error) {
    console.error("TC approval error:", error);
    res.status(500).json({
      success: false,
      message: "Server error during TC approval",
      error: error.message,
    });
  }
};

/**
 * @desc Promote students to next class/academic year
 * @route POST /api/student/promote
 */
export const promoteStudents = async (req, res) => {
  try {
    const { schoolId, currentAcademicYear, newAcademicYear, promotions } = req.body;

    if (!schoolId || !currentAcademicYear || !newAcademicYear || !promotions) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required fields for promotion",
      });
    }

    // Validate academic year formats
    if (!validateAcademicYearFormat(currentAcademicYear) || !validateAcademicYearFormat(newAcademicYear)) {
      return res.status(400).json({
        success: false,
        message: "Invalid academic year format. Use YYYY-YYYY format (e.g., 2024-2025)",
      });
    }

    const promotionResults = [];

    for (const promotion of promotions) {
      const { uniqueId, newClass, status } = promotion;
      
      try {
        const student = await User.findOne({ uniqueId: uniqueId.toUpperCase() });
        if (!student) {
          promotionResults.push({
            uniqueId,
            success: false,
            message: "Student not found"
          });
          continue;
        }

        // Find current session
        const currentSession = student.sessions.find(s => 
          s.schoolId.toString() === schoolId && 
          s.academicYear === currentAcademicYear &&
          s.status === 'active'
        );

        if (!currentSession) {
          promotionResults.push({
            uniqueId,
            success: false,
            message: "No active session found for current academic year"
          });
          continue;
        }

        // Update current session
        currentSession.status = status || 'passed-out';
        currentSession.leftAt = new Date();

        // Add new session if not passed out
        if (status !== 'passed-out') {
          student.sessions.push({
            academicYear: newAcademicYear,
            schoolId,
            schoolName: currentSession.schoolName,
            class: newClass,
            division: currentSession.division,
            status: 'active',
            tcApproved: false,
            admittedAt: new Date(),
            promotedFrom: currentSession.class,
          });
        }

        await student.save();

        promotionResults.push({
          uniqueId,
          success: true,
          message: status === 'passed-out' ? 'Student passed out' : 'Student promoted successfully',
          newSession: student.getCurrentSession()
        });
      } catch (error) {
        promotionResults.push({
          uniqueId,
          success: false,
          message: error.message
        });
      }
    }

    res.status(200).json({
      success: true,
      message: "Promotion process completed",
      results: promotionResults
    });
  } catch (error) {
    console.error("Student promotion error:", error);
    res.status(500).json({
      success: false,
      message: "Server error during promotion",
      error: error.message,
    });
  }
};

/**
 * @desc Get missing students for counsellors
 * @route GET /api/student/missing
 */
export const getMissingStudents = async (req, res) => {
  try {
    const { currentAcademicYear, schoolIds, page = 1, limit = 50 } = req.query;

    if (!currentAcademicYear) {
      return res.status(400).json({
        success: false,
        message: "Please provide current academic year",
      });
    }

    // Validate academic year format
    if (!validateAcademicYearFormat(currentAcademicYear)) {
      return res.status(400).json({
        success: false,
        message: "Invalid academic year format. Use YYYY-YYYY format (e.g., 2024-2025)",
      });
    }

    // Build query
    const query = {
      "sessions.status": { $in: ["active", "transferred"] }
    };

    // If schoolIds provided, filter by those schools
    if (schoolIds) {
      const schoolIdArray = schoolIds.split(',').map(id => id.trim());
      query["sessions.schoolId"] = { $in: schoolIdArray };
    }

    const students = await User.find(query)
      .select('uniqueId name mobile parents.fatherName parents.mobile address state district sessions')
      .sort({ "sessions.admittedAt": -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    // Filter missing students
    const missingStudents = students.filter(student => 
      student.isMissing(currentAcademicYear)
    );

    // Group by school
    const groupedBySchool = {};
    missingStudents.forEach(student => {
      const lastSession = student.sessions[student.sessions.length - 1];
      const schoolId = lastSession.schoolId.toString();
      
      if (!groupedBySchool[schoolId]) {
        groupedBySchool[schoolId] = {
          schoolId,
          schoolName: lastSession.schoolName,
          students: []
        };
      }
      
      groupedBySchool[schoolId].students.push({
        uniqueId: student.uniqueId,
        name: student.name,
        mobile: student.mobile,
        fatherName: student.parents.fatherName,
        address: student.address,
        state: student.state,
        district: student.district,
        lastSession: {
          academicYear: lastSession.academicYear,
          class: lastSession.class,
          division: lastSession.division
        }
      });
    });

    res.status(200).json({
      success: true,
      message: "Missing students retrieved successfully",
      data: Object.values(groupedBySchool),
      summary: {
        totalMissing: missingStudents.length,
        schoolsAffected: Object.keys(groupedBySchool).length,
        academicYear: currentAcademicYear
      }
    });
  } catch (error) {
    console.error("Get missing students error:", error);
    res.status(500).json({
      success: false,
      message: "Server error fetching missing students",
      error: error.message,
    });
  }
};

/**
 * @desc Get student session history
 * @route GET /api/student/:uniqueId/history
 */
export const getStudentHistory = async (req, res) => {
  try {
    const { uniqueId } = req.params;

    const student = await User.findOne({ uniqueId: uniqueId.toUpperCase() })
      .select('uniqueId name email mobile aadhaarLast4 dateOfBirth parents address state district sessions')
      .populate('sessions.schoolId', 'institutionName institutionType address');

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found",
      });
    }

    res.status(200).json({
      success: true,
      student: {
        uniqueId: student.uniqueId,
        name: student.name,
        email: student.email,
        mobile: student.mobile,
        aadhaarLast4: student.aadhaarLast4,
        dateOfBirth: student.dateOfBirth,
        parents: student.parents,
        address: student.address,
        state: student.state,
        district: student.district,
        sessions: student.sessions,
        currentSession: student.getCurrentSession(),
        totalSessions: student.sessions.length
      }
    });
  } catch (error) {
    console.error("Get student history error:", error);
    res.status(500).json({
      success: false,
      message: "Server error fetching student history",
      error: error.message,
    });
  }
};

/**
 * @desc Automatic session end promotion for all classes up to 11th
 * @route POST /api/session/end-year-promotion
 */
export const endOfYearPromotion = async (req, res) => {
  try {
    // Ensure req.institution is set by middleware before this controller
    const schoolId = req.institution.id; 
    const { currentAcademicYear } = req.body;
    
    const year = currentAcademicYear || getCurrentAcademicYear();
    const nextYear = getNextAcademicYear(year);

    // Find all active students in classes 1-11
    const students = await User.find({
      'sessions': {
        $elemMatch: {
          schoolId: schoolId,
          academicYear: year,
          status: 'active',
          class: { $in: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11'] }
        }
      }
    });

    let promotedCount = 0;
    let repeaterCount = 0;
    let waitingCount = 0;
    let class12PassedOut = 0;

    for (const student of students) {
      try {
        const currentSession = student.sessions.find(s => 
          s.schoolId.toString() === schoolId.toString() && 
          s.academicYear === year && 
          s.status === 'active'
        );

        if (!currentSession) continue;

        const attendancePercentage = student.attendanceData?.percentage || 0;
        const behaviorScore = student.behaviorScore || 0;
        
        let newStatus = '';
        let newClass = '';

        // Promotion logic based on attendance and performance
        if (attendancePercentage >= 75 && behaviorScore >= 5) {
          // Promote to next class
          if (currentSession.class === '11') {
            // Move to class 12
            newClass = '12';
            newStatus = 'promoted';
            promotedCount++;
          } else {
            // Regular promotion
            newClass = getNextClass(currentSession.class);
            newStatus = 'promoted';
            promotedCount++;
          }
        } else if (attendancePercentage >= 60 && attendancePercentage < 75) {
          // Repeater - repeat same class
          newClass = currentSession.class;
          newStatus = 'repeater';
          repeaterCount++;
        } else {
          // Waiting for compartment
          newClass = currentSession.class;
          newStatus = 'waiting';
          waitingCount++;
        }

        // Update current session status
        currentSession.status = newStatus === 'promoted' ? 'passed-out' : newStatus;
        currentSession.leftAt = new Date();

        // Create new session for next year if not waiting
        if (newStatus !== 'waiting') {
          const newSession = {
            academicYear: nextYear,
            schoolId: schoolId,
            schoolName: req.institution.name,
            class: newClass,
            division: currentSession.division,
            status: 'active',
            tcApproved: false,
            admittedAt: new Date(),
            leftAt: null,
            promotedFrom: currentSession.class,
          };

          student.sessions.push(newSession);
        }

        await student.save();

      } catch (error) {
        console.error(`Error promoting student ${student.uniqueId}:`, error);
      }
    }

    // Handle class 12 students (pass out)
    const class12Students = await User.find({
      'sessions': {
        $elemMatch: {
          schoolId: schoolId,
          academicYear: year,
          status: 'active',
          class: '12'
        }
      }
    });

    for (const student of class12Students) {
      const currentSession = student.sessions.find(s => 
        s.schoolId.toString() === schoolId.toString() && 
        s.academicYear === year && 
        s.status === 'active'
      );

      if (currentSession) {
        currentSession.status = 'passed-out';
        currentSession.leftAt = new Date();
        class12PassedOut++;
        await student.save();
      }
    }

    res.status(200).json({
      success: true,
      message: 'End of year promotion completed',
      summary: {
        academicYear: year,
        nextAcademicYear: nextYear,
        totalProcessed: students.length + class12Students.length,
        promoted: promotedCount,
        repeaters: repeaterCount,
        waiting: waitingCount,
        class12PassedOut: class12PassedOut
      }
    });

  } catch (error) {
    console.error('Error in end of year promotion:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Internal server error' 
    });
  }
};

/**
 * @desc Get session summary for school dashboard
 * @route GET /api/session/summary
 */
export const getSessionSummary = async (req, res) => {
  try {
    const schoolId = req.institution.id;
    const { academicYear } = req.query;
    
    const year = academicYear || getCurrentAcademicYear();

    // Get all students with sessions in this school
    const students = await User.find({
      'sessions.schoolId': schoolId
    });

    const summary = {
      totalStudents: 0,
      activeStudents: 0,
      promoted: 0,
      repeaters: 0,
      waiting: 0,
      passedOut: 0,
      transferred: 0,
      dropouts: 0,
      classWiseBreakdown: {}
    };

    for (const student of students) {
      const session = student.sessions.find(s => 
        s.schoolId.toString() === schoolId.toString() && 
        s.academicYear === year
      );

      if (session) {
        summary.totalStudents++;
        
        // Class-wise breakdown
        const className = session.class;
        if (!summary.classWiseBreakdown[className]) {
          summary.classWiseBreakdown[className] = {
            total: 0,
            active: 0,
            promoted: 0,
            repeaters: 0,
            waiting: 0,
            passedOut: 0,
            transferred: 0,
            dropouts: 0
          };
        }
        summary.classWiseBreakdown[className].total++;

        // Status-wise counting
        switch (session.status) {
          case 'active':
            summary.activeStudents++;
            summary.classWiseBreakdown[className].active++;
            break;
          case 'passed-out':
            summary.promoted++;
            summary.classWiseBreakdown[className].promoted++;
            break;
          case 'repeater':
            summary.repeaters++;
            summary.classWiseBreakdown[className].repeaters++;
            break;
          case 'waiting':
            summary.waiting++;
            summary.classWiseBreakdown[className].waiting++;
            break;
          case 'transferred':
            summary.transferred++;
            summary.classWiseBreakdown[className].transferred++;
            break;
          case 'dropout':
            summary.dropouts++;
            summary.classWiseBreakdown[className].dropouts++;
            break;
        }
      }
    }

    res.status(200).json({
      success: true,
      academicYear: year,
      summary: summary
    });

  } catch (error) {
    console.error('Error getting session summary:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Internal server error' 
    });
  }
};

/**
 * @desc Get students by class and status for management
 * @route GET /api/session/students
 */
export const getStudentsByClass = async (req, res) => {
  try {
    const schoolId = req.institution.id;
    const { academicYear, className, status, page = 1, limit = 50 } = req.query;
    
    const year = academicYear || getCurrentAcademicYear();

    // Build query
    const query = {
      'sessions': {
        $elemMatch: {
          schoolId: schoolId,
          academicYear: year
        }
      }
    };

    const students = await User.find(query)
      .select('name uniqueId email mobile attendanceData behaviorScore sessions tcIssued tcNumber')
      .sort({ name: 1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    // Filter students based on criteria
    const filteredStudents = students.filter(student => {
      const session = student.sessions.find(s => 
        s.schoolId.toString() === schoolId.toString() && 
        s.academicYear === year
      );
      
      return session && 
        (!className || session.class === className) && 
        (!status || session.status === status);
    });

    // Format response
    const formattedStudents = filteredStudents.map(student => {
      const session = student.sessions.find(s => 
        s.schoolId.toString() === schoolId.toString() && 
        s.academicYear === year
      );
      
      return {
        _id: student._id,
        name: student.name,
        uniqueId: student.uniqueId,
        email: student.email,
        mobile: student.mobile,
        class: session.class,
        division: session.division,
        status: session.status,
        admittedAt: session.admittedAt,
        promotedFrom: session.promotedFrom,
        attendancePercentage: student.attendanceData?.percentage || 0,
        behaviorScore: student.behaviorScore || 0,
        tcIssued: student.tcIssued,
        tcNumber: student.tcNumber
      };
    });

    res.status(200).json({
      success: true,
      academicYear: year,
      students: formattedStudents,
      total: formattedStudents.length,
      page: parseInt(page),
      limit: parseInt(limit)
    });

  } catch (error) {
    console.error('Error getting students by class:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Internal server error' 
    });
  }
};

// Helper function to get next class
function getNextClass(currentClass) {
  const classMap = {
    '1': '2', '2': '3', '3': '4', '4': '5', '5': '6',
    '6': '7', '7': '8', '8': '9', '9': '10', '10': '11', '11': '12'
  };
  
  return classMap[currentClass] || currentClass;
}

/**
 * @desc Update individual student status (for manual adjustments)
 * @route PATCH /api/session/student/:studentId/status
 */
export const updateStudentStatus = async (req, res) => {
  try {
    const { studentId } = req.params;
    const { academicYear, newStatus, newClass, remarks } = req.body;
    const schoolId = req.institution.id;
    
    const currentYear = academicYear || getCurrentAcademicYear();

    const student = await User.findById(studentId);
    if (!student) {
      return res.status(404).json({ 
        success: false, 
        message: 'Student not found' 
      });
    }

    // Find the session
    const session = student.sessions.find(s => 
      s.schoolId.toString() === schoolId.toString() && 
      s.academicYear === currentYear
    );

    if (!session) {
      return res.status(404).json({ 
        success: false, 
        message: 'Student session not found for this academic year' 
      });
    }

    // Update session
    session.status = newStatus;
    if (newClass) {
      session.class = newClass;
    }

    // Add to promotion history
    student.promotionHistory = student.promotionHistory || [];
    student.promotionHistory.push({
      fromYear: currentYear,
      toYear: currentYear,
      fromClass: session.class,
      toClass: newClass || session.class,
      status: newStatus,
      remarks: remarks || 'Status updated manually',
      processedAt: new Date(),
      manualUpdate: true
    });

    await student.save();

    res.status(200).json({
      success: true,
      message: 'Student status updated successfully',
      student: {
        name: student.name,
        uniqueId: student.uniqueId,
        class: session.class,
        status: session.status
      }
    });

  } catch (error) {
    console.error('Error updating student status:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Internal server error' 
    });
  }
};

// Helper function to get next academic year
function getNextAcademicYear(currentYear) {
  const [startYear] = currentYear.split('-');
  const nextStartYear = parseInt(startYear) + 1;
  return `${nextStartYear}-${nextStartYear + 1}`;
}