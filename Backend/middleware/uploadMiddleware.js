// middleware/uploadMiddleware.js
import multer from 'multer';
import path from 'path';
import fs from 'fs';


// Configure storage
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const { className, subjectName } = req.body;
    
    // Create folder structure: uploads/class-10/maths/
    const uploadPath = `uploads/${className}/${subjectName}/`;
    
    // Create directory if doesn't exist
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    
    cb(null, uploadPath);
  },
  filename: function (req, file, cb) {
    // Keep original filename with timestamp
    const timestamp = Date.now();
    const originalName = path.parse(file.originalname).name;
    const extension = path.parse(file.originalname).ext;
    cb(null, `${originalName}-${timestamp}${extension}`);
  }
});

// File filter for PDF only
const fileFilter = (req, file, cb) => {
  if (file.mimetype === 'application/pdf') {
    cb(null, true);
  } else {
    cb(new Error('Only PDF files are allowed!'), false);
  }
};

const upload = multer({ 
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  }
});

export default upload;