// frontend/src/components/CareerReport.jsx
import React from "react";
import { useLocation, useNavigate } from "react-router-dom";

export default function CareerReport() {
  const location = useLocation();
  const navigate = useNavigate();
  let report = location.state?.report;

  if (!report) {
    const saved = localStorage.getItem("latestCareerReport");
    if (saved) report = JSON.parse(saved);
  }

  if (!report) {
    return (
      <div className="p-6 bg-white rounded shadow">
        <h3 className="text-lg font-semibold">No Career Report found</h3>
        <p className="mt-2">Please take the career quiz first.</p>
        <button onClick={() => navigate("/career-setup")} className="mt-4 px-4 py-2 bg-blue-600 text-white rounded">Start Quiz</button>
      </div>
    );
  }

  return (
    <div className="p-6 bg-white rounded shadow">
      <h2 className="text-xl font-bold mb-3">🎯 Your Career Report</h2>

      <div>
        <strong>Interests:</strong>
        <div>{(report.interests || []).join(", ")}</div>
      </div>

      <div className="mt-3">
        <strong>Confidence:</strong>
        <div>{Math.round((report.confidenceScore || report.confidence || 0) * 100)}%</div>
      </div>

      <div className="mt-3">
        <strong>Reasoning:</strong>
        <p>{report.reasoning}</p>
      </div>

      <div className="mt-3">
        <strong>Suggested Stream:</strong>
        <p>{report.stream}</p>
      </div>

      {report.answers && Number(report.answers.class) <= 10 && (
        <div className="mt-3">
          <strong>After 10th Options:</strong>
          <ul className="list-disc ml-6">
            {(report.after10 || []).map((it, i) => <li key={i}>{it}</li>)}
          </ul>
        </div>
      )}

      <div className="mt-3">
        <strong>After 12th / Graduation:</strong>
        <ul className="list-disc ml-6">
          {(report.after12 || []).map((it, i) => <li key={i}>{it}</li>)}
        </ul>
      </div>

      <div className="mt-3">
        <strong>Suggested Exams:</strong>
        <ul className="list-disc ml-6">
          {(report.exams || []).map((it, i) => <li key={i}>{it}</li>)}
        </ul>
      </div>

      <div className="mt-3">
        <strong>Ideal Careers:</strong>
        <ul className="list-disc ml-6">
          {(report.idealCareers || []).map((it, i) => <li key={i}>{it}</li>)}
        </ul>
      </div>

      <div className="mt-3">
        <strong>Roadmap:</strong>
        <ol className="list-decimal ml-6">
          {(report.roadmap || []).map((s, i) => <li key={i}>{s}</li>)}
        </ol>
      </div>

      <div className="mt-4 flex gap-3">
        <button onClick={() => { localStorage.removeItem("latestCareerReport"); navigate("/career-setup"); }} className="px-4 py-2 bg-blue-600 text-white rounded">
          Retake Quiz
        </button>

        <button onClick={() => window.print()} className="px-4 py-2 bg-gray-700 text-white rounded">
          Print / Save as PDF
        </button>
      </div>
    </div>
  );
}
