import express from "express";
import { 
  createVolunteer, 
  getAllVolunteers, 
  getVolunteersByCategory,
  getStudentVolunteers,
  updateVolunteerStatus,
  deleteVolunteer
} from "../Controllers/volunteerController.js";
import { protectNgo } from "../middleware/GovNgoAuth.js";

const router = express.Router();

// Student -> Submit Form
router.post("/apply", createVolunteer);

// Get volunteer applications for specific student
router.get("/student/:studentId", getStudentVolunteers);

// NGO -> Get all volunteers (protected)
router.get("/", protectNgo, getAllVolunteers);

// NGO -> Get volunteers by category (protected)
router.get("/category/:ngoCategory", protectNgo, getVolunteersByCategory);

// NGO -> Accept volunteer (protected)
router.put("/accept/:id", protectNgo, (req, res) => {
  req.body.status = "Approved";
  updateVolunteerStatus(req, res);
});

// NGO -> Reject volunteer (protected)
router.put("/reject/:id", protectNgo, (req, res) => {
  req.body.status = "Rejected";
  updateVolunteerStatus(req, res);
});

// Update volunteer status (general endpoint - protected)
router.put("/:id", protectNgo, updateVolunteerStatus);

// Delete volunteer application (protected)
router.delete("/:id", protectNgo, deleteVolunteer);

export default router;