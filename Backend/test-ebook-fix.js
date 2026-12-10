// Test and fix ebook functionality
import mongoose from 'mongoose';
import Ebook from './Models/Ebook.js';

// MongoDB connection
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/margdarshak');
    console.log('✅ Connected to MongoDB');
  } catch (error) {
    console.error('❌ MongoDB connection error:', error);
    process.exit(1);
  }
};

const testEbookFunctionality = async () => {
  await connectDB();
  
  try {
    console.log('🔍 Checking existing ebooks...');
    const existingEbooks = await Ebook.find({});
    console.log(`Found ${existingEbooks.length} existing ebooks:`);
    existingEbooks.forEach(ebook => {
      console.log(`- ${ebook.className} / ${ebook.subjectName} / ${ebook.chapterName}`);
      console.log(`  PDF URL: ${ebook.pdfUrl}`);
    });
    
    // Check if the PDF file exists
    const fs = await import('fs');
    const path = await import('path');
    
    for (const ebook of existingEbooks) {
      const filePath = path.join(process.cwd(), ebook.pdfUrl.replace(/\//g, path.sep));
      const fileExists = fs.existsSync(filePath);
      console.log(`File exists for ${ebook.chapterName}: ${fileExists ? '✅' : '❌'} (${filePath})`);
    }
    
    // If no ebooks exist, create a test one
    if (existingEbooks.length === 0) {
      console.log('\n📝 Creating test ebook entry...');
      
      // Find a government user to associate with
      const Government = mongoose.model('Government');
      const govUser = await Government.findOne();
      
      if (govUser) {
        const testEbook = new Ebook({
          className: "class-10",
          subjectName: "science", 
          chapterName: "Chapter 3 - Metals and Non-metals",
          pdfUrl: "uploads/class10-science-ch3.pdf.pdf",
          uploadedBy: govUser._id
        });
        
        await testEbook.save();
        console.log('✅ Test ebook created successfully!');
      } else {
        console.log('❌ No government user found to associate with ebook');
      }
    }
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Disconnected from MongoDB');
  }
};

testEbookFunctionality();