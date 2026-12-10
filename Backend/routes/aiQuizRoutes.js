import express from "express";
import openai from "../utils/openaiClient.js";

const router = express.Router();

/**
 * POST /api/ai-quiz/generate-questions
 * Body: { classLevel, subjects[], difficulty, numQuestions, language }
 */
router.post("/generate-questions", async (req, res) => {
  try {
    const {
      classLevel,
      subjects,
      difficulty = "easy",
      numQuestions = 10,
      language = "hinglish",
    } = req.body;

    if (!classLevel || !subjects || !Array.isArray(subjects) || subjects.length === 0) {
      return res.status(400).json({
        success: false,
        message: "classLevel and at least one subject are required.",
      });
    }

    // Safety: clamp question count
    const safeNumQuestions = Math.min(Math.max(Number(numQuestions), 5), 30);

    // ⭐ Language-specific instructions (VERY IMPORTANT)
    const languageGuide = {
      english: "Write questions fully in English.",
      hinglish: "Write in simple Hinglish (mix Hindi + English) that any school student can understand.",
      kashmiri: "Write in simple Kashmiri. Keep sentences short, easy, and school-friendly.",
      urdu: "Write in simple Urdu, clear words, school-friendly, avoid poetic style.",
    };

    const systemPrompt = `
You are an expert Indian school teacher and professional exam-paper setter.
You create high-quality MCQ questions for school students.

STRICT RULES:
- Respond ONLY in valid JSON.
- Do NOT add any explanations outside the JSON.
- Follow EXACT structure:

{
  "questions": [
    {
      "id": "unique string id",
      "subject": "one of the selected subjects",
      "difficulty": "easy|medium|hard",
      "question": "text in the requested language",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correctOptionIndex": 0,
      "explanation": "1–2 line explanation in the same language"
    }
  ]
}

Language Rules:
${languageGuide[language]}

Question Rules:
- Match the class level: Class ${classLevel}
- Balance questions among these subjects: ${subjects.join(", ")}
- Difficulty: ${difficulty}
- Use Indian context examples where possible.
- Options must be realistic, not silly or obviously wrong.
- Only ONE correct option.
`.trim();

    const userPrompt = `
Generate ${safeNumQuestions} MCQ questions.

Class: ${classLevel}
Subjects: ${subjects.join(", ")}
Difficulty Level: ${difficulty}
Language Required: ${language}

Extra rules:
- For maths/science: mix logic, real-life examples, simple numericals.
- For theory subjects: check conceptual understanding.
- Explanations must be in the SAME LANGUAGE.
- Keep questions short, accurate, and meaningful.
`.trim();

    // OPENAI CALL
    const completion = await openai.chat.completions.create({
      model: "gpt-4.1-mini",
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      temperature: 0.4,
    });

    let parsed;
    try {
      parsed = JSON.parse(completion.choices[0]?.message?.content || "{}");
    } catch (e) {
      console.error("JSON parse error:", e);
      return res.status(500).json({
        success: false,
        message: "AI returned invalid JSON.",
      });
    }

    if (!parsed.questions || !Array.isArray(parsed.questions)) {
      return res.status(500).json({
        success: false,
        message: "AI response format incorrect.",
      });
    }

    // CLEAN & ID ASSIGN
    const questions = parsed.questions.map((q, index) => ({
      id: q.id || `q_${Date.now()}_${index}`,
      subject: q.subject,
      difficulty: q.difficulty,
      question: q.question,
      options: q.options,
      correctOptionIndex: q.correctOptionIndex,
      explanation: q.explanation,
    }));

    return res.json({
      success: true,
      questions,
    });
  } catch (err) {
    console.error("Error generating AI questions:", err);
    return res.status(500).json({
      success: false,
      message: "Error generating AI questions.",
    });
  }
});

export default router;