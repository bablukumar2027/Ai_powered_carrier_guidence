// Utility to clean up old rejected requests
import StudentRequest from "../Models/StudentRequest.js";

export const cleanupOldRejectedRequests = async () => {
  try {
    console.log('🧹 Cleaning up old rejected requests...');
    
    // Delete rejected requests older than 30 days that have been marked for cleanup
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    const result = await StudentRequest.deleteMany({
      status: "rejected",
      processedAt: { $lt: thirtyDaysAgo },
      canReRegister: true
    });
    
    if (result.deletedCount > 0) {
      console.log(`✅ Cleaned up ${result.deletedCount} old rejected requests`);
    } else {
      console.log('ℹ️ No old rejected requests to clean up');
    }
    
    return result.deletedCount;
  } catch (error) {
    console.error('❌ Error cleaning up old rejected requests:', error);
    return 0;
  }
};

// Run cleanup weekly (can be called from a cron job)
export const scheduleCleanup = () => {
  // Run cleanup every 7 days
  setInterval(cleanupOldRejectedRequests, 7 * 24 * 60 * 60 * 1000);
  console.log('📅 Scheduled cleanup task to run weekly');
};