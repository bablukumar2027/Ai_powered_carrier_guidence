import multer from "multer";
import path from "path";
import fs from "fs";

// Ensure folder exists
const uploadPath = "uploads/government";
if (!fs.existsSync(uploadPath)) {
  fs.mkdirSync(uploadPath, { recursive: true });
}

// Allowed file types
const allowedTypes = [
  "image/jpeg",
  "image/png",
  "image/jpg",
  "application/pdf"
];

const fileFilter = (req, file, cb) => {
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error("Invalid file type. Only JPG, PNG, PDF allowed!"), false);
  }
};

// Storage engine
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const fileName =
      Date.now() +
      "-" +
      file.fieldname +
      path.extname(file.originalname);

    cb(null, fileName);
  },
});

// Multer instance
export const uploadGovDocs = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB max
});
