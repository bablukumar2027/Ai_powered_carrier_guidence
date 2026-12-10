import React from "react";

const QuestionCard = ({ question, selectedOption, onSelect }) => {
  if (!question) return null;

  const { questionId, questionText, options } = question;

  return (
    <div
      style={{
        padding: "20px",
        border: "1px solid #ddd",
        borderRadius: "12px",
        marginTop: "20px",
        background: "#f9f9f9",
      }}
    >
      {/* QUESTION */}
      <h3 style={{ marginBottom: "16px" }}>{questionText}</h3>

      {/* OPTIONS */}
      <div>
        {["A", "B", "C", "D"].map((opt) => (
          <div
            key={opt}
            onClick={() => onSelect(questionId, opt)}
            style={{
              padding: "10px",
              marginBottom: "10px",
              borderRadius: "8px",
              border: "1px solid #ccc",
              cursor: "pointer",
              background: selectedOption === opt ? "#4CAF50" : "white",
              color: selectedOption === opt ? "white" : "black",
            }}
          >
            <strong>{opt}:</strong> {options[opt]}
          </div>
        ))}
      </div>
    </div>
  );
};

export default QuestionCard;