import React from "react";
import "./aiRoadmapResult.css";

function RoadmapResult({ result }) {
  if (!result) return <h2>No roadmap available...</h2>;

  // SAFELY extract all fields
  const {
    headline = "",
    summary = "",
    recommended_stream = "",
    why_this_stream = "",
    short_term_6_months = {},
    one_year_plan = {},
    three_year_plan = {},
    skills_to_learn = [],
    free_resources = [],
    certifications = [],
    daily_routine = {},
    motivation_message = ""
  } = result;

  return (
    <div className="roadmap-container">

      {/* HEADLINE */}
      <h1 className="roadmap-headline">{headline}</h1>
      <p className="roadmap-summary">{summary}</p>

      {/* STREAM SECTION */}
      <section className="section-card">
        <h2>Recommended Stream</h2>
        <p><strong>{recommended_stream}</strong></p>
        <p className="why-stream">{why_this_stream}</p>
      </section>

      {/* 6 MONTH PLAN */}
      <section className="section-card">
        <h2>🔹 6-Month Plan</h2>

        <h4>Focus:</h4>
        <p>{short_term_6_months.focus}</p>

        <h4>Action Steps:</h4>
        <ul>
          {(short_term_6_months.action_steps || []).map((s, i) => (
            <li key={i}>{s}</li>
          ))}
        </ul>

        <h4>Habits:</h4>
        <ul>
          {(short_term_6_months.habits || []).map((h, i) => (
            <li key={i}>{h}</li>
          ))}
        </ul>
      </section>

      {/* 1 YEAR PLAN */}
      <section className="section-card">
        <h2>🔸 1-Year Plan</h2>

        <h4>Focus:</h4>
        <p>{one_year_plan.focus}</p>

        <h4>Action Steps:</h4>
        <ul>
          {(one_year_plan.action_steps || []).map((s, i) => (
            <li key={i}>{s}</li>
          ))}
        </ul>

        <h4>Projects / Exams:</h4>
        <ul>
          {(one_year_plan.projects_or_exams || []).map((p, i) => (
            <li key={i}>{p}</li>
          ))}
        </ul>
      </section>

      {/* 3 YEAR PLAN */}
      <section className="section-card">
        <h2>⭐ 3-Year Plan</h2>

        <h4>Focus:</h4>
        <p>{three_year_plan.focus}</p>

        <h4>Action Steps:</h4>
        <ul>
          {(three_year_plan.action_steps || []).map((s, i) => (
            <li key={i}>{s}</li>
          ))}
        </ul>

        <h4>Milestones:</h4>
        <ul>
          {(three_year_plan.milestones || []).map((m, i) => (
            <li key={i}>{m}</li>
          ))}
        </ul>
      </section>

      {/* SKILLS */}
      <section className="section-card">
        <h2>📘 Skills To Learn</h2>
        <ul>
          {skills_to_learn.map((skill, idx) => (
            <li key={idx}>{skill}</li>
          ))}
        </ul>
      </section>

      {/* FREE RESOURCES */}
      <section className="section-card">
        <h2>📚 Free Learning Platforms</h2>
        {free_resources.map((r, i) => (
          <div key={i} className="resource-item">
            <h4>{r.topic}</h4>
            <p><strong>Platforms:</strong> {(r.suggested_platforms || []).join(", ")}</p>
            <p className="resource-note">{r.note}</p>
          </div>
        ))}
      </section>

      {/* CERTIFICATIONS */}
      <section className="section-card">
        <h2>🎓 Recommended Certifications</h2>
        {certifications.map((c, i) => (
          <div key={i}>
            <strong>{c.name}</strong> — {c.level}
            <br />
            <small>When to do: {c.when_to_do}</small>
          </div>
        ))}
      </section>

      {/* DAILY ROUTINE */}
      <section className="section-card">
        <h2>📅 Daily Routine</h2>

        <p><strong>Study Hours:</strong> {daily_routine.study_hours}</p>

        <h4>Activities:</h4>
        <ul>
          {(daily_routine.activities || []).map((a, i) => (
            <li key={i}>{a}</li>
          ))}
        </ul>

        <h4>Avoid These:</h4>
        <ul>
          {(daily_routine.avoid_these || []).map((a, i) => (
            <li key={i}>{a}</li>
          ))}
        </ul>
      </section>

      {/* MOTIVATION */}
      <section className="section-card motivation-box">
        <h2>💙 Motivation</h2>
        <p>{motivation_message}</p>
      </section>
    </div>
  );
}

export default RoadmapResult;
