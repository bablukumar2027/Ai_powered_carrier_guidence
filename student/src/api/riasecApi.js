const BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:8000";

// 1️⃣ Generate RIASEC Questions
export async function generateRiasecQuestions(numQuestions) {
  const res = await fetch(`${BASE_URL}/api/ai-riasec/generate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ numQuestions }),
  });

  const data = await res.json();
  if (!data.success) throw new Error(data.message);

  return data.questions;
}

// 2️⃣ Evaluate Answers
export async function evaluateRiasecAnswers(answers) {
  const res = await fetch(`${BASE_URL}/api/ai-riasec/evaluate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ answers }),
  });

  const data = await res.json();

  if (!data.success) throw new Error(data.message);

  // ⭐ FIX: backend returns { result: {...} }
  return data.result;
}