import express from "express";
import openai from "../utils/openaiClient.js";

const router = express.Router();

/**
 * POST /api/ai-quiz/career-roadmap
 */
router.post("/career-roadmap", async (req, res) => {
  try {
    const {
      classLevel,
      dream,
      location,
      score,
      aiEvaluation,
      streamAnalysis,
      language = "hinglish",
    } = req.body;

    if (!classLevel || !dream || !score || !aiEvaluation || !streamAnalysis) {
      return res.status(400).json({
        success: false,
        message:
          "classLevel, dream, score, aiEvaluation & streamAnalysis required.",
      });
    }

    // ⭐ LANGUAGE GUIDE (STRONGEST VERSION)
    const languageGuide = {
      english: "Write everything in clear English.",
      hinglish:
        "Write in simple Hinglish (easy Hindi + English mix) suitable for school students.",
      urdu:
        "Write in very simple, school-friendly Urdu. Avoid poetic/difficult words.",
      kashmiri:
        "Write in easy, simple Kashmiri that school students can understand.",
    };

    // ⭐ SYSTEM PROMPT — strongest JSON rules
    const systemPrompt = `
You are India's top school career counsellor.
Your job is to create a simple, motivating and realistic roadmap for students.

You MUST respond ONLY in STRICT JSON. DO NOT add any text outside JSON.

JSON FORMAT (THIS MUST BE FOLLOWED):

{
  "headline": "",
  "summary": "",
  "recommended_stream": "",
  "why_this_stream": "",
  "short_term_6_months": {
    "focus": "",
    "action_steps": [],
    "habits": []
  },
  "one_year_plan": {
    "focus": "",
    "action_steps": [],
    "projects_or_exams": []
  },
  "three_year_plan": {
    "focus": "",
    "action_steps": [],
    "milestones": []
  },
  "skills_to_learn": [],
  "free_resources": [
    {
      "topic": "",
      "suggested_platforms": [],
      "note": ""
    }
  ],
  "certifications": [
    {
      "name": "",
      "level": "beginner | intermediate | advanced",
      "when_to_do": ""
    }
  ],
  "daily_routine": {
    "study_hours": "",
    "activities": [],
    "avoid_these": []
  },
  "motivation_message": ""
}

LANGUAGE RULE:
${languageGuide[language]}

ADDITIONAL RULES:
- Keep steps realistic, not too heavy.
- Tailor everything to the student’s class level.
- Class 8–10 → basics, exploration, confidence building.
- Class 11–12 → entrance exams, boards, deeper skills.
- Stream must match student strengths & interest signals.
- Mention ONLY free/commonly known platforms (No links).
- Tone must be kind, motivating and supportive.
`.trim();

    // ⭐ USER PROMPT
    const userPrompt = `
Create a complete personalized career roadmap.

Student Profile:
- Class: ${classLevel}
- Dream Career: ${dream}
- Location: ${location || "India"}

Score Summary:
${JSON.stringify(score, null, 2)}

Test Evaluation:
${JSON.stringify(aiEvaluation, null, 2)}

Stream Recommendation:
${JSON.stringify(streamAnalysis, null, 2)}

ROADMAP MUST INCLUDE:
- A motivating headline
- Summary of what student should focus on
- Best stream + why it suits them
- 6-month plan → short goals
- 1-year plan → skills + small projects
- 3-year plan → foundation, academics, competitions, portfolio
- Skills to learn (beginner → intermediate)
- Free learning resources
- Certifications (with correct timing)
- Daily routine (school-friendly)
- Motivation message

Write everything in this language: ${language}
`.trim();

    // ⭐ CALL OPENAI
    const completion = await openai.chat.completions.create({
      model: "gpt-4.1-mini",
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      temperature: 0.45,
    });

    const roadmap = JSON.parse(completion.choices[0].message.content);

    return res.json({
      success: true,
      roadmap,
    });
  } catch (err) {
    console.error("Career roadmap generation error:", err);
    return res.status(500).json({
      success: false,
      message: "Failed to generate career roadmap.",
    });
  }
});

export default router;