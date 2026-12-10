import Attendance from '../Models/Attendance.js';
import { DateUtils, SessionUtils } from '../utils/attendanceUtils.js';

/**
 * Background job to check for attendance updates and update student status
 * This should be run daily (e.g., via cron job)
 */
export async function checkAttendanceUpdates() {
  try {
    console.log('🔍 Running daily attendance update check...');
    
    const today = new Date();
    const oneDayAgo = new Date(today.getTime() - (1 * 24 * 60 * 60 * 1000));
    
    // Find all students who need status updates
    const studentsNeedingUpdate = await Attendance.find({
      isActive: true,
      $or: [
        // Case 1: 1+ days since admission but no attendance upload yet
        {
          admissionDate: { $lt: oneDayAgo },
          lastAttendanceUpdate: null,
          status: { $ne: 'Waiting for Update' }
        },
        // Case 2: 1+ days since last attendance update
        {
          lastAttendanceUpdate: { $lt: oneDayAgo },
          status: { $ne: 'Waiting for Update' }
        }
      ]
    });
    
    console.log(`📊 Found ${studentsNeedingUpdate.length} students needing status update`);
    
    // Update each student's status
    for (const student of studentsNeedingUpdate) {
      student.updateStatusAndRisk();
      await student.save();
      
      console.log(`⏰ Updated ${student.uniqueId} status to '${student.status}'`);
    }
    
    console.log('✅ Daily attendance update check completed');
    
  } catch (error) {
    console.error('❌ Error in daily attendance update check:', error);
  }
}

/**
 * Background job to check for session end and trigger promotions
 * This should be run weekly during March-April
 */
export async function checkSessionEnd() {
  try {
    console.log('🎓 Checking for session end and promotions...');
    
    const currentSessionYear = DateUtils.getCurrentSessionYear();
    
    // Check if current session has ended
    if (SessionUtils.isPromotionDue(currentSessionYear)) {
      console.log(`📅 Session ${currentSessionYear} has ended. Promotion is due.`);
      
      // Find all schools with active students
      const schoolsWithStudents = await Attendance.distinct('schoolId', {
        sessionYear: currentSessionYear,
        isActive: true
      });
      
      console.log(`🏫 Found ${schoolsWithStudents.length} schools with students to promote`);
      
      // This would typically trigger notifications to schools
      // to run the promotion process
      
      return {
        sessionEnded: true,
        sessionYear: currentSessionYear,
        schoolsCount: schoolsWithStudents.length,
        nextSessionYear: DateUtils.getNextSessionYear(currentSessionYear)
      };
    }
    
    console.log(`📅 Session ${currentSessionYear} is still active`);
    return { sessionEnded: false };
    
  } catch (error) {
    console.error('❌ Error checking session end:', error);
    return { error: error.message };
  }
}

/**
 * Background job to clean up old archived data
 * This should be run monthly
 */
export async function cleanupArchivedData() {
  try {
    console.log('🧹 Running monthly archived data cleanup...');
    
    const fiveYearsAgo = new Date();
    fiveYearsAgo.setFullYear(fiveYearsAgo.getFullYear() - 5);
    
    // Find attendance records with very old archived sessions
    const oldRecords = await Attendance.find({
      'oldSessions.archivedAt': { $lt: fiveYearsAgo }
    });
    
    console.log(`📋 Found ${oldRecords.length} records with old archived data`);
    
    // This is where you might move very old data to cold storage
    // or implement other cleanup policies
    
    console.log('✅ Monthly archived data cleanup completed');
    
  } catch (error) {
    console.error('❌ Error in archived data cleanup:', error);
  }
}

/**
 * Background job to generate and send attendance reports
 * This should be run monthly
 */
export async function generateMonthlyReports() {
  try {
    console.log('📈 Generating monthly attendance reports...');
    
    const currentSessionYear = DateUtils.getCurrentSessionYear();
    const schools = await Attendance.distinct('schoolId', {
      sessionYear: currentSessionYear,
      isActive: true
    });
    
    console.log(`🏫 Generating reports for ${schools.length} schools`);
    
    // Generate reports for each school
    const reports = [];
    for (const schoolId of schools) {
      const stats = await Attendance.getAttendanceStats(schoolId, currentSessionYear);
      reports.push({
        schoolId,
        sessionYear: currentSessionYear,
        stats,
        generatedAt: new Date()
      });
    }
    
    console.log(`✅ Generated ${reports.length} monthly reports`);
    return reports;
    
  } catch (error) {
    console.error('❌ Error generating monthly reports:', error);
  }
}

export default {
  checkAttendanceUpdates,
  checkSessionEnd,
  cleanupArchivedData,
  generateMonthlyReports
};