// Fix ebook paths and diagnose issues
import Ebook from "./Models/Ebook.js";
import path from "path";
import fs from "fs";
import mongoose from "mongoose";

const getFilePath = (pdfUrl) => {
  const normalizedPath = pdfUrl.replace(/\//g, path.sep);
  return path.join(process.cwd(), normalizedPath);
};

const diagnoseAndFixEbooks = async () => {
  try {
    console.log("🔍 Diagnosing ebook paths...");
    
    // Connect to database
    await mongoose.connect(process.env.MONGO_URI || "mongodb://localhost:27017/margdarshak");
    console.log("✅ Connected to database");
    
    // Get all ebooks
    const ebooks = await Ebook.find({});
    console.log(`📚 Found ${ebooks.length} ebooks in database`);
    
    let fixedCount = 0;
    let missingCount = 0;
    
    for (const ebook of ebooks) {
      const filePath = getFilePath(ebook.pdfUrl);
      const fileExists = fs.existsSync(filePath);
      
      console.log(`\n📖 ${ebook.chapterName}`);
      console.log(`   📁 Path: ${ebook.pdfUrl}`);
      console.log(`   💾 Full path: ${filePath}`);
      console.log(`   ✅ Exists: ${fileExists ? 'YES' : 'NO'}`);
      
      if (!fileExists) {
        missingCount++;
        
        // Try to find the file in common locations
        const possiblePaths = [
          path.join(process.cwd(), 'uploads', ebook.className, ebook.subjectName, path.basename(ebook.pdfUrl)),
          path.join(process.cwd(), 'uploads', ebook.className, ebook.subjectName, `${path.basename(ebook.pdfUrl, '.pdf')}.pdf`),
          path.join(process.cwd(), 'uploads', path.basename(ebook.pdfUrl)),
        ];
        
        let foundPath = null;
        for (const possiblePath of possiblePaths) {
          if (fs.existsSync(possiblePath)) {
            foundPath = possiblePath;
            break;
          }
        }
        
        if (foundPath) {
          // Update the database with the correct path
          const relativePath = path.relative(process.cwd(), foundPath).replace(/\\/g, '/');
          ebook.pdfUrl = relativePath;
          await ebook.save();
          console.log(`   🔧 FIXED: Updated path to ${relativePath}`);
          fixedCount++;
        } else {
          console.log(`   ❌ Could not find file for ${ebook.chapterName}`);
        }
      }
    }
    
    console.log(`\n📊 Summary:`);
    console.log(`   Total ebooks: ${ebooks.length}`);
    console.log(`   Missing files: ${missingCount}`);
    console.log(`   Fixed: ${fixedCount}`);
    console.log(`   Remaining issues: ${missingCount - fixedCount}`);
    
    if (missingCount - fixedCount > 0) {
      console.log(`\n⚠️  Some ebooks still have missing files. You may need to:`);
      console.log(`   1. Re-upload the missing files`);
      console.log(`   2. Check if the files were moved or deleted`);
      console.log(`   3. Verify file permissions`);
    }
    
    await mongoose.disconnect();
    console.log("\n✅ Diagnosis complete");
    
  } catch (error) {
    console.error("❌ Error during diagnosis:", error);
    process.exit(1);
  }
};

// Run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  diagnoseAndFixEbooks();
}

export default diagnoseAndFixEbooks;