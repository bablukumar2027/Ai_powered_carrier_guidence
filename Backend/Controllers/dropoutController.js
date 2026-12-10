import User from '../Models/User.js';
import Institution from '../Models/Institution.js';
import { getCurrentAcademicYear } from '../utils/academicYear.js';

// Detect potential dropouts based on attendance patterns
export const detectDropouts = async (req, res) => {
  try {
    const schoolId = req.institution.id;
    const { academicYear, consecutiveAbsentMonths = 2 } = req.query;
    
    const year = academicYear || getCurrentAcademicYear();
    const absentThreshold = parseInt(consecutiveAbsentMonths);

    // Get all active students in this school
    const students = await User.find({
      'sessions': {
        $elemMatch: {
          schoolId: schoolId,
          academicYear: year,
          status: 'active'
        }
      }
    }).select('name uniqueId email mobile attendanceData behaviorScore sessions tcIssued');

    const potentialDropouts = [];
    const newAdmissions = [];

    for (const student of students) {
      const currentSession = student.sessions.find(s => 
        s.schoolId.toString() === schoolId.toString() && 
        s.academicYear === year && 
        s.status === 'active'
      );

      if (!currentSession) continue;

      // Check if student is new admission (within last 15 days)
      const daysSinceAdmission = Math.floor(
        (new Date() - new Date(currentSession.admittedAt)) / (1000 * 60 * 60 * 24)
      );

      if (daysSinceAdmission <= 15) {
        newAdmissions.push({
          studentId: student._id,
          name: student.name,
          uniqueId: student.uniqueId,
          class: currentSession.class,
          admittedAt: currentSession.admittedAt,
          daysSinceAdmission: daysSinceAdmission,
          attendancePercentage: student.attendanceData?.percentage || 0,
          mobile: student.mobile,
          email: student.email
        });
        continue; // Skip new admissions for dropout detection
      }

      // Check attendance patterns for dropout detection
      const attendancePercentage = student.attendanceData?.percentage || 0;
      const lastAttendanceUpdate = student.attendanceData?.lastUpdated;
      
      let isPotentialDropout = false;
      let dropoutReason = '';

      // Criteria 1: Very low attendance percentage (< 30%)
      if (attendancePercentage < 30) {
        isPotentialDropout = true;
        dropoutReason = 'Very low attendance percentage';
      }

      // Criteria 2: No attendance update for more than 2 months
      if (lastAttendanceUpdate) {
        const daysSinceLastUpdate = Math.floor(
          (new Date() - new Date(lastAttendanceUpdate)) / (1000 * 60 * 60 * 24)
        );
        
        if (daysSinceLastUpdate > (absentThreshold * 30)) {
          isPotentialDropout = true;
          dropoutReason = `No attendance recorded for ${daysSinceLastUpdate} days`;
        }
      }

      // Criteria 3: TC already issued (should not be in active students)
      if (student.tcIssued) {
        isPotentialDropout = true;
        dropoutReason = 'TC already issued but still in active list';
      }

      if (isPotentialDropout) {
        potentialDropouts.push({
          studentId: student._id,
          name: student.name,
          uniqueId: student.uniqueId,
          class: currentSession.class,
          division: currentSession.division,
          admittedAt: currentSession.admittedAt,
          attendancePercentage: attendancePercentage,
          lastAttendanceUpdate: lastAttendanceUpdate,
          behaviorScore: student.behaviorScore || 0,
          mobile: student.mobile,
          email: student.email,
          tcIssued: student.tcIssued,
          tcNumber: student.tcNumber,
          dropoutReason: dropoutReason,
          riskLevel: getRiskLevel(attendancePercentage, lastAttendanceUpdate)
        });
      }
    }

    // Sort by risk level (high to low)
    potentialDropouts.sort((a, b) => {
      const riskOrder = { 'high': 3, 'medium': 2, 'low': 1 };
      return riskOrder[b.riskLevel] - riskOrder[a.riskLevel];
    });

    res.status(200).json({
      success: true,
      academicYear: year,
      summary: {
        totalActiveStudents: students.length,
        newAdmissions: newAdmissions.length,
        potentialDropouts: potentialDropouts.length,
        dropoutRate: ((potentialDropouts.length / students.length) * 100).toFixed(2)
      },
      newAdmissions: newAdmissions,
      potentialDropouts: potentialDropouts
    });

  } catch (error) {
    console.error('Error detecting dropouts:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Internal server error' 
    });
  }
};

// Get dropout risk level based on attendance and other factors
function getRiskLevel(attendancePercentage, lastAttendanceUpdate) {
  if (attendancePercentage < 20) return 'high';
  if (attendancePercentage < 40) return 'medium';
  
  if (lastAttendanceUpdate) {
    const daysSinceLastUpdate = Math.floor(
      (new Date() - new Date(lastAttendanceUpdate)) / (1000 * 60 * 60 * 24)
    );
    
    if (daysSinceLastUpdate > 60) return 'high';
    if (daysSinceLastUpdate > 30) return 'medium';
  }
  
  return 'low';
}

// Mark students as dropouts (counsellor action)
export const markAsDropout = async (req, res) => {
  try {
    const { studentIds, academicYear, remarks } = req.body;
    const schoolId = req.institution.id;
    
    const year = academicYear || getCurrentAcademicYear();

    const results = [];

    for (const studentId of studentIds) {
      try {
        const student = await User.findById(studentId);
        if (!student) {
          results.push({
            studentId,
            success: false,
            message: 'Student not found'
          });
          continue;
        }

        // Find current session
        const currentSession = student.sessions.find(s => 
          s.schoolId.toString() === schoolId.toString() && 
          s.academicYear === year && 
          s.status === 'active'
        );

        if (!currentSession) {
          results.push({
            studentId,
            success: false,
            message: 'No active session found'
          });
          continue;
        }

        // Update session status to dropout
        currentSession.status = 'dropout';
        currentSession.leftAt = new Date();

        // Add dropout record
        student.dropoutHistory = student.dropoutHistory || [];
        student.dropoutHistory.push({
          schoolId: schoolId,
          academicYear: year,
          class: currentSession.class,
          dropoutDate: new Date(),
          remarks: remarks || 'Marked as dropout due to poor attendance',
          attendancePercentage: student.attendanceData?.percentage || 0,
          lastAttendanceDate: student.attendanceData?.lastUpdated
        });

        // Update last action
        student.lastAction = 'escalated';
        student.actionTaken = true;

        await student.save();

        results.push({
          studentId,
          studentName: student.name,
          uniqueId: student.uniqueId,
          success: true,
          message: 'Marked as dropout successfully'
        });

      } catch (error) {
        results.push({
          studentId,
          success: false,
          message: error.message
        });
      }
    }

    res.status(200).json({
      success: true,
      message: 'Dropout marking process completed',
      results: results,
      summary: {
        total: studentIds.length,
        successful: results.filter(r => r.success).length,
        failed: results.filter(r => !r.success).length
      }
    });

  } catch (error) {
    console.error('Error marking dropouts:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Internal server error' 
    });
  }
};

// Get dropout history and analytics
export const getDropoutAnalytics = async (req, res) => {
  try {
    const schoolId = req.institution.id;
    const { academicYear, class: className } = req.query;
    
    const year = academicYear || getCurrentAcademicYear();

    // Build query
    const query = {
      'sessions': {
        $elemMatch: {
          schoolId: schoolId,
          academicYear: year,
          status: 'dropout'
        }
      }
    };

    if (className) {
      query['sessions.$.class'] = className;
    }

    const students = await User.find(query)
      .select('name uniqueId attendanceData behaviorScore sessions dropoutHistory')
      .sort({ name: 1 });

    const analytics = {
      totalDropouts: students.length,
      classWiseBreakdown: {},
      monthWiseBreakdown: {},
      reasons: {},
      averageAttendance: 0,
      averageBehaviorScore: 0
    };

    let totalAttendance = 0;
    let totalBehaviorScore = 0;

    for (const student of students) {
      const session = student.sessions.find(s => 
        s.schoolId.toString() === schoolId.toString() && 
        s.academicYear === year && 
        s.status === 'dropout'
      );

      if (!session) continue;

      // Class-wise breakdown
      const studentClass = session.class;
      if (!analytics.classWiseBreakdown[studentClass]) {
        analytics.classWiseBreakdown[studentClass] = 0;
      }
      analytics.classWiseBreakdown[studentClass]++;

      // Month-wise breakdown
      const dropoutMonth = session.leftAt ? new Date(session.leftAt).toLocaleString('default', { month: 'long' }) : 'Unknown';
      if (!analytics.monthWiseBreakdown[dropoutMonth]) {
        analytics.monthWiseBreakdown[dropoutMonth] = 0;
      }
      analytics.monthWiseBreakdown[dropoutMonth]++;

      // Reasons breakdown
      const dropoutRecord = student.dropoutHistory?.find(d => 
        d.schoolId.toString() === schoolId.toString() && 
        d.academicYear === year
      );
      
      if (dropoutRecord && dropoutRecord.remarks) {
        const reason = dropoutRecord.remarks;
        if (!analytics.reasons[reason]) {
          analytics.reasons[reason] = 0;
        }
        analytics.reasons[reason]++;
      }

      // Calculate averages
      totalAttendance += student.attendanceData?.percentage || 0;
      totalBehaviorScore += student.behaviorScore || 0;
    }

    if (students.length > 0) {
      analytics.averageAttendance = (totalAttendance / students.length).toFixed(2);
      analytics.averageBehaviorScore = (totalBehaviorScore / students.length).toFixed(2);
    }

    res.status(200).json({
      success: true,
      academicYear: year,
      analytics: analytics,
      students: students.map(student => ({
        name: student.name,
        uniqueId: student.uniqueId,
        attendancePercentage: student.attendanceData?.percentage || 0,
        behaviorScore: student.behaviorScore || 0,
        dropoutDate: student.sessions.find(s => s.status === 'dropout')?.leftAt
      }))
    });

  } catch (error) {
    console.error('Error getting dropout analytics:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Internal server error' 
    });
  }
};

// Follow-up on potential dropouts
export const followUpDropout = async (req, res) => {
  try {
    const { studentId, followUpType, followUpNotes, nextFollowUpDate } = req.body;
    const schoolId = req.institution.id;

    const student = await User.findById(studentId);
    if (!student) {
      return res.status(404).json({ 
        success: false, 
        message: 'Student not found' 
      });
    }

    // Add follow-up record
    student.dropoutFollowUps = student.dropoutFollowUps || [];
    student.dropoutFollowUps.push({
      schoolId: schoolId,
      followUpType: followUpType, // 'phone_call', 'home_visit', 'parent_meeting', 'counselling'
      followUpNotes: followUpNotes,
      followUpDate: new Date(),
      nextFollowUpDate: nextFollowUpDate ? new Date(nextFollowUpDate) : null,
      counsellorId: req.user?.id || null
    });

    // Update last action
    student.lastAction = 'tackled';
    student.actionTaken = true;

    await student.save();

    res.status(200).json({
      success: true,
      message: 'Follow-up recorded successfully',
      followUp: student.dropoutFollowUps[student.dropoutFollowUps.length - 1]
    });

  } catch (error) {
    console.error('Error recording follow-up:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Internal server error' 
    });
  }
};