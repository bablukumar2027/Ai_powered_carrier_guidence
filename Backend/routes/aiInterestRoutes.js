import express from "express";
import openai from "../utils/openaiClient.js";

const router = express.Router();

/**
 * POST /api/ai-quiz/interest-stream
 * Body: { classLevel, dream, score, aiEvaluation, language }
 */
router.post("/interest-stream", async (req, res) => {
  try {
    const { classLevel, dream, score, aiEvaluation, language = "hinglish" } = req.body;

    if (!score || !aiEvaluation) {
      return res.status(400).json({
        success: false,
        message: "Score and AI evaluation required."
      });
    }

    // ⭐ Language rules for output
    const languageGuide = {
      english: "Write the output purely in English.",
      hinglish: "Write in easy Hinglish (simple Hindi + English mix).",
      urdu: "Write in simple school-friendly Urdu. Avoid poetic words.",
      kashmiri: "Write in simple Kashmiri that is easy for school students."
    };

    // ⭐ Strong system prompt
    const systemPrompt = `
You are India's top career counsellor AI.
You guide class 8–12 students based on their test performance, dream career and learning pattern.

RESPOND ONLY IN VALID JSON with this EXACT structure:

{
  "primary_interests": [],
  "recommended_stream": "",
  "why_this_stream": "",
  "career_possibilities": [],
  "personality_type": ""
}

IMPORTANT:
- Follow the selected language style.
${languageGuide[language]}
- Keep sentences short, clear, and friendly for school students.
- Do NOT add any extra text outside JSON.
`.trim();

    // ⭐ User prompt (dynamic student context)
    const userPrompt = `
Student Profile:
- Class: ${classLevel}
- Dream Career: ${dream}

Performance Summary:
${JSON.stringify(score, null, 2)}

AI Evaluation Insights:
${JSON.stringify(aiEvaluation, null, 2)}

Based on:
- Subject strength & weakness
- Accuracy pattern
- Interest signals
- Dream alignment
- Thinking style (logical, creative, analytical)

Suggest:
- Primary interests
- Best-fit stream (Science PCM / Science PCB / Commerce / Arts / Vocational)
- Clear reason for stream
- Possible future careers
- Personality type

Reply strictly in selected language: ${language}
`.trim();

    // ⭐ Call OpenAI
    const completion = await openai.chat.completions.create({
      model: "gpt-4.1-mini",
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt }
      ],
      temperature: 0.35
    });

    const result = JSON.parse(completion.choices[0].message.content);

    return res.json({
      success: true,
      streamAnalysis: result
    });

  } catch (err) {
    console.error("Interest detection error:", err);
    return res.status(500).json({
      success: false,
      message: "Failed to detect interest and suggest stream."
    });
  }
});

export default router;