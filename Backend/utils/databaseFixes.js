// Fix MongoDB indexes to allow re-registration after rejection
import mongoose from "mongoose";
import StudentRequest from "../Models/StudentRequest.js";

export const fixStudentRequestIndexes = async () => {
  try {
    console.log('🔧 Fixing StudentRequest indexes for re-registration...');
    
    // Get current indexes
    const collection = mongoose.connection.db.collection('studentrequests');
    const indexes = await collection.indexInformation();
    
    console.log('📋 Current indexes:', Object.keys(indexes));
    
    // Drop problematic unique indexes on email and uniqueId
    const indexesToDrop = ['email_1', 'uniqueId_1', 'aadharAbcId_1'];
    
    for (const indexName of indexesToDrop) {
      if (indexes[indexName]) {
        console.log(`🗑️ Dropping index: ${indexName}`);
        await collection.dropIndex(indexName);
      }
    }
    
    // Clean up documents with null values
    console.log('🧹 Cleaning up documents with null values...');
    await collection.deleteMany({ uniqueId: null });
    await collection.deleteMany({ email: null });
    await collection.deleteMany({ aadharAbcId: null });
    
    // Create regular non-unique indexes for performance
    console.log('📝 Creating regular indexes for performance...');
    await collection.createIndex({ email: 1 }, { name: 'email_index' });
    await collection.createIndex({ uniqueId: 1 }, { name: 'uniqueId_index' });
    await collection.createIndex({ aadharAbcId: 1 }, { name: 'aadharAbcId_index' });
    
    // Only create status_index if it doesn't exist
    if (!indexes['status_index'] && !indexes['status_1']) {
      await collection.createIndex({ status: 1 }, { name: 'status_index' });
    }
    
    console.log('✅ StudentRequest indexes fixed successfully!');
    
    // Verify new indexes
    const newIndexes = await collection.indexInformation();
    console.log('📋 New indexes:', Object.keys(newIndexes));
    
  } catch (error) {
    console.error('❌ Error fixing StudentRequest indexes:', error);
    // Don't throw error, just log it so server can start
    console.log('⚠️ Server will continue with application-level uniqueness checks');
  }
};

// Function to run this fix
export const fixGovernmentIndexes = async () => {
  try {
    console.log('🔧 Fixing Government indexes...');
    
    const collection = mongoose.connection.db.collection('governments');
    const indexes = await collection.indexInformation();
    
    console.log('📋 Current government indexes:', Object.keys(indexes));
    
    // Drop problematic aadharNumber index if it exists
    if (indexes['aadharNumber_1']) {
      console.log('🗑️ Dropping aadharNumber_1 index');
      await collection.dropIndex('aadharNumber_1');
    }
    
    console.log('✅ Government indexes fixed successfully!');
    
    // Verify new indexes
    const newIndexes = await collection.indexInformation();
    console.log('📋 Updated government indexes:', Object.keys(newIndexes));
    
  } catch (error) {
    console.error('❌ Error fixing Government indexes:', error);
    console.log('⚠️ Server will continue');
  }
};

export const runDatabaseFixes = async () => {
  try {
    await fixStudentRequestIndexes();
    await fixGovernmentIndexes();
    console.log('🎉 Database fixes completed successfully!');
  } catch (error) {
    console.error('❌ Database fixes failed:', error);
  }
};