import mongoose from 'mongoose';

async function fixGovernmentIndex() {
  try {
    await mongoose.connect('mongodb://localhost:27017/margdarshak', {
    serverSelectionTimeoutMS: 10000,
    connectTimeoutMS: 10000,
    bufferCommands: false,
  });
    console.log('Connected to MongoDB');

    const db = mongoose.connection.db;
    const collection = db.collection('governments');

    // Check current indexes
    const indexes = await collection.listIndexes().toArray();
    console.log('Current indexes:', indexes.map(idx => ({ name: idx.name, key: idx.key })));

    // Drop the problematic aadharNumber index if it exists
    const aadharIndex = indexes.find(idx => idx.name === 'aadharNumber_1');
    if (aadharIndex) {
      await collection.dropIndex('aadharNumber_1');
      console.log('Successfully dropped aadharNumber_1 index');
    } else {
      console.log('aadharNumber_1 index not found');
    }

    // Verify the fix
    const updatedIndexes = await collection.listIndexes().toArray();
    console.log('Updated indexes:', updatedIndexes.map(idx => ({ name: idx.name, key: idx.key })));

    console.log('Government index fix completed successfully!');
  } catch (error) {
    console.error('Error fixing government index:', error);
  } finally {
    await mongoose.disconnect();
  }
}

fixGovernmentIndex();