import express from "express";
import mongoose from "mongoose"; 
import StudentRequest from "../Models/StudentRequest.js";
import { 
  createRequest, 
  getAllRequests, 
  getRequestsForNgoType,
  getStudentRequests,
  updateRequestStatus,
  deleteRequest
} from "../Controllers/requestsController.js";

const router = express.Router();

// ---------------------------
// CREATE student request
// ---------------------------
router.post("/", createRequest);

// ---------------------------
// GET all requests for a specific student
// ---------------------------
router.get("/student/:studentId", getStudentRequests);

// ---------------------------
// GET all requests (admin - all students)
// ---------------------------
router.get("/", getAllRequests);

// ---------------------------
// GET requests for NGO type
// ---------------------------
router.get("/for-ngo", getRequestsForNgoType);

// ---------------------------
// UPDATE request status by ID
// ---------------------------
router.put("/:id", updateRequestStatus);

// ---------------------------
// DELETE request by ID
// ---------------------------
router.delete("/:id", deleteRequest);

export default router;