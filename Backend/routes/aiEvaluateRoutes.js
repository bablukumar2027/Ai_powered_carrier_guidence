import express from "express";
import openai from "../utils/openaiClient.js";

const router = express.Router();

/**
 * POST /api/ai-quiz/evaluate
 * Body: { classLevel, subjects, questions[], language }
 */
router.post("/evaluate", async (req, res) => {
  try {
    const { classLevel, subjects, questions, language = "hinglish" } = req.body;

    if (!questions || questions.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Questions and answers are required."
      });
    }

    // 1️⃣ Calculate raw score
    let total = questions.length;
    let correct = 0;

    // Subject-wise stats
    let subjectMap = {};

    for (const q of questions) {
      const isCorrect = q.correctOptionIndex === q.selectedOptionIndex;

      if (isCorrect) correct++;

      if (!subjectMap[q.subject]) {
        subjectMap[q.subject] = { total: 0, correct: 0 };
      }

      subjectMap[q.subject].total++;

      if (isCorrect) subjectMap[q.subject].correct++;
    }

    // Raw score summary
    const scoreSummary = {
      classLevel,
      totalQuestions: total,
      correctAnswers: correct,
      percentage: Math.round((correct / total) * 100),
      subjectPerformance: subjectMap
    };

    // ⭐ Language rules for AI output
    const languageGuide = {
      english: "Write your analysis fully in English.",
     
     
      kashmiri: "Write your analysis in simple Kashmiri, easy for students."
    };

    // 2️⃣ AI prompt for deep evaluation
    const systemPrompt = `
You are an expert educational data analyst, child psychologist, and Indian school mentor.

Your job is to evaluate a student's MCQ performance and produce feedback in JSON only.

The output MUST respect this format:

{
  "overall_level": "Beginner | Average | Good | Excellent",
  "strength_subjects": [],
  "weak_subjects": [],
  "analysis": "short paragraph in selected language",
  "interest_signals": ["analytical", "logical", "creative", "memory-based"]
}

IMPORTANT:
${languageGuide[language]}
    `.trim();

    const userPrompt = `
Evaluate this student's performance:

${JSON.stringify(scoreSummary, null, 2)}

Based on:
- Correct vs incorrect attempts
- Subject accuracy
- Question difficulty
- Thinking pattern

Give:
- Strength subjects
- Weak subjects
- Interest signals
- Short analysis in the selected language (${language})
    `.trim();

    const completion = await openai.chat.completions.create({
      model: "gpt-4.1-mini",
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt }
      ],
      temperature: 0.3
    });

    const aiEval = JSON.parse(completion.choices[0].message.content);

    return res.json({
      success: true,
      score: scoreSummary,
      aiEvaluation: aiEval
    });
  } catch (err) {
    console.error("AI evaluation error:", err);
    res.status(500).json({
      success: false,
      message: "Failed to evaluate answers."
    });
  }
});

export default router;