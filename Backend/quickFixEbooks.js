// Quick fix for ebook paths
import mongoose from "mongoose";
import Ebook from "./Models/Ebook.js";
import path from "path";
import fs from "fs";

const fixEbookPaths = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || "mongodb://localhost:27017/margdarshak");
    console.log("✅ Connected to database");
    
    const ebooks = await Ebook.find({});
    console.log(`📚 Found ${ebooks.length} ebooks`);
    
    for (const ebook of ebooks) {
      console.log(`\n📖 ${ebook.chapterName}`);
      console.log(`   Current path: ${ebook.pdfUrl}`);
      
      // Try to find the file in the actual directory structure
      const uploadsDir = path.join(process.cwd(), 'uploads');
      const possibleDirs = [
        path.join(uploadsDir, ebook.className, ebook.subjectName),
        path.join(uploadsDir, ebook.className),
        uploadsDir
      ];
      
      let foundFile = null;
      let foundPath = null;
      
      for (const dir of possibleDirs) {
        if (fs.existsSync(dir)) {
          const files = fs.readdirSync(dir);
          const pdfFiles = files.filter(f => f.endsWith('.pdf'));
          
          for (const pdfFile of pdfFiles) {
            // Check if this could be the right file (loose matching)
            const pdfBaseName = path.basename(pdfFile, '.pdf').toLowerCase();
            const chapterBaseName = ebook.chapterName.toLowerCase();
            
            if (pdfBaseName.includes(chapterBaseName) || 
                chapterBaseName.includes(pdfBaseName) ||
                pdfBaseName.includes('ch1') || pdfBaseName.includes('ch2') || 
                pdfBaseName.includes('chapter')) {
              foundFile = pdfFile;
              foundPath = path.join(dir, pdfFile);
              console.log(`   🔍 Found possible match: ${foundPath}`);
              break;
            }
          }
          if (foundFile) break;
        }
      }
      
      if (foundPath) {
        // Update the database with the correct relative path
        const relativePath = path.relative(process.cwd(), foundPath).replace(/\\/g, '/');
        ebook.pdfUrl = relativePath;
        await ebook.save();
        console.log(`   ✅ FIXED: Updated path to ${relativePath}`);
      } else {
        console.log(`   ❌ No matching file found`);
      }
    }
    
    console.log("\n✅ Path fixing complete");
    await mongoose.disconnect();
    
  } catch (error) {
    console.error("❌ Error:", error);
  }
};

fixEbookPaths();