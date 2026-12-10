import express from 'express';
import { 
  upload, 
  uploadAndAnalyzeResume, 
  getResumeHistory, 
  getAnalysisById 
} from '../Controllers/resumeAnalysisController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// Upload and analyze resume (protected route)
router.post('/analyze', 
  protect, 
  upload.single('resume'), 
  uploadAndAnalyzeResume
);

// Get user's resume analysis history (protected route)
router.get('/history', protect, getResumeHistory);

// Get specific analysis by ID (protected route)
router.get('/:id', protect, getAnalysisById);

export default router;