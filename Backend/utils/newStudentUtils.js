import Attendance from '../Models/Attendance.js';
import { DateUtils } from '../utils/attendanceUtils.js';

/**
 * Background job to identify and tag new students
 * This should be run daily to update NEW tags
 */
export async function updateNewStudentTags() {
  try {
    console.log('🏷️ Updating NEW student tags...');
    
    const today = new Date();
    const oneDayAgo = new Date(today.getTime() - (1 * 24 * 60 * 60 * 1000));
    
    // Find all students admitted within last 1 day
    const recentAdmissions = await Attendance.find({
      admissionDate: { $gte: oneDayAgo },
      isActive: true
    });
    
    console.log(`📊 Found ${recentAdmissions.length} recent admissions`);
    
    // Update status for students still in grace period
    let updatedCount = 0;
    for (const student of recentAdmissions) {
      student.updateStatusAndRisk(); // This will handle all logic including grace period
      await student.save();
      updatedCount++;
    }
    
    console.log(`✅ Updated ${updatedCount} student statuses with NEW tags`);
    
  } catch (error) {
    console.error('❌ Error updating NEW student tags:', error);
  }
}

/**
 * Get students with NEW tags for a school
 */
export async function getNewStudents(schoolId, sessionYear = null) {
  try {
    const currentSessionYear = sessionYear || DateUtils.getCurrentSessionYear();
    const oneDayAgo = new Date(Date.now() - (1 * 24 * 60 * 60 * 1000));
    
    const newStudents = await Attendance.find({
      schoolId: schoolId,
      sessionYear: currentSessionYear,
      admissionDate: { $gte: oneDayAgo },
      isActive: true
    }).populate('schoolId', 'institutionName');
    
    // Add display info to each student
    const studentsWithDisplay = newStudents.map(student => {
      const displayInfo = student.getDisplayStatus();
      return {
        ...student.toObject(),
        displayInfo: displayInfo,
        // Add NEW tag as separate field for easy frontend access
        isNew: displayInfo.isNew,
        displayStatus: displayInfo.displayText
      };
    });
    
    return studentsWithDisplay;
    
  } catch (error) {
    console.error('Error getting new students:', error);
    throw error;
  }
}

/**
 * Get count of new students by school
 */
export async function getNewStudentsCount(schoolId, sessionYear = null) {
  try {
    const currentSessionYear = sessionYear || DateUtils.getCurrentSessionYear();
    const oneDayAgo = new Date(Date.now() - (1 * 24 * 60 * 60 * 1000));
    
    const count = await Attendance.countDocuments({
      schoolId: schoolId,
      sessionYear: currentSessionYear,
      admissionDate: { $gte: oneDayAgo },
      isActive: true
    });
    
    return count;
    
  } catch (error) {
    console.error('Error getting new students count:', error);
    throw error;
  }
}

export default {
  updateNewStudentTags,
  getNewStudents,
  getNewStudentsCount
};