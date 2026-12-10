import express from "express";
import { protect } from "../middleware/GovNgoAuth.js";
import {
  createSlot,
  getAvailableSlots,
  bookSlot,
  getMySlots,
  getHistory,
} from "../Controllers/counsellingController.js";

const router = express.Router();

// NGO Creates Slot
router.post("/create-slot", protect, createSlot);

// Student Fetches Slots
router.get("/available", getAvailableSlots);

// Student Books Slot
router.post("/book/:id", protect, bookSlot);

// Student My Slots
router.get("/my", protect, getMySlots);

// Student Booking History
router.get("/history", protect, getHistory);

export default router;
