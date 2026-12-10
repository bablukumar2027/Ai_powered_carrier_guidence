import express from 'express';
import jwt from 'jsonwebtoken';
import { 
  detectDropouts, 
  markAsDropout, 
  getDropoutAnalytics, 
  followUpDropout 
} from '../Controllers/dropoutController.js';

const router = express.Router();

// Authentication middleware inline
const authenticateInstitution = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }
    
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Check if token is expired
    if (decoded.exp && Date.now() >= decoded.exp * 1000) {
      return res.status(401).json({
        success: false,
        message: 'Token expired. Please login again.',
        error: 'TOKEN_EXPIRED'
      });
    }
    
    // Set institution data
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
    
    // Handle specific JWT errors
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Token expired. Please login again.',
        error: 'TOKEN_EXPIRED'
      });
    }
    
    return res.status(401).json({
      success: false,
      message: 'Invalid token'
    });
  }
};

// Detect potential dropouts based on attendance
router.get('/detect', authenticateInstitution, detectDropouts);

// Mark students as dropouts
router.post('/mark', authenticateInstitution, markAsDropout);

// Get dropout analytics and history
router.get('/analytics', authenticateInstitution, getDropoutAnalytics);

// Record follow-up on potential dropouts
router.post('/follow-up', authenticateInstitution, followUpDropout);

export default router;