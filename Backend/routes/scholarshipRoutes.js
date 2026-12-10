import express from "express";
const router = express.Router();

import {
  addScholarship,
  getScholarships,
} from "../Controllers/ScholarshipController.js";

import Scholarship from "../Models/scholarship.js";

// ADD Scholarship
router.post("/add", addScholarship);

// GET all scholarships
router.get("/", getScholarships);

// UPDATE Scholarship
router.put("/:id", async (req, res) => {
  try {
    const updated = await Scholarship.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!updated) {
      return res.status(404).json({ error: "Scholarship not found" });
    }

    res.json({
      message: "Scholarship updated successfully",
      data: updated,
    });
  } catch (err) {
    console.error("Update Error:", err);
    res.status(500).json({ error: err.message });
  }
});

export default router;