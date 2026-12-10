import express from 'express';
import multer from 'multer';
import AttendanceController from '../Controllers/attendanceController.js';
import auth from '../middleware/schollegeauth.js';

const router = express.Router();

// Configure multer for file upload
const storage = multer.memoryStorage();
const upload = multer({
    storage: storage,
    limits: {
        fileSize: 5 * 1024 * 1024, // 5MB limit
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

// Route to update attendance from Excel file
router.post('/update', auth, upload.single('attendanceFile'), AttendanceController.updateAttendance.bind(AttendanceController));

// Route to get historical attendance data
router.get('/historical', auth, AttendanceController.getHistoricalAttendance.bind(AttendanceController));

export default router;