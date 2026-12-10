import express from "express";
import openai from "../utils/openaiClient.js";

const router = express.Router();

/**
 * POST /api/ai-quiz/college-suggestions
 * Body: { location, stream, language }
 */
router.post("/college-suggestions", async (req, res) => {
  try {
    const { location, stream, language = "hinglish" } = req.body;

    if (!location || !stream) {
      return res.status(400).json({
        success: false,
        message: "Location and stream are required."
      });
    }

    // ⭐ Language rules
    const languageGuide = {
      english: "Write results in English, clean and simple.",
      hinglish: "Write results in simple Hinglish, easy for students.",
      urdu: "Write the results in very simple Urdu (school-friendly).",
      kashmiri: "Write the results in simple Kashmiri language."
    };

    // ⭐ SYSTEM PROMPT
    const systemPrompt = `
You are an expert Indian education advisor.
Your job is to recommend ONLY Government colleges near a student's location.

RULES:
- List ONLY genuine Government colleges.
- Prefer colleges within 15–40 km radius.
- Use accurate city/state knowledge.
- NO private colleges allowed.
- Respond ONLY in valid JSON.

JSON Format:
{
  "location": "",
  "stream": "",
  "government_colleges": [
    {
      "name": "",
      "type": "Government",
      "distance_info": "",
      "known_for": "",
      "why_good_for_student": ""
    }
  ]
}

Language Output Rule:
${languageGuide[language]}
`.trim();

    // ⭐ USER PROMPT
    const userPrompt = `
Student Location: ${location}
Selected Stream: ${stream}

Generate a list of REAL Government colleges close to this location.
Include colleges suitable for this stream only.
Keep descriptions short and helpful for school students.
`.trim();

    // ⭐ CALL OPENAI
    const completion = await openai.chat.completions.create({
      model: "gpt-4.1-mini",
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt }
      ],
      temperature: 0.35
    });

    const data = JSON.parse(completion.choices[0].message.content);

    return res.json({
      success: true,
      colleges: data.government_colleges
    });

  } catch (err) {
    console.error("College suggestion AI error:", err);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch government college suggestions."
    });
  }
});

export default router;