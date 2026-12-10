import { useState } from "react";
import { generateRiasecQuestions } from "../api/riasecApi";
import RiasecTest from "./RiasecTest";
import RiasecResult from "./RiasecResult";
import "./RiasecStart.css";

function RiasecStart() {
  const [step, setStep] = useState("start");
  const [numQuestions, setNumQuestions] = useState(15);
  const [questions, setQuestions] = useState([]);
  const [finalResult, setFinalResult] = useState(null);  // ⭐ RESULT STATE

  const startTest = async () => {
    try {
      const qs = await generateRiasecQuestions(numQuestions);
      setQuestions(qs);
      setStep("test");
    } catch (e) {
      alert("Failed to load questions");
      console.error(e);
    }
  };

  return (
    <div className="riasec-container">

      {/* ---------- START PAGE ---------- */}
      {step === "start" && (
        <div className="intro-card">
          <h1 className="intro-title">🧠 RIASEC Personality Test</h1>
          <p className="intro-subtitle">
            Discover your true personality type and find the best career path for you.
          </p>

          <div className="info-box">
            <h3>✨ What This Test Shows</h3>
            <ul>
              <li>• Your personality type (RIASEC Model)</li>
              <li>• Your strengths & weaknesses</li>
              <li>• Suitable career fields</li>
              <li>• Recommended study stream</li>
              <li>• Motivation message for you</li>
            </ul>
          </div>

          <div className="rules-box">
            <h3>📌 Test Rules</h3>
            <ul>
              <li>✔ Only YES or NO questions</li>
              <li>✔ No right or wrong answers</li>
              <li>✔ Be honest — results depend on your choices</li>
              <li>✔ Takes just 2–3 minutes</li>
            </ul>
          </div>

          <label className="select-label">Choose Number of Questions:</label>
          <select
            className="select-dropdown"
            value={numQuestions}
            onChange={(e) => setNumQuestions(Number(e.target.value))}
          >
            <option value={15}>15 Questions (Quick)</option>
            <option value={20}>20 Questions (Balanced)</option>
            <option value={25}>25 Questions (Detailed)</option>
          </select>

          <button className="start-btn" onClick={startTest}>
            Start My Personality Test 🚀
          </button>
        </div>
      )}

      {/* ---------- TEST PAGE ---------- */}
      {step === "test" && (
        <RiasecTest
          questions={questions}
          onFinish={(result) => {
            console.log("RIASEC Result:", result);
            setFinalResult(result);   // ⭐ SAVE RESULT
            setStep("result");
          }}
        />
      )}

      {/* ---------- RESULT PAGE ---------- */}
      {step === "result" && (
        <RiasecResult result={finalResult} />
      )}
    </div>
  );
}

export default RiasecStart;