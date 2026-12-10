import express from "express";
import Exam from "../Models/Exam.js";

const router = express.Router();

// ADD Exam
router.post("/", async (req, res) => {
  try {
    const exam = await Exam.create(req.body);
    res.status(201).json({ success: true, data: exam });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

// GET All Active Exams
router.get("/", async (req, res) => {
  try {
    const exams = await Exam.find({ isActive: true }).sort({ lastRegistrationDate: 1 });
    res.json({ success: true, count: exams.length, data: exams });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET Single Exam by ID
router.get("/:id", async (req, res) => {
  try {
    const exam = await Exam.findOne({ id: req.params.id });

    if (!exam) {
      return res.status(404).json({ success: false, message: "Exam not found" });
    }

    res.json({ success: true, data: exam });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// UPDATE Exam
router.put("/:id", async (req, res) => {
  try {
    const updatedExam = await Exam.findOneAndUpdate(
      { id: req.params.id },
      req.body,
      { new: true, runValidators: true }
    );

    if (!updatedExam) {
      return res.status(404).json({ success: false, message: "Exam Not Found" });
    }

    res.json({ success: true, data: updatedExam });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

// DELETE Exam
router.delete("/:id", async (req, res) => {
  try {
    const deletedExam = await Exam.findOneAndDelete({ id: req.params.id });

    if (!deletedExam) {
      return res.status(404).json({ success: false, message: "Exam Not Found" });
    }

    res.json({ success: true, message: "Exam Deleted Successfully" });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

export default router;