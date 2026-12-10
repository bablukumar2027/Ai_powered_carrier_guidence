import multer from "multer";
import path from "path";

// File storage location
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads/"); // backend/uploads/
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + "-" + file.originalname);
  }
});

// File filter (PDF / CSV / EXCEL)
const fileFilter = (req, file, cb) => {
  const allowed = [
    "text/csv",
    "application/vnd.ms-excel",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
  ];

  if (allowed.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error("Only CSV or Excel files are allowed!"), false);
  }
};

const upload = multer({ storage, fileFilter });

export default upload;
