import express from 'express';
import { validateAadhaarUniqueness } from '../middleware/validationMiddleware.js';

const router = express.Router();

/**
 * Check if Aadhaar number is available for registration
 * This can be used for real-time validation in frontend forms
 */
router.post('/check-aadhaar', validateAadhaarUniqueness, async (req, res) => {
  res.json({
    success: true,
    message: "Aadhaar number is available for registration",
    available: true
  });
});

/**
 * Check if email is available for registration
 */
router.post('/check-email', async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Email is required"
      });
    }

    const emailLower = email.toLowerCase();

    // Check in User collection
    const existingUser = await User.findOne({ 
      email: emailLower 
    });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "This email address is already registered",
        available: false,
        field: "email"
      });
    }

    // Check in StudentRequest collection
    const existingRequest = await StudentRequest.findOne({ 
      email: emailLower 
    });

    if (existingRequest) {
      return res.status(400).json({
        success: false,
        message: "A registration request with this email already exists",
        available: false,
        field: "email"
      });
    }

    res.json({
      success: true,
      message: "Email is available for registration",
      available: true
    });

  } catch (error) {
    console.error("Error checking email availability:", error);
    res.status(500).json({
      success: false,
      message: "Server error during email validation",
      error: error.message
    });
  }
});

/**
 * Check if Unique ID is available for registration
 */
router.post('/check-unique-id', async (req, res) => {
  try {
    const { uniqueId } = req.body;

    if (!uniqueId) {
      return res.status(400).json({
        success: false,
        message: "Unique ID is required"
      });
    }

    const uniqueIdUpper = uniqueId.toUpperCase();

    // Check in User collection
    const existingUser = await User.findOne({ 
      uniqueId: uniqueIdUpper 
    });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "This Unique ID is already registered",
        available: false,
        field: "uniqueId"
      });
    }

    // Check in StudentRequest collection
    const existingRequest = await StudentRequest.findOne({ 
      uniqueId: uniqueIdUpper 
    });

    if (existingRequest) {
      return res.status(400).json({
        success: false,
        message: "A registration request with this Unique ID already exists",
        available: false,
        field: "uniqueId"
      });
    }

    res.json({
      success: true,
      message: "Unique ID is available for registration",
      available: true
    });

  } catch (error) {
    console.error("Error checking Unique ID availability:", error);
    res.status(500).json({
      success: false,
      message: "Server error during Unique ID validation",
      error: error.message
    });
  }
});

export default router;