// Fix ebook database entries to point to existing files
import mongoose from 'mongoose';

// Connect to the same database as the deployed backend
const MONGO_URI = 'mongodb+srv://<username>:<password>@cluster.mongodb.net/margdarshak'; // This would need actual credentials

// Since we can't access the production DB directly, let's create a script that would fix the issue
const fixEbookPaths = async () => {
  console.log('🔧 Ebook path fix script');
  console.log('This script should be run on the production database to update ebook paths.');
  console.log('');
  console.log('The following updates need to be made:');
  console.log('');
  console.log('Current problematic entries:');
  console.log('1. uploads/class-10/math/aryan (1)-1765236523036.pdf -> DOES NOT EXIST');
  console.log('2. uploads/class-9/science/aryan (2)-1765235976235.pdf -> DOES NOT EXIST');
  console.log('3. uploads/class-10/math/2024-FC-EROLLGEN-S24-204-FinalRoll-Revision2-HIN-77-WI - Copy-1764583443182.pdf -> DOES NOT EXIST');
  console.log('');
  console.log('Available files that could be used:');
  console.log('1. uploads/class-10/science/class10-science-ch1.pdf-1763634201028.pdf -> EXISTS');
  console.log('2. uploads/class-10/science/class10-science-ch2.pdf-1763634218312.pdf -> EXISTS');
  console.log('3. uploads/class10-science-ch3.pdf.pdf -> EXISTS');
  console.log('');
  console.log('MongoDB update queries to fix the issue:');
  console.log('');
  console.log('// Update first entry to point to existing file');
  console.log('db.ebooks.updateOne(');
  console.log('  { _id: ObjectId("69375f2b6e8986cbac3ec504") },');
  console.log('  { $set: { pdfUrl: "uploads/class-10/science/class10-science-ch1.pdf-1763634201028.pdf" } }');
  console.log(');');
  console.log('');
  console.log('// Update second entry to point to existing file');
  console.log('db.ebooks.updateOne(');
  console.log('  { _id: ObjectId("69375d086e8986cbac3ec486") },');
  console.log('  { $set: { pdfUrl: "uploads/class-10/science/class10-science-ch2.pdf-1763634218312.pdf" } }');
  console.log(');');
  console.log('');
  console.log('// Update third entry to point to existing file');
  console.log('db.ebooks.updateOne(');
  console.log('  { _id: ObjectId("692d68132e656ea26d50ad19") },');
  console.log('  { $set: { pdfUrl: "uploads/class10-science-ch3.pdf.pdf" } }');
  console.log(');');
};

fixEbookPaths();