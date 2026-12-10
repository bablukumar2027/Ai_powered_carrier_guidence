// src/api/aiQuizApi.js

import API_BASE_URL from './config.js';

// 1️⃣ Generate AI Questions
export async function generateAiQuestions(payload) {
  try {
    const res = await fetch(`${API_BASE_URL}/api/ai-quiz/generate-questions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    const data = await res.json();

    if (!data.success) {
      throw new Error(data.message || "Failed to generate AI questions");
    }

    return data.questions;
  } catch (error) {
    console.error("AI Question Generation Error:", error);
    throw error;
  }
}

// 2️⃣ Evaluate Student Answers
export async function evaluateAiAnswers(payload) {
  try {
    const res = await fetch(`${API_BASE_URL}/api/ai-quiz/evaluate`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    const data = await res.json();

    if (!data.success) {
      throw new Error(data.message || "Failed to evaluate answers");
    }

    return data;
  } catch (error) {
    console.error("AI Evaluation Error:", error);
    throw error;
  }
}

// 3️⃣ Interest + Stream Suggestion (Language Supported)
export async function getInterestAndStream(payload) {
  const res = await fetch(`${API_BASE_URL}/api/ai-quiz/interest-stream`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)  // language included
  });

  const data = await res.json();

  if (!data.success) throw new Error(data.message);

  return data.streamAnalysis;
}

// 4️⃣ Career Roadmap Generator (Language Supported)
export async function getCareerRoadmap(payload) {
  const res = await fetch(`${API_BASE_URL}/api/ai-quiz/career-roadmap`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),  // language included
  });

  const data = await res.json();
  if (!data.success) {
    throw new Error(data.message || "Failed to generate career roadmap");
  }
  return data.roadmap;
}
export async function getGovtColleges(payload) {
  const res = await fetch(`${API_BASE_URL}/api/ai-quiz/college-suggestions`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  const data = await res.json();

  if (!data.success) throw new Error("College lookup failed");

  return data.colleges;
}
