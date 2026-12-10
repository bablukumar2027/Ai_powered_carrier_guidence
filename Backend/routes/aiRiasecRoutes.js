// backend/routes/aiRiasecRoutes.js

import express from "express";
import {
  generateRiasecQuestions,
  evaluateRiasecAnswers,
} from "../Controllers/riasecController.js";

const router = express.Router();

// POST /api/ai-riasec/generate
router.post("/generate", generateRiasecQuestions);

// POST /api/ai-riasec/evaluate
router.post("/evaluate", evaluateRiasecAnswers);

export default router;