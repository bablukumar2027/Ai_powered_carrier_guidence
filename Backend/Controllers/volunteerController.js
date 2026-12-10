import Volunteer from "../Models/Volunteer.js";
import mongoose from "mongoose";

// CREATE volunteer request (Student form submits)
export const createVolunteer = async (req, res) => {
  try {
    const requiredFields = ['name', 'email', 'studentId'];
    const missingFields = requiredFields.filter(field => !req.body[field]);
    
    if (missingFields.length > 0) {
      return res.status(400).json({ 
        success: false, 
        message: `Missing required fields: ${missingFields.join(', ')}` 
      });
    }

    const volunteer = new Volunteer(req.body);
    await volunteer.save();
    res.status(201).json({ 
      success: true, 
      message: "Volunteer application submitted successfully!",
      volunteer 
    });
  } catch (error) {
    console.error("createVolunteer error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET all volunteers with optional filtering
export const getAllVolunteers = async (req, res) => {
  try {
    const { status, ngoCategory } = req.query;
    let filter = {};
    
    // If NGO is logged in, only show volunteers for their category
    if (req.account && req.account.ngoType) {
      filter.ngoCategory = req.account.ngoType;
    } else if (ngoCategory) {
      filter.ngoCategory = ngoCategory;
    }
    
    if (status) filter.status = status;

    const volunteers = await Volunteer.find(filter).sort({ createdAt: -1 });
    res.json({
      success: true,
      volunteers,
      count: volunteers.length
    });
  } catch (error) {
    console.error("getAllVolunteers error:", error);
    res.status(500).json({ 
      success: false, 
      message: "Server error while fetching volunteers" 
    });
  }
};

// GET volunteers by NGO category
export const getVolunteersByCategory = async (req, res) => {
  try {
    const { ngoCategory } = req.params;

    if (!ngoCategory) {
      return res.status(400).json({ 
        success: false,
        message: "NGO category is required" 
      });
    }

    // If NGO is logged in, ensure they can only access their own category
    if (req.account && req.account.ngoType && req.account.ngoType !== ngoCategory) {
      return res.status(403).json({ 
        success: false,
        message: "Access denied. You can only view volunteers for your NGO category." 
      });
    }

    const volunteers = await Volunteer.find({ ngoCategory }).sort({ createdAt: -1 });
    res.json({
      success: true,
      volunteers,
      count: volunteers.length
    });
  } catch (error) {
    console.error("getVolunteersByCategory error:", error);
    res.status(500).json({ 
      success: false,
      message: "Server error while fetching volunteers by category" 
    });
  }
};

// Delete volunteer request
export const deleteVolunteer = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid volunteer ID"
      });
    }

    // Find the volunteer first to check NGO category match
    const volunteer = await Volunteer.findById(id);
    if (!volunteer) {
      return res.status(404).json({
        success: false,
        message: "Volunteer not found"
      });
    }

    // Check if NGO is authorized to delete this volunteer (category match)
    if (req.account && req.account.ngoType) {
      if (volunteer.ngoCategory !== req.account.ngoType) {
        return res.status(403).json({ 
          success: false,
          message: "Access denied. You can only delete volunteers for your NGO category." 
        });
      }
    }

    const result = await Volunteer.findByIdAndDelete(id);

    res.json({
      success: true,
      message: "Volunteer request deleted successfully"
    });

  } catch (error) {
    console.error("deleteVolunteer Error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while deleting volunteer request"
    });
  }
};

// GET volunteers for specific student
export const getStudentVolunteers = async (req, res) => {
  try {
    const { studentId } = req.params;

    if (!studentId) {
      return res.status(400).json({ 
        success: false,
        message: "Student ID is required"
      });
    }

    const volunteers = await Volunteer.find({ studentId }).sort({ createdAt: -1 });
    
    return res.json({ 
      success: true, 
      volunteers,
      count: volunteers.length
    });
  } catch (err) {
    console.error("getStudentVolunteers err:", err);
    return res
      .status(500)
      .json({ success: false, message: "Server error" });
  }
};

// UPDATE volunteer status
export const updateVolunteerStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    // Validate status
    const validStatuses = ["Pending", "Approved", "Rejected"];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ 
        success: false,
        message: "Invalid status. Must be: Pending, Approved, or Rejected" 
      });
    }

    // Validate ObjectId
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ 
        success: false,
        message: "Invalid volunteer ID" 
      });
    }

    // Find the volunteer first to check NGO category match
    const volunteer = await Volunteer.findById(id);
    if (!volunteer) {
      return res.status(404).json({ 
        success: false,
        message: "Volunteer not found" 
      });
    }

    // Check if NGO is authorized to update this volunteer (category match)
    if (req.account && req.account.ngoType) {
      if (volunteer.ngoCategory !== req.account.ngoType) {
        return res.status(403).json({ 
          success: false,
          message: "Access denied. You can only update volunteers for your NGO category." 
        });
      }
    }

    const updated = await Volunteer.findByIdAndUpdate(
      id,
      { status },
      { new: true }
    );

    res.json({
      success: true,
      message: `Volunteer ${status} successfully!`,
      volunteer: updated
    });
  } catch (error) {
    console.error("updateVolunteerStatus Error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while updating volunteer status"
    });
  }
};