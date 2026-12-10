import express from 'express';
import User from '../Models/User.js';
import Institution from '../Models/Institution.js';
import SchollegeUser from '../Models/schollegeMod.js';
import jwt from 'jsonwebtoken';

const router = express.Router();

// Get students belonging to the logged-in institution
router.get('/institution-students', async (req, res) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    
    console.log('institution-students route - token:', token ? 'exists' : 'missing');
    
    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }
    
    // Verify token and get user info
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    console.log('institution-students route - decoded token:', decoded);
    
    let institution;
    const userId = decoded.user?.id || decoded.userId;
    console.log('institution-students route - looking for userId:', userId);
    
    // First try to get SchollegeUser
    const schollegeUser = await SchollegeUser.findById(userId);
    
    if (schollegeUser) {
      // User found in SchollegeUser collection
      institution = await Institution.findById(schollegeUser.institutionId);
    } else {
      // User not found in SchollegeUser, try as counsellor in Institution
      if (decoded.user?.institutionId) {
        institution = await Institution.findById(decoded.user.institutionId);
      } else {
        // Try to find institution where this user is a counsellor
        institution = await Institution.findOne({ "counsellors._id": userId });
      }
    }
    
    if (!institution) {
      return res.status(404).json({
        success: false,
        message: 'Institution not found'
      });
    }

    // Get institution name
    const institutionName = institution.institutionName;
    
    if (!institutionName) {
      return res.status(400).json({
        success: false,
        message: 'Institution name not found'
      });
    }

    // Find all students belonging to this institution
    const students = await User.find({
      institutionName: institutionName,
      role: 'user'
    }).select('-password');

    res.status(200).json({
      success: true,
      students,
      count: students.length
    });
  } catch (error) {
    console.error('Error fetching institution students:', error);
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        message: 'Invalid token',
      });
    }
    res.status(500).json({
      success: false,
      message: 'Server error fetching students',
      error: error.message
    });
  }
});

// Update a student
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const token = req.headers.authorization?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }
    
    // Verify token and get user info
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    let institution;
    const userId = decoded.user?.id || decoded.userId;
    
    // First try to get SchollegeUser
    const schollegeUser = await SchollegeUser.findById(userId);
    
    if (schollegeUser) {
      // User found in SchollegeUser collection
      institution = await Institution.findById(schollegeUser.institutionId);
    } else {
      // User not found in SchollegeUser, try as counsellor in Institution
      if (decoded.user?.institutionId) {
        institution = await Institution.findById(decoded.user.institutionId);
      } else {
        // Try to find institution where this user is a counsellor
        institution = await Institution.findOne({ "counsellors._id": userId });
      }
    }
    
    if (!institution) {
      return res.status(404).json({
        success: false,
        message: 'Institution not found'
      });
    }

    // Get institution name
    const institutionName = institution.institutionName;

    // Find and update the student, ensuring they belong to this institution
    const student = await User.findOneAndUpdate(
      {
        _id: id,
        institutionName: institutionName,
        role: 'user'
      },
      updates,
      { new: true, runValidators: true }
    ).select('-password');

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found or does not belong to your institution'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Student updated successfully',
      student
    });
  } catch (error) {
    console.error('Error updating student:', error);
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        message: 'Invalid token',
      });
    }
    res.status(500).json({
      success: false,
      message: 'Server error updating student',
      error: error.message
    });
  }
});

// Delete a student
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const token = req.headers.authorization?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }
    
    // Verify token and get user info
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    let institution;
    const userId = decoded.user?.id || decoded.userId;
    
    // First try to get SchollegeUser
    const schollegeUser = await SchollegeUser.findById(userId);
    
    if (schollegeUser) {
      // User found in SchollegeUser collection
      institution = await Institution.findById(schollegeUser.institutionId);
    } else {
      // User not found in SchollegeUser, try as counsellor in Institution
      if (decoded.user?.institutionId) {
        institution = await Institution.findById(decoded.user.institutionId);
      } else {
        // Try to find institution where this user is a counsellor
        institution = await Institution.findOne({ "counsellors._id": userId });
      }
    }
    
    if (!institution) {
      return res.status(404).json({
        success: false,
        message: 'Institution not found'
      });
    }

    // Get institution name
    const institutionName = institution.institutionName;

    // Find and delete the student, ensuring they belong to this institution
    const student = await User.findOneAndDelete({
      _id: id,
      institutionName: institutionName,
      role: 'user'
    });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found or does not belong to your institution'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Student deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting student:', error);
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        message: 'Invalid token',
      });
    }
    res.status(500).json({
      success: false,
      message: 'Server error deleting student',
      error: error.message
    });
  }
});

export default router;