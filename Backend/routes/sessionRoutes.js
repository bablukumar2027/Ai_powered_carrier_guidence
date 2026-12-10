import express from 'express';
import jwt from 'jsonwebtoken';
import {
  registerStudent,
  admitStudent,
  approveTC,
  promoteStudents,
  getMissingStudents,
  getStudentHistory,
  endOfYearPromotion,
  getSessionSummary,
  getStudentsByClass,
  updateStudentStatus
} from '../Controllers/sessionController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

// ================= PUBLIC ROUTES =================
router.post('/register', registerStudent);

// ================= PROTECTED ROUTES =================
router.use(protect);

// School admin routes
router.post('/admit', authorize('school-admin', 'institution'), admitStudent);
router.post('/approve-tc', authorize('school-admin', 'institution'), approveTC);
router.post('/promote', authorize('school-admin', 'institution', 'super-admin'), promoteStudents);

// Counsellor routes
router.get('/missing', authorize('counsellor', 'school-admin', 'institution', 'super-admin'), getMissingStudents);

// All authenticated users
router.get('/:uniqueId/history', getStudentHistory);

// ================= INSTITUTION-SPECIFIC ROUTES =================
// Helper function to verify JWT and attach institution info
async function attachInstitution(req, res, next) {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    if (!token) {
      return res.status(401).json({ success: false, message: 'Authentication required' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (decoded.exp && Date.now() >= decoded.exp * 1000) {
      return res.status(401).json({ success: false, message: 'Token expired. Please login again.', error: 'TOKEN_EXPIRED' });
    }

    if (decoded.user) {
      req.institution = decoded.user;
      req.institution.id = decoded.user.id;
    } else if (decoded.institution) {
      req.institution = decoded.institution;
      req.institution.id = decoded.institution.id;
    } else {
      req.institution = decoded;
      req.institution.id = decoded.id || decoded.userId;
    }

    next();
  } catch (error) {
    console.error('Authentication error:', error);
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ success: false, message: 'Token expired. Please login again.', error: 'TOKEN_EXPIRED' });
    }
    return res.status(401).json({ success: false, message: 'Invalid token' });
  }
}

router.get('/summary', attachInstitution, getSessionSummary);
router.get('/students', attachInstitution, getStudentsByClass);
router.post('/end-year-promotion', attachInstitution, endOfYearPromotion);
router.patch('/student/:studentId/status', attachInstitution, updateStudentStatus);

export default router;
