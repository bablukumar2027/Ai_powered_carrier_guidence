import express from 'express';
import Attendance from '../Models/Attendance.js';
import { DateUtils } from '../utils/attendanceUtils.js';
import { getNewStudents, getNewStudentsCount } from '../utils/newStudentUtils.js';
import auth from '../middleware/schollegeauth.js';

const router = express.Router();

/**
 * Get all NEW students for a school (within 1 day of admission)
 */
router.get('/new-students', auth, async (req, res) => {
  try {
    const { schoolId, sessionYear = null } = req.query;

    if (!schoolId) {
      return res.status(400).json({
        success: false,
        message: "School ID is required"
      });
    }

    const newStudents = await getNewStudents(schoolId, sessionYear);

    res.json({
      success: true,
      data: {
        students: newStudents,
        count: newStudents.length,
        sessionYear: sessionYear || DateUtils.getCurrentSessionYear()
      }
    });

  } catch (error) {
    console.error("Error getting new students:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message
    });
  }
});

/**
 * Get count of NEW students for a school
 */
router.get('/new-students/count', auth, async (req, res) => {
  try {
    const { schoolId, sessionYear = null } = req.query;

    if (!schoolId) {
      return res.status(400).json({
        success: false,
        message: "School ID is required"
      });
    }

    const count = await getNewStudentsCount(schoolId, sessionYear);

    res.json({
      success: true,
      data: {
        newStudentsCount: count,
        sessionYear: sessionYear || DateUtils.getCurrentSessionYear()
      }
    });

  } catch (error) {
    console.error("Error getting new students count:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message
    });
  }
});

/**
 * Get students with NEW tag for dashboard display
 */
router.get('/dashboard/new-students', auth, async (req, res) => {
  try {
    const { schoolId, sessionYear = null } = req.query;

    if (!schoolId) {
      return res.status(400).json({
        success: false,
        message: "School ID is required"
      });
    }

    const currentSessionYear = sessionYear || DateUtils.getCurrentSessionYear();
    const oneDayAgo = new Date(Date.now() - (1 * 24 * 60 * 60 * 1000));

    // Get students admitted within last 1 day
    const newStudents = await Attendance.find({
      schoolId: schoolId,
      sessionYear: currentSessionYear,
      admissionDate: { $gte: oneDayAgo },
      isActive: true
    })
    .populate('schoolId', 'institutionName')
    .sort({ admissionDate: -1 });

    // Format response with NEW tag clearly visible
    const formattedStudents = newStudents.map(student => {
      const displayInfo = student.getDisplayStatus();
      return {
        _id: student._id,
        uniqueId: student.uniqueId,
        name: student.name,
        class: student.class,
        admissionDate: student.admissionDate,
        status: student.status,
        risk: student.risk,
        attendancePercentage: student.attendancePercentage,
        lastAttendanceUpdate: student.lastAttendanceUpdate,
        // NEW tag fields - clearly marked for frontend
        isNew: displayInfo.isNew,
        displayStatus: displayInfo.displayText,
        daysSinceAdmission: displayInfo.daysSinceAdmission,
        // Explicit NEW tag for easy frontend display
        tag: displayInfo.isNew ? "NEW" : null,
        // Visual indicator
        isNewAdmission: displayInfo.isNew
      };
    });

    res.json({
      success: true,
      data: {
        students: formattedStudents,
        count: formattedStudents.length,
        sessionYear: currentSessionYear,
        summary: {
          totalNewAdmissions: formattedStudents.length,
          gracePeriodStudents: formattedStudents.filter(s => s.isNew).length,
          dateRange: {
            from: oneDayAgo,
            to: new Date()
          }
        }
      }
    });

  } catch (error) {
    console.error("Error getting dashboard new students:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message
    });
  }
});

export default router;