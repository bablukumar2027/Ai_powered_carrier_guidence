import axios from "axios";

const API = axios.create({
  baseURL: process.env.REACT_APP_API_URL || "http://localhost:8000",
});


// ===============================
// GENERATE QUIZ (AI + MONGO)
// ===============================
export const generateQuizApi = async (data) => {
  const res = await API.post("/api/quiz/generate", data);
  return res.data;
};


// ===============================
// SUBMIT QUIZ (CHECK RESULT)
// ===============================
export const submitQuizApi = async (data) => {
  const res = await API.post("/api/quiz/submit", data);
  return res.data;
};