import React from "react";
import "./QuizResult.css";
import { Bar, Pie } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Tooltip,
  Legend
} from "chart.js";

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend);

const QuizResult = ({ result, onRestart }) => {
  if (!result) return null;

  const subjectLabels = result.subjectStats?.map((s) => s.subject);
  const subjectScores = result.subjectStats?.map((s) => s.percentage);

  const subjectChartData = {
    labels: subjectLabels,
    datasets: [
      {
        label: "Subject Score (%)",
        data: subjectScores,
        backgroundColor: "rgba(54, 162, 235, 0.6)"
      }
    ]
  };

  const pieData = {
    labels: ["Correct", "Wrong"],
    datasets: [
      {
        data: [result.correctCount, result.wrongCount],
        backgroundColor: ["#4CAF50", "#FF5252"]
      }
    ]
  };

  return (
    <div className="quiz-result-container">
      <h2 className="quiz-result-title">Your Quiz Result</h2>

      {/* MAIN SCORE BOX */}
      <div className="quiz-score-box">
        <h3>Total Questions: {result.totalQuestions}</h3>
        <h3 className="quiz-correct">Correct: {result.correctCount}</h3>
        <h3 className="quiz-wrong">Wrong: {result.wrongCount}</h3>
        <h3 className="quiz-percentage">
          Percentage: <strong>{result.percentage}%</strong>
        </h3>
      </div>

      {/* SUBJECT-WISE RESULT */}
      <div className="quiz-subject-section">
        <h3>Subject-wise Performance</h3>

        {result.subjectStats?.map((sub, i) => (
          <div key={i} className="quiz-subject-card">
            <strong>{sub.subject}</strong> — {sub.correct}/{sub.total} ({sub.percentage}%)
          </div>
        ))}
      </div>

      {/* SUBJECT PERFORMANCE CHART */}
      <div className="quiz-chart-section">
        <h3>Subject Performance Chart</h3>
        <Bar data={subjectChartData} />
      </div>

      {/* PIE CHART */}
      <div className="quiz-pie-chart">
        <h3>Correct vs Wrong</h3>
        <Pie data={pieData} />
      </div>

      {/* DIFFICULTY RESULT */}
      <div className="quiz-difficulty-section">
        <h3>Difficulty Level Performance</h3>

        {result.difficultyStats?.map((d, i) => (
          <div key={i} className="quiz-difficulty-card">
            <strong>{d.difficulty}</strong> — {d.correct}/{d.total} ({d.percentage}%)
          </div>
        ))}
      </div>

      {/* RESTART BUTTON */}
      <button onClick={onRestart} className="quiz-restart-btn">
        Take Another Quiz
      </button>
    </div>
  );
};

export default QuizResult;