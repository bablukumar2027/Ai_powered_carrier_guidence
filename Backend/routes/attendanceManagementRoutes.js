import express from 'express';
import multer from 'multer';
import AttendanceController from '../Controllers/attendanceManagementController.js';
import auth from '../middleware/schollegeauth.js';

const router = express.Router();

// Configure multer for file upload
const storage = multer.memoryStorage();
const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    // Check file extension
    const allowedExtensions = ['.xls', '.xlsx', '.csv'];
    const fileExtension = file.originalname.toLowerCase().substring(file.originalname.lastIndexOf('.'));
    
    if (allowedExtensions.includes(fileExtension)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file format. Please upload .xls, .xlsx, or .csv files only.'));
    }
  }
});

// Student Registration Routes
router.post('/register', auth, AttendanceController.registerStudent.bind(AttendanceController));

// Attendance Upload Routes
router.post('/upload', auth, upload.single('attendanceFile'), AttendanceController.uploadAttendanceSheet.bind(AttendanceController));

// Student Attendance Routes
router.get('/student', auth, AttendanceController.getStudentAttendance.bind(AttendanceController));
router.put('/student', auth, AttendanceController.updateStudentAttendance.bind(AttendanceController));

// School Attendance Routes
router.get('/school', auth, AttendanceController.getSchoolAttendance.bind(AttendanceController));
router.get('/school/at-risk', auth, AttendanceController.getStudentsAtRisk.bind(AttendanceController));

// Promotion Routes
router.post('/promote-students/:schoolId', auth, AttendanceController.promoteStudents.bind(AttendanceController));
router.post('/block-from-promotion', auth, AttendanceController.blockStudentFromPromotion.bind(AttendanceController));

// Report Routes
router.get('/report', auth, AttendanceController.generateAttendanceReport.bind(AttendanceController));

export default router;