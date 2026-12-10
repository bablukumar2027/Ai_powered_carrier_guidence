import mongoose from "mongoose";
import StudentRequest from "../Models/studentcounsellorrequest.js";

// Mapping from student reason to NGO types
const reasonToNgoTypes = {
  "Academic Stress": ["Mental Health NGO", "General Support / Welfare NGO"],
  "Career Guidance": ["Career Guidance NGO", "General Support / Welfare NGO"],
  "Family Concerns": ["Child & Family Support NGO", "Mental Health NGO"],
  "Support Female Ngo": ["Female Ngo"],
  Other: ["General Support / Welfare NGO"],
};

export const createRequest = async (req, res) => {
  try {
    const { name, language, reason, email, phone, additionalInfo, studentId } = req.body;

    // Validate required fields including studentId
    if (!studentId) {
      return res.status(400).json({ 
        success: false, 
        message: "Student ID is required" 
      });
    }

    const matchedNgoTypes =
      reasonToNgoTypes[reason] || ["General Support / Welfare NGO"];

    const newReq = new StudentRequest({
      studentId,
      name,
      language,
      reason,
      email,
      phone,
      additionalInfo,
      matchedNgoTypes,
    });

    await newReq.save();

    return res.status(201).json({ 
      success: true, 
      request: newReq,
      message: "Request created successfully"
    });
  } catch (err) {
    console.error("createRequest err:", err);
    return res
      .status(500)
      .json({ success: false, message: "Server error" });
  }
};

// Get all requests for a specific student
export const getStudentRequests = async (req, res) => {
  try {
    const { studentId } = req.params;

    if (!studentId) {
      return res.status(400).json({
        success: false,
        message: "Student ID is required"
      });
    }

    const requests = await StudentRequest.find({ studentId }).sort({ submittedAt: -1 });
    
    return res.json({ 
      success: true, 
      requests,
      count: requests.length
    });
  } catch (err) {
    console.error("getStudentRequests err:", err);
    return res
      .status(500)
      .json({ success: false, message: "Server error" });
  }
};

// Get all requests (admin - for all students)
export const getAllRequests = async (req, res) => {
  try {
    const requests = await StudentRequest.find().sort({ submittedAt: -1 });
    return res.json({ 
      success: true, 
      requests,
      count: requests.length
    });
  } catch (err) {
    console.error("getAllRequests err:", err);
    return res
      .status(500)
      .json({ success: false, message: "Server error" });
  }
};

// Get requests for a specific NGO type
export const getRequestsForNgoType = async (req, res) => {
  try {
    const { ngoType } = req.query;

    if (!ngoType) {
      return res
        .status(400)
        .json({ success: false, message: "ngoType required" });
    }

    const requests = await StudentRequest.find({
      matchedNgoTypes: ngoType,
    }).sort({ submittedAt: -1 });

    return res.json({ 
      success: true, 
      requests,
      count: requests.length
    });
  } catch (err) {
    console.error("getRequestsForNgoType err:", err);
    return res
      .status(500)
      .json({ success: false, message: "Server error" });
  }
};

// Update request status by ID
export const updateRequestStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid request ID"
      });
    }

    const reqDoc = await StudentRequest.findByIdAndUpdate(
      id,
      { status },
      { new: true }
    );

    if (!reqDoc) {
      return res.status(404).json({
        success: false,
        message: "Request not found",
      });
    }

    return res.json({
      success: true,
      request: reqDoc,
      message: "Request status updated successfully"
    });

  } catch (err) {
    console.error("updateRequestStatus Error:", err);
    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

// Delete request by ID
export const deleteRequest = async (req, res) => {
  try {
    const { id } = req.params;
    const { studentId } = req.body; // Get studentId from request body for authorization

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid request ID"
      });
    }

    // First find the request to check ownership
    const request = await StudentRequest.findById(id);
    
    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Request not found"
      });
    }

    // Check if the requesting student owns this request
    if (studentId && request.studentId !== studentId) {
      return res.status(403).json({
        success: false,
        message: "You can only delete your own requests"
      });
    }

    const result = await StudentRequest.findByIdAndDelete(id);

    res.json({
      success: true,
      message: "Request deleted successfully"
    });

  } catch (error) {
    console.error("deleteRequest Error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while deleting request"
    });
  }
};