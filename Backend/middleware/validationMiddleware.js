import mongoose from "mongoose";
import User from "../Models/User.js";
import StudentRequest from "../Models/StudentRequest.js";

/**
 * Middleware to validate Aadhaar number uniqueness
 * Checks if Aadhaar number is already registered in User or StudentRequest collections
 */
export const validateAadhaarUniqueness = async (req, res, next) => {
  try {
    const { aadharAbcId, email, uniqueId } = req.body;

    // Skip validation if Aadhaar number not provided
    if (!aadharAbcId) {
      return next();
    }

    const aadharUpper = aadharAbcId.toUpperCase();

    // Check in User collection
    const existingUser = await User.findOne({ 
      aadharAbcId: aadharUpper 
    });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "This Aadhaar number is already registered. You cannot register again with the same Aadhaar number.",
        field: "aadharAbcId",
        existingUser: {
          name: existingUser.name,
          email: existingUser.email,
          uniqueId: existingUser.uniqueId,
          institutionName: existingUser.institutionName
        }
      });
    }

    // Check in StudentRequest collection - only block if PENDING or APPROVED
    const existingRequest = await StudentRequest.findOne({ 
      aadharAbcId: aadharUpper,
      status: { $in: ["pending", "approved"] }
    });

    if (existingRequest) {
      let message = "A registration request with this Aadhaar number already exists and is pending approval.";
      if (existingRequest.status === "approved") {
        message = "This Aadhaar number is already registered and approved. Please login directly.";
      }
      
      return res.status(400).json({
        success: false,
        message: message,
        field: "aadharAbcId",
        existingRequest: {
          name: existingRequest.name,
          email: existingRequest.email,
          uniqueId: existingRequest.uniqueId,
          institutionName: existingRequest.institutionName,
          status: existingRequest.status
        }
      });
    }

    // Check for REJECTED requests - allow re-registration
    const rejectedRequest = await StudentRequest.findOne({ 
      aadharAbcId: aadharUpper,
      status: "rejected"
    });

    if (rejectedRequest) {
      console.log(`🔄 Found rejected request for Aadhaar ${aadharUpper}, allowing re-registration`);
      // Add rejected request info to request for tracking
      req.rejectedRequest = rejectedRequest;
    }

    next();
  } catch (error) {
    console.error("Error validating Aadhaar uniqueness:", error);
    res.status(500).json({
      success: false,
      message: "Server error during Aadhaar validation",
      error: error.message
    });
  }
};

/**
 * Middleware to validate email uniqueness
 */
export const validateEmailUniqueness = async (req, res, next) => {
  try {
    const { email } = req.body;

    if (!email) {
      return next();
    }

    const emailLower = email.toLowerCase();

    // Check in User collection
    const existingUser = await User.findOne({ 
      email: emailLower 
    });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "This email address is already registered. Please use a different email or try logging in.",
        field: "email"
      });
    }

    // Check in StudentRequest collection - only block if PENDING or APPROVED
    const existingRequest = await StudentRequest.findOne({ 
      email: emailLower,
      status: { $in: ["pending", "approved"] }
    });

    if (existingRequest) {
      let message = "A registration request with this email already exists and is pending approval.";
      if (existingRequest.status === "approved") {
        message = "This email is already registered and approved. Please login directly.";
      }
      
      return res.status(400).json({
        success: false,
        message: message,
        field: "email"
      });
    }

    next();
  } catch (error) {
    console.error("Error validating email uniqueness:", error);
    res.status(500).json({
      success: false,
      message: "Server error during email validation",
      error: error.message
    });
  }
};

/**
 * Middleware to validate unique ID uniqueness
 */
export const validateUniqueIdUniqueness = async (req, res, next) => {
  try {
    const { uniqueId } = req.body;

    if (!uniqueId) {
      return next();
    }

    const uniqueIdUpper = uniqueId.toUpperCase();

    // Check in User collection
    const existingUser = await User.findOne({ 
      uniqueId: uniqueIdUpper 
    });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "This Unique ID is already registered. Please use a different Unique ID.",
        field: "uniqueId"
      });
    }

    // Check in StudentRequest collection - only block if PENDING or APPROVED
    const existingRequest = await StudentRequest.findOne({ 
      uniqueId: uniqueIdUpper,
      status: { $in: ["pending", "approved"] }
    });

    if (existingRequest) {
      let message = "A registration request with this Unique ID already exists and is pending approval.";
      if (existingRequest.status === "approved") {
        message = "This Unique ID is already registered and approved. Please login directly.";
      }
      
      return res.status(400).json({
        success: false,
        message: message,
        field: "uniqueId"
      });
    }

    next();
  } catch (error) {
    console.error("Error validating Unique ID uniqueness:", error);
    res.status(500).json({
      success: false,
      message: "Server error during Unique ID validation",
      error: error.message
    });
  }
};

/**
 * Combined validation middleware for all fields
 */
export const validateRegistrationUniqueness = [
  validateAadhaarUniqueness,
  validateEmailUniqueness,
  validateUniqueIdUniqueness
];

export default {
  validateAadhaarUniqueness,
  validateEmailUniqueness,
  validateUniqueIdUniqueness,
  validateRegistrationUniqueness
};