import express from 'express';
import jwt from 'jsonwebtoken';
import { 
  searchStudentForTC, 
  issueTC, 
  getSchoolTCs, 
  getTCByNumber, 
  checkTCStatus, 
  toggleStudentTCStatus,
  updateTCStatus 
} from '../Controllers/tcController.js';
import { auth } from '../middleware/schollegeauth.js';

const router = express.Router();

router.post('/toggle-status', auth, toggleStudentTCStatus);

// Search student by unique ID for TC issuance
router.get('/search/:uniqueId', auth, searchStudentForTC);

// Issue TC to a student
router.post('/issue', auth, issueTC);

// Get all TCs issued by this school
router.get('/school', auth, getSchoolTCs);

// Get TC details by TC number (public endpoint for verification)
router.get('/verify/:tcNumber', getTCByNumber);

// Check TC status before school change request
router.get('/check-status/:uniqueId', checkTCStatus);

// Update TC status (for admin purposes)
router.patch('/update/:tcId', auth, updateTCStatus);

export default router;