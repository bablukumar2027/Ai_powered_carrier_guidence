// Manual ebook path fix based on existing files
import mongoose from "mongoose";
import Ebook from "./Models/Ebook.js";

const manualFix = async () => {
  try {
    // Use the same connection string as the server
    await mongoose.connect("mongodb://localhost:27017/margdarshak");
    console.log("✅ Connected to database");
    
    // Update the existing ebooks with correct paths based on actual files
    const updates = [
      {
        className: "class-10",
        subjectName: "science", 
        chapterName: "chemical",
        newPdfUrl: "uploads/class-10/science/class10-science-ch1.pdf-1763634201028.pdf"
      },
      {
        className: "class-10",
        subjectName: "science",
        chapterName: "reaction", 
        newPdfUrl: "uploads/class-10/science/class10-science-ch2.pdf-1763634218312.pdf"
      }
    ];
    
    for (const update of updates) {
      const result = await Ebook.updateOne(
        {
          className: update.className,
          subjectName: update.subjectName,
          chapterName: update.chapterName
        },
        {
          $set: { pdfUrl: update.newPdfUrl }
        }
      );
      
      console.log(`📖 Updated ${update.chapterName}: ${result.modifiedCount} documents modified`);
    }
    
    console.log("\n✅ Manual fix complete");
    await mongoose.disconnect();
    
  } catch (error) {
    console.error("❌ Error:", error);
  }
};

manualFix();