import React, { useState } from "react";
import QuestionCard from "./QuestionCard";

const QuizPage = ({ quiz, onQuizSubmit }) => {
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(false);

  const questions = quiz.questions;

  // SAFE ID extractor (fixes undefined questionId issue)
  const getQuestionId = (q, index) => {
    return q.questionId || q._id || q.id || `q_${index}`;
  };

  const handleAnswerSelect = (questionId, option) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: option,
    }));
  };

  const handleSubmitQuiz = () => {
    if (Object.keys(answers).length !== questions.length) {
      alert("Please answer all questions before submitting.");
      return;
    }

    setLoading(true);
    onQuizSubmit(answers);
    setLoading(false);
  };

  return (
    <div style={{ padding: "20px" }}>
      <h2>Answer All Questions</h2>

      {/* SHOW ALL QUESTIONS AT ONCE */}
      {questions.map((q, index) => {
        const qid = getQuestionId(q, index);

        return (
          <div key={qid} style={{ marginTop: "20px" }}>
            <h3>
              {index + 1}. {q.question}
            </h3>

            <QuestionCard
              question={q}
              questionId={qid}
              selectedOption={answers[qid]}
              onSelect={handleAnswerSelect}
            />
          </div>
        );
      })}

      {/* SUBMIT BUTTON */}
      <button
        onClick={handleSubmitQuiz}
        style={{
          marginTop: "30px",
          padding: "10px 20px",
          background: "green",
          color: "white",
          borderRadius: "8px",
          fontSize: "16px",
        }}
        disabled={loading}
      >
        {loading ? "Submitting..." : "Submit Quiz"}
      </button>
    </div>
  );
};

export default QuizPage;