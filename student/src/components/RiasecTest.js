import { useState } from "react";
import { evaluateRiasecAnswers } from "../api/riasecApi";
import "./RiasecTest.css";

function RiasecTest({ questions, onFinish }) {
  const [answers, setAnswers] = useState({});

  const answerQuestion = (id, type, text, answer) => {
    setAnswers((prev) => ({
      ...prev,
      [id]: { id, type, text, answer },
    }));
  };

  const submitTest = async () => {
    const formatted = Object.values(answers);

    try {
      const evaluation = await evaluateRiasecAnswers(formatted);
      onFinish(evaluation); // ⭐ Parent ko bhejo
    } catch (err) {
      console.error(err);
      alert("Failed to evaluate");
    }
  };

  return (
    <div className="riasec-test">
      <h2>Answer the questions (Yes / No)</h2>

      {questions.map((q) => (
        <div key={q.id} className="riasec-question-card">
          <p>{q.text}</p>

          <button onClick={() => answerQuestion(q.id, q.type, q.text, "Yes")}>Yes</button>
          <button onClick={() => answerQuestion(q.id, q.type, q.text, "No")}>No</button>
        </div>
      ))}

      <button onClick={submitTest} className="submit-btn">
        Submit Test
      </button>
    </div>
  );
}

export default RiasecTest;