import React from "react";
import { useNavigate } from "react-router-dom";
import "./NGOSupportHub.css";

const NGOSupportHub = () => {
  const navigate = useNavigate();

  const cards = [
    { id: "ann", title: "Official Announcements", desc: "Latest NGO updates", route: "/ngo-support/announcements" },
    { id: "events", title: "Training & Events", desc: "Workshops & seminars", route: "/ngo-support/events" },
    { id: "volunteers", title: "Student Volunteers", desc: "Meet your volunteers", route: "/ngo-support/volunteers" },
  ];

  return (
    <div className="ngo-layout">
      {/* Main Content */}
      <main className="main-content">
        
        {/* --- BACK BUTTON START --- */}
        <button className="back-btn" onClick={() => navigate(-1)}>
          <svg 
            xmlns="http://www.w3.org/2000/svg" 
            width="24" height="24" 
            viewBox="0 0 24 24" 
            fill="none" 
            stroke="currentColor" 
            strokeWidth="2" 
            strokeLinecap="round" 
            strokeLinejoin="round"
          >
            <line x1="19" y1="12" x2="5" y2="12"></line>
            <polyline points="12 19 5 12 12 5"></polyline>
          </svg>
          Back
        </button>
        {/* --- BACK BUTTON END --- */}

        <h1 className="page-title">NGO Support Hub</h1>

        <div className="cards-grid">
          {cards.map((c) => (
            <div key={c.id} className="feature-card" onClick={() => navigate(c.route)}>
              <h3>{c.title}</h3>
              <p>{c.desc}</p>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
};

export default NGOSupportHub;