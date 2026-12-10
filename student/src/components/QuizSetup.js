import React, { useState } from "react";
import "./QuizSetup.css";
import { generateQuizApi, submitQuizApi } from "../api/quizApi";
import QuizPage from "./QuizPage";
import QuizResult from "./QuizResult";

const QuizSetup = () => {
  const [quiz, setQuiz] = useState(null);
  const [result, setResult] = useState(null);

  const [className, setClassName] = useState("");
  const [subjects, setSubjects] = useState([]);
  const [difficulty, setDifficulty] = useState("");
  const [count, setCount] = useState(10);
  const [loading, setLoading] = useState(false);

  const subjectList = ["Math", "Science", "Economics", "Computer", "English"];

  const toggleSubject = (sub) => {
    setSubjects((prev) =>
      prev.includes(sub) ? prev.filter((s) => s !== sub) : [...prev, sub]
    );
  };

  // START QUIZ
  const handleStart = async () => {
    if (!className || subjects.length === 0 || !difficulty) {
      alert("Please fill all fields");
      return;
    }

    setLoading(true);

    try {
      const data = { className, subjects, difficulty, count };
      const res = await generateQuizApi(data);

      setQuiz(res.quiz);
    } catch (error) {
      console.log(error);
      alert("Failed to generate quiz");
    }

    setLoading(false);
  };

  // SUBMIT QUIZ
  const handleQuizSubmit = async (answers) => {
    try {
      const res = await submitQuizApi({
        quizId: quiz._id,
        answers,
      });

      const summary = res.summary;
      if (!summary) {
        alert("Summary missing in backend!");
        return;
      }

      setResult(summary);
    } catch (error) {
      console.log(error);
      alert("Failed to submit quiz");
    }
  };

  // RESTART QUIZ
  const restartQuiz = () => {
    setQuiz(null);
    setResult(null);
  };

  // UI Flow
  if (result) return <QuizResult result={result} onRestart={restartQuiz} />;
  if (quiz) return <QuizPage quiz={quiz} onQuizSubmit={handleQuizSubmit} />;

  return (
    <div className="quiz-setup-container">
      <h2 className="quiz-setup-title">Setup Your Quiz</h2>

      {/* Class Selection */}
      <div className="quiz-setup-field">
        <label className="quiz-setup-label">Class:</label>
        <select
          className="quiz-select"
          value={className}
          onChange={(e) => setClassName(e.target.value)}
        >
          <option value="">Select Class</option>
          <option value="9">Class 9</option>
          <option value="10">Class 10</option>
          <option value="11">Class 11</option>
          <option value="Other">Other</option>
        </select>
      </div>

      {/* Subjects */}
      <div className="quiz-setup-field">
        <label className="quiz-setup-label">Subjects:</label>
        <div className="subject-list">
          {subjectList.map((sub) => (
            <button
              key={sub}
              onClick={() => toggleSubject(sub)}
              className={`subject-btn ${
                subjects.includes(sub) ? "active" : ""
              }`}
            >
              {sub}
            </button>
          ))}
        </div>
      </div>

      {/* Difficulty */}
      <div className="quiz-setup-field">
        <label className="quiz-setup-label">Difficulty:</label>
        <select
          className="quiz-select"
          value={difficulty}
          onChange={(e) => setDifficulty(e.target.value)}
        >
          <option value="">Select Difficulty</option>
          <option value="easy">Easy</option>
          <option value="medium">Medium</option>
          <option value="hard">Hard</option>
        </select>
      </div>

      {/* Question Count */}
      <div className="quiz-setup-field">
        <label className="quiz-setup-label">No. of Questions:</label>
        <select
          className="quiz-select"
          value={count}
          onChange={(e) => setCount(Number(e.target.value))}
        >
          <option value={10}>10</option>
          <option value={20}>20</option>
          <option value={25}>25</option>
        </select>
      </div>

      {/* Start Button */}
      <button
        className="quiz-start-btn"
        onClick={handleStart}
        disabled={loading}
      >
        {loading ? "Generating quiz..." : "Start Quiz"}
      </button>
    </div>
  );
};

export default QuizSetup;