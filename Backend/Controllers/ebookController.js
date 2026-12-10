// controllers/ebookController.js
import Ebook from "../Models/Ebook.js";
import path from "path";
import fs from "fs";
import { createNotification } from "./notificationController.js";

// 🔧 Utility function for consistent path handling
const getFilePath = (pdfUrl) => {
  const normalizedPath = pdfUrl.replace(/\//g, path.sep);
  return path.join(process.cwd(), normalizedPath);
};

// Upload Ebook
export const uploadEbook = async (req, res) => {
  try {
    const { className, subjectName, chapterName } = req.body;

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please upload a PDF file"
      });
    }

// 🔥 FIX : Use consistent path handling for cross-platform compatibility
    const pdfPath = path.join("uploads", req.body.className, req.body.subjectName, req.file.filename);

    const newEbook = new Ebook({
      className,
      subjectName,
      chapterName,
      pdfUrl: pdfPath,   // 🔥 SAVE FIXED PATH
      uploadedBy: req.user.id
    });

    await newEbook.save();

    res.status(201).json({
      success: true,
      message: "Ebook uploaded successfully",
      data: newEbook
    });

    // 🔔 Create Notification (non-blocking, won't affect main flow)
try {
  await createNotification({
    title: `New E-Book Uploaded (${newEbook.className} - ${newEbook.subjectName})`,
    type: "ebook",
    link: "/e-book-materials", // frontend route
    message: `Chapter: ${newEbook.chapterName}`,
    meta: { 
      resourceId: String(newEbook._id),
      uploaderId: req.user?.id || null 
    }
  });
} catch (err) {
  console.error("Notification Error (Ebook Upload):", err.message);
}


  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error uploading ebook",
      error: error.message
    });
  }
};


// Get all ebooks
export const getEbooks = async (req, res) => {
  try {
    const ebooks = await Ebook.find({})
      .populate("uploadedBy", "name email")
      .sort({ createdAt: -1 });

    // Add file existence status to each ebook
    const ebooksWithStatus = ebooks.map((ebook) => {
      const filePath = getFilePath(ebook.pdfUrl);
      const fileExists = fs.existsSync(filePath);
      
      return {
        ...ebook.toObject(),
        fileExists: fileExists
      };
    });

    res.json({
      success: true,
      count: ebooks.length,
      data: ebooksWithStatus
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error fetching ebooks",
      error: error.message
    });
  }
};

// Get all classes
export const getClasses = async (req, res) => {
  try {
    const classes = await Ebook.distinct("className", {});

    const classList = classes.map((className) => ({
      id: className,
      name: className
    }));

    res.json({
      success: true,
      data: classList
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error fetching classes",
      error: error.message
    });
  }
};

// Get subjects
export const getSubjects = async (req, res) => {
  try {
    const { classId } = req.params;

    const subjects = await Ebook.distinct("subjectName", {
      className: classId
    });

    const subjectList = subjects.map((subjectName) => ({
      id: subjectName,
      name: subjectName
    }));

    res.json({
      success: true,
      data: subjectList
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error fetching subjects",
      error: error.message
    });
  }
};

// Get chapters
export const getChapters = async (req, res) => {
  try {
    const { classId, subjectId } = req.params;

    const chapters = await Ebook.distinct("chapterName", {
      className: classId,
      subjectName: subjectId
    });

    const chapterList = chapters.map((chapterName) => ({
      id: chapterName,
      name: chapterName
    }));

    res.json({
      success: true,
      data: chapterList
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error fetching chapters",
      error: error.message
    });
  }
};

// Get materials
export const getMaterials = async (req, res) => {
  try {
    const { classId, subjectId, chapterId } = req.params;

    const materials = await Ebook.find({
      className: classId,
      subjectName: subjectId,
      chapterName: chapterId
    }).populate("uploadedBy", "name");

    const materialList = materials.map((material) => {
      const filePath = getFilePath(material.pdfUrl);
      const fileExists = fs.existsSync(filePath);
      
      return {
        id: material._id,
        name: material.chapterName,
        pdfUrl: material.pdfUrl,
        downloadUrl: `/api/ebooks/download/${material._id}`,
        className: material.className,
        subjectName: material.subjectName,
        chapterName: material.chapterName,
        uploadedBy: material.uploadedBy?.name,
        fileExists: fileExists  // Add file existence status
      };
    });

    res.json({
      success: true,
      data: materialList
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error fetching materials",
      error: error.message
    });
  }
};

// Download PDF
export const downloadMaterial = async (req, res) => {
  try {
    const { materialId } = req.params;

    const material = await Ebook.findById(materialId);

    if (!material) {
      return res.status(404).json({ success: false, message: "Material not found" });
    }

    const filePath = getFilePath(material.pdfUrl);

    if (!fs.existsSync(filePath)) {
      console.error(`❌ File not found: ${filePath}`);
      console.error(`📁 Requested PDF URL: ${material.pdfUrl}`);
      console.error(`🆔 Material ID: ${materialId}`);
      console.error(`📖 Material details:`, material);
      console.error(`🔍 Current working directory: ${process.cwd()}`);
      console.error(`📂 Uploads directory exists: ${fs.existsSync(path.join(process.cwd(), 'uploads'))}`);
      
      // Try to find similar files
      const uploadsDir = path.join(process.cwd(), 'uploads');
      if (fs.existsSync(uploadsDir)) {
        console.log(`📋 Available files in uploads:`);
        const listFiles = (dir, prefix = '') => {
          try {
            const items = fs.readdirSync(dir);
            items.forEach(item => {
              const fullPath = path.join(dir, item);
              const stat = fs.statSync(fullPath);
              if (stat.isDirectory()) {
                listFiles(fullPath, prefix + item + '/');
              } else if (item.endsWith('.pdf')) {
                console.log(`   ${prefix}${item}`);
              }
            });
          } catch (err) {
            console.log(`   Error reading directory: ${err.message}`);
          }
        };
        listFiles(uploadsDir);
      }
      
      return res.status(404).json({
        success: false,
        message: "PDF file not found on server",
        details: {
          requestedPath: material.pdfUrl,
          fullPath: filePath,
          materialId: materialId,
          chapterName: material.chapterName
        }
      });
    }

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition",
      `attachment; filename="${material.chapterName}.pdf"`
    );

    fs.createReadStream(filePath).pipe(res);

  } catch (error) {
    console.error("Download error:", error);
    res.status(500).json({
      success: false,
      message: "Error downloading material",
      error: error.message
    });
  }
};

// Seed data
export const seedData = async (req, res) => {
  try {
    const sampleData = [
      {
        className: "class-10",
        subjectName: "science",
        chapterName: "Chapter 1 - Chemical Reactions",
        pdfUrl: "uploads/class-10/science/chapter-1.pdf",
        uploadedBy: req.user?.id
      },
      {
        className: "class-10",
        subjectName: "science",
        chapterName: "Chapter 2 - Acids, Bases and Salts",
        pdfUrl: "uploads/class-10/science/chapter-2.pdf",
        uploadedBy: req.user?.id
      },
      {
        className: "class-10",
        subjectName: "science",
        chapterName: "Chapter 3 - Metals and Non-metals",
        pdfUrl: "uploads/class-10/science/chapter-3.pdf",
        uploadedBy: req.user?.id
      }
    ];

    await Ebook.deleteMany({});
    const result = await Ebook.insertMany(sampleData);

    res.json({
      success: true,
      message: "Sample data added successfully!",
      count: result.length,
      data: result
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// DELETE MATERIAL
export const deleteMaterial = async (req, res) => {
  try {
    const { materialId } = req.params;

    const material = await Ebook.findById(materialId);
    if (!material) {
      return res.status(404).json({
        success: false,
        message: "Material not found"
      });
    }

// Delete file from server
    const filePath = getFilePath(material.pdfUrl);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    // Delete DB record
    await Ebook.findByIdAndDelete(materialId);

    res.json({
      success: true,
      message: "Material deleted successfully"
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error deleting material",
      error: error.message
    });
  }
};

// 🔧 Diagnostic and fix function
export const diagnoseAndFixEbooks = async (req, res) => {
  try {
    console.log("🔍 Starting ebook diagnosis...");
    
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
              const fullPath = path.join(dir, pdfFile);
              console.log(`   🔍 Checking: ${fullPath}`);
              
              // For now, just use the first PDF we find in the right directory
              if (dir.includes(ebook.className) && dir.includes(ebook.subjectName)) {
                foundFile = pdfFile;
                foundPath = fullPath;
                break;
              }
            }
            if (foundFile) break;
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
    
    res.json({
      success: true,
      message: "Diagnosis complete",
      data: {
        total: ebooks.length,
        missing: missingCount,
        fixed: fixedCount,
        remaining: missingCount - fixedCount
      }
    });
    
  } catch (error) {
    console.error("❌ Error during diagnosis:", error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};