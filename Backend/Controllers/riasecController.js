// backend/controllers/riasecController.js

import openai from "../utils/openaiClient.js";
import {
  riasecQuestionSystemPrompt,
  buildRiasecQuestionUserPrompt,
  riasecEvaluateSystemPrompt,
  buildRiasecEvaluateUserPrompt,
} from "../services/riasecPrompts.js";

// 1️⃣ Generate RIASEC YES/NO questions
export const generateRiasecQuestions = async (req, res) => {
  try {
    const { numQuestions } = req.body;

    const n = Number(numQuestions) || 15;
    // Allow only 15, 20, 25
    const safeN = [15, 20, 25].includes(n) ? n : 15;

    const completion = await openai.chat.completions.create({
      model: "gpt-4.1-mini",
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: riasecQuestionSystemPrompt },
        { role: "user", content: buildRiasecQuestionUserPrompt(safeN) },
      ],
      temperature: 0.5,
    });

    let parsed;
    try {
      parsed = JSON.parse(completion.choices[0]?.message?.content || "{}");
    } catch (e) {
      console.error("RIASEC Question JSON parse error:", e);
      return res.status(500).json({
        success: false,
        message: "Failed to parse AI question response.",
      });
    }

    if (!parsed.questions || !Array.isArray(parsed.questions)) {
      return res.status(500).json({
        success: false,
        message: "AI did not return questions in the correct format.",
      });
    }

    // Optional: sanitize / ensure minimal fields
    const questions = parsed.questions.map((q, index) => ({
      id: q.id || `q_${Date.now()}_${index}`,
      type: q.type,       // "R", "I", "A", "S", "E", "C"
      text: q.text,
    }));

    return res.json({
      success: true,
      questions,
    });
  } catch (err) {
    console.error("RIASEC Question Generation Error:", err);
    return res.status(500).json({
      success: false,
      message: "Error generating RIASEC questions.",
    });
  }
};

// 2️⃣ Evaluate answers → personality + careers (NO scores in output)
export const evaluateRiasecAnswers = async (req, res) => {
  try {
    const { answers } = req.body;

    if (!answers || !Array.isArray(answers) || answers.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Answers array is required.",
      });
    }

    const userPrompt = buildRiasecEvaluateUserPrompt({ answers });

    const completion = await openai.chat.completions.create({
      model: "gpt-4.1-mini",
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: riasecEvaluateSystemPrompt },
        { role: "user", content: userPrompt },
      ],
      temperature: 0.4,
    });

    let result;
    try {
      result = JSON.parse(completion.choices[0]?.message?.content || "{}");
    } catch (e) {
      console.error("RIASEC Evaluation JSON parse error:", e);
      return res.status(500).json({
        success: false,
        message: "Failed to parse AI evaluation response.",
      });
    }

    return res.json({
      success: true,
      result,  // ⭐ FIXED: frontend expects this!
    });

  } catch (err) {
    console.error("RIASEC Evaluation Error:", err);
    return res.status(500).json({
      success: false,
      message: "Failed to evaluate RIASEC answers.",
    });
  }
};