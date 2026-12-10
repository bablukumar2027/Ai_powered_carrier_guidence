import React, { useState } from "react";
import RoadmapResult from "./aiRoadmapRoutes";
import MotivationalQuizResult from "./MotivationalQuizResult";
import { loadColleges } from "../utils/collegeHelper";
import "./FinalResultPage.css";

function FinalResultPage({
  score,
  aiEvaluation,
  streamAnalysis,
  roadmap,
  studentLocation,
  selectedLanguage = "hinglish"
}) {
  const [colleges, setColleges] = useState([]);
  const [loadingColleges, setLoadingColleges] = useState(false);

  // Safety Checks
  if (!score || !aiEvaluation) return <div className="loading-screen">Loading results...</div>;
  if (!streamAnalysis) return <div className="loading-screen">Analyzing your stream...</div>;
  if (!roadmap) return <div className="loading-screen">Preparing your roadmap...</div>;

  const fetchColleges = async () => {
    setLoadingColleges(true);
    const result = await loadColleges({
      studentLocation,
      selectedStream: streamAnalysis?.recommended_stream,
      language: selectedLanguage,
    });
    setColleges(result);
    setLoadingColleges(false);
  };

  return (
    <div className="final-result-container">
      {/* Header */}
      <header className="page-header">
        <div className="header-badge">🚀 Future Ready</div>
        <h1>Your Career Assessment</h1>
        <p>We've analyzed your profile. Here is your personalized path to success.</p>
      </header>

      <main className="cards-grid">
        
        {/* 1. Performance Card (Full Width) */}
        <section className="result-card performance-card full-width">
          <div className="card-header yellow-header">
            <h2>📊 Performance Summary</h2>
          </div>
          <div className="card-body">
            <MotivationalQuizResult 
              score={score}
              subjectPerformance={score.subjectPerformance || {}}
              previousScore={null}
            />
          </div>
        </section>

        {/* 2. Recommended Stream (Hero Card) */}
        <section className="result-card stream-card">
          <div className="card-header blue-header">
            <h2>🎓 Recommended Stream</h2>
          </div>
          <div className="card-body center-text">
            <div className="stream-badge">
              {streamAnalysis.recommended_stream || "General Stream"}
            </div>
            <p className="stream-description">
              {streamAnalysis.why_this_stream}
            </p>
            
            <div className="tags-container">
              <div className="tag-group">
                <span>❤️ Interests:</span>
                {(streamAnalysis.primary_interests || []).slice(0, 3).map((it, i) => (
                  <span key={i} className="pill yellow-pill">{it}</span>
                ))}
              </div>
              <div className="tag-group">
                <span>💼 Careers:</span>
                {(streamAnalysis.career_possibilities || []).slice(0, 3).map((c, i) => (
                  <span key={i} className="pill blue-pill">{c}</span>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 3. AI Analysis (Split Card) */}
        <section className="result-card analysis-card">
          <div className="card-header yellow-header">
            <h2>🧠 AI Insights</h2>
          </div>
          <div className="card-body">
            <div className="analysis-row">
              <span className="label">Current Level:</span>
              <span className="value-badge">{aiEvaluation.overall_level || "Standard"}</span>
            </div>
            
            <div className="split-columns">
              <div className="col">
                <h4>✅ Strengths</h4>
                <ul>
                  {(aiEvaluation.strength_subjects || []).map((s, i) => <li key={i}>{s}</li>)}
                </ul>
              </div>
              <div className="col">
                <h4>⚠️ Improvements</h4>
                <ul>
                  {(aiEvaluation.weak_subjects || []).map((w, i) => <li key={i}>{w}</li>)}
                </ul>
              </div>
            </div>
            
            <div className="analysis-note">
              <strong>Note:</strong> {aiEvaluation.analysis}
            </div>
          </div>
        </section>

        {/* 4. Roadmap (Full Width) */}
        <section className="result-card roadmap-card full-width">
          <div className="card-header blue-header">
            <h2>🛣️ Your Career Roadmap</h2>
          </div>
          <div className="card-body roadmap-wrapper">
             <RoadmapResult result={roadmap || {}} />
          </div>
        </section>

        {/* 5. Government Colleges (Full Width) */}
        <section className="result-card college-card full-width">
          <div className="card-header yellow-header">
            <h2>🏫 Nearby Govt. Colleges</h2>
          </div>
          <div className="card-body">
            {colleges.length === 0 ? (
               <div className="college-placeholder">
                 <p>Find the best government institutes near {studentLocation || "you"}.</p>
                 <button className="action-btn" onClick={fetchColleges} disabled={loadingColleges}>
                    {loadingColleges ? "Searching..." : "🔍 Find Colleges"}
                 </button>
               </div>
            ) : (
              <div className="college-grid">
                {colleges.map((c, i) => (
                  <div key={i} className="college-item">
                    <h3>{c.name}</h3>
                    <p className="distance">📍 {c.distance_info}</p>
                    <p className="features">⭐ {c.known_for}</p>
                    <p className="reason">"{c.why_good_for_student}"</p>
                  </div>
                ))}
                 <button className="action-btn secondary" onClick={fetchColleges}>
                    ↻ Refresh List
                 </button>
              </div>
            )}
          </div>
        </section>

      </main>
    </div>
  );
}

export default FinalResultPage;