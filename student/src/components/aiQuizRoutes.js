import { useState } from "react";
import {
  generateAiQuestions,
  evaluateAiAnswers,
  getInterestAndStream,
  getCareerRoadmap,
} from "../api/aiQuizApi";

import QuizAttempt from "./aiEvaluateRoutes";
import FinalResultPage from "./FinalResultPage"; // <-- IMPORTANT
import "./aiQuizRoutes.css";

function StartQuiz() {
  const [step, setStep] = useState("form");
  const [questions, setQuestions] = useState([]);

  // RESULT DATA
  const [finalData, setFinalData] = useState(null);

  // FORM STATES
  const [classLevel, setClassLevel] = useState("");
  const [subjects, setSubjects] = useState([]);
  const [dream, setDream] = useState("");
  const [difficulty, setDifficulty] = useState("easy");
  const [numQuestions, setNumQuestions] = useState(10);
  const [language, setLanguage] = useState("English");

  const subjectList = ["Maths", "Science", "Computer", "English", "Economics"];

  // Handle subject selection
  const handleSubjectChange = (sub) => {
    setSubjects((prev) =>
      prev.includes(sub)
        ? prev.filter((item) => item !== sub)
        : [...prev, sub]
    );
  };

  // START QUIZ
  const startQuiz = async () => {
    if (!classLevel || subjects.length === 0 || !dream) {
      alert("Please fill all fields!");
      return;
    }

    const payload = {
      classLevel,
      subjects,
      dream,
      difficulty,
      numQuestions,
      language,
    };

    const qs = await generateAiQuestions(payload);
    setQuestions(qs);
    setStep("quiz");
  };

  // AFTER QUIZ SUBMISSION — FULL AI PIPELINE RUNS
  const handleResult = async (result) => {
    console.log("Score:", result.score);
    console.log("AI Eval:", result.aiEvaluation);

    // 1️⃣ INTEREST + STREAM
    const streamAnalysis = await getInterestAndStream({
      classLevel,
      dream,
      score: result.score,
      aiEvaluation: result.aiEvaluation,
      language,
    });

    // 2️⃣ ROADMAP
    const roadmap = await getCareerRoadmap({
      classLevel,
      dream,
      location: "jammu Kashmir", // later dynamic
      score: result.score,
      aiEvaluation: result.aiEvaluation,
      streamAnalysis,
      language,
    });

    // 3️⃣ SAVE ALL RESULTS
    setFinalData({
      score: result.score,
      aiEvaluation: result.aiEvaluation,
      streamAnalysis,
      roadmap,
      studentLocation: "jammu Kashmir", // later dynamic
    });

    // 4️⃣ SHOW FINAL RESULT PAGE
    setStep("final");
  };

  return (
    <div className="ai-start-container" style={{ padding: "20px" }}>
      
      {/* STEP 1: FORM */}
      {step === "form" && (
        <>
          <h2>Start AI Career Quiz</h2>

          {/* CLASS */}
          <div className="form-group">
            <label>Select Class:</label>
            <select
              value={classLevel}
              onChange={(e) => setClassLevel(e.target.value)}
            >
              <option value="">Choose Class</option>
              <option value="8">Class 8</option>
              <option value="9">Class 9</option>
              <option value="10">Class 10</option>
              <option value="11">Class 11</option>
              <option value="12">Class 12</option>
            </select>
          </div>

          {/* SUBJECTS */}
          <div className="form-group">
            <label>Select Subjects:</label>
            <div className="subject-options">
              {subjectList.map((sub) => (
                <label key={sub} style={{ display: "block" }}>
                  <input
                    type="checkbox"
                    checked={subjects.includes(sub)}
                    onChange={() => handleSubjectChange(sub)}
                  />
                  {sub}
                </label>
              ))}
            </div>
          </div>

          {/* DREAM */}
          <div className="form-group">
            <label>Your Dream Career:</label>
            <input
              type="text"
              placeholder="e.g. Software Engineer or doctor"
              value={dream}
              onChange={(e) => setDream(e.target.value)}
            />
          </div>

          {/* DIFFICULTY */}
          <div className="form-group">
            <label>Difficulty:</label>
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
            >
              <option value="easy">Easy</option>
              <option value="mixed">Medium</option>
              <option value="hard">Hard</option>
            </select>
          </div>

          {/* QUESTION COUNT */}
          <div className="form-group">
            <label>Number of Questions:</label>
            <select
              value={numQuestions}
              onChange={(e) => setNumQuestions(Number(e.target.value))}
            >
              <option value={10}>10 Questions</option>
              <option value={20}>20 Questions</option>
              <option value={30}>30 Questions</option>
            </select>
          </div>

          {/* LANGUAGE */}
          <div className="form-group">
            <label>Select Language:</label>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
            >
              <option value="english">English</option>
             
              <option value="kashmiri">Kashmiri</option>
          
            </select>
          </div>

          <button onClick={startQuiz} className="start-btn">
            Start Quiz
          </button>
        </>
      )}

      {/* STEP 2: QUIZ ATTEMPT */}
      {step === "quiz" && (
        <QuizAttempt
          questions={questions}
          classLevel={classLevel}
          subjects={subjects}
          onResult={handleResult}
        />
      )}

      {/* STEP 3: FINAL RESULT PAGE */}
      {step === "final" && finalData && (
        <FinalResultPage
          score={finalData.score}
          aiEvaluation={finalData.aiEvaluation}
          streamAnalysis={finalData.streamAnalysis}
          roadmap={finalData.roadmap}
          studentLocation={finalData.studentLocation}
          selectedLanguage={language}
        />
      )}
    </div>
  );
}

export default StartQuiz;