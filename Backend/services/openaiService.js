import OpenAI from "openai";
import dotenv from "dotenv";
dotenv.config();

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// MAIN FUNCTION FOR GENERATING QUIZ QUESTIONS
export const generateQuizQuestions = async ({
  className,
  subjects,
  difficulty,
  count,
}) => {
  const prompt = `
You are an expert academic quiz generator.

Generate a multiple-subject quiz based on the following input:

CLASS: ${className}
SUBJECTS: ${JSON.stringify(subjects)}
DIFFICULTY: ${difficulty}
NUMBER_OF_QUESTIONS: ${count}

Rules:
1. Create high-quality MCQ questions suitable for the class level.
2. Distribute questions evenly across all selected subjects.
3. For each question include:
   - questionId: unique string like "q1", "q2"
   - class
   - subject
   - difficulty (easy, medium, hard)
   - questionText
   - options: { A, B, C, D }
   - correctOption
   - explanation
4. Output STRICT JSON only. No extra text, no markdown.

FORMAT:

{
  "class": "${className}",
  "subjects": ${JSON.stringify(subjects)},
  "difficulty": "${difficulty}",
  "totalQuestions": ${count},
  "questions": [
    {
      "questionId": "q1",
      "class": "${className}",
      "subject": "",
      "difficulty": "${difficulty}",
      "questionText": "",
      "options": {
        "A": "",
        "B": "",
        "C": "",
        "D": ""
      },
      "correctOption": "",
      "explanation": ""
    }
  ]
}
`;

  try {
    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      response_format: { type: "json_object" },
      messages: [
        {
          role: "user",
          content: prompt,
        },
      ],
      temperature: 0.4,
      max_tokens: 3000,
    });

    const jsonData = JSON.parse(completion.choices[0].message.content);
    return jsonData;
  } catch (error) {
    console.error("OpenAI Error:", error);
    throw new Error("Failed to generate quiz questions.");
  }
};