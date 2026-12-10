import express from "express";
import { generateQuiz, submitQuiz } from "../Controllers/quizController.js";
// import { protect } from "../middleware/auth.js"; // If you want auth

const router = express.Router();

// ===============================
// GENERATE QUIZ (AI + SAVE)
// ===============================
// Route: POST /quiz/generate
router.post("/generate", generateQuiz);

// ===============================
// SUBMIT QUIZ (CHECK + RESULT)
// ===============================
// Route: POST /quiz/submit
router.post("/submit", submitQuiz);

export default router;