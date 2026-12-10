import React, { useState } from "react";
import { motion } from "framer-motion";
import { ChevronRight, Home, CheckCircle } from "lucide-react";
import "./StudentRoadmap.css";

const SimpleRoadmap = () => {
  const [currentLevel, setCurrentLevel] = useState("10th");
  const [selectedStream, setSelectedStream] = useState(null);

  const streams = [
    { id: "science", title: "Science", description: "Physics, Chemistry, Mathematics/Biology", color: "blue" },
    { id: "commerce", title: "Commerce", description: "Accountancy, Business Studies, Economics", color: "green" },
    { id: "arts", title: "Arts/Humanities", description: "History, Political Science, Geography", color: "purple" }
  ];

  const getColorClasses = (color) => {
    const colorMap = {
      blue: "bg-gradient-to-r from-blue-500 to-blue-600",
      green: "bg-gradient-to-r from-green-500 to-green-600",
      purple: "bg-gradient-to-r from-purple-500 to-purple-600"
    };
    return colorMap[color] || colorMap.blue;
  };

  return (
    <div className="roadmap-container">
      <div className="content-wrapper">
        <motion.div
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="header-section"
        >
          <h1 className="main-title">
            🎓 Stream Selection Guide
          </h1>
          <p className="main-description">
            Choose your academic path and explore career opportunities.
          </p>
        </motion.div>

        <div className="level-buttons">
          {["10th", "12th", "UG"].map((lvl) => (
            <button
              key={lvl}
              onClick={() => setCurrentLevel(lvl)}
              className={`level-button ${currentLevel === lvl ? 'active' : ''}`}
            >
              {lvl === "UG" ? "🎓 After Graduation" : `📚 Class ${lvl}`}
            </button>
          ))}
        </div>

        <div className="stream-cards-grid">
          {streams.map((stream, index) => (
            <motion.div
              key={stream.id}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="stream-card improved"
              onClick={() => setSelectedStream(stream.id)}
            >
              <div className="card-header-improved">
                <div className="icon-section">
                  <div className={`icon-wrapper-improved ${getColorClasses(stream.color)}`}>
                    📚
                  </div>
                  <div className="text-section">
                    <h3 className="card-title-improved">
                      {stream.title}
                    </h3>
                    <p className="card-description-improved">
                      {stream.description}
                    </p>
                  </div>
                </div>
                <div className="action-section">
                  <ChevronRight className="chevron-improved" />
                </div>
              </div>
              
              <div className="card-footer-improved">
                <div className="progress-indicator">
                  <div className="progress-dots">
                    <CheckCircle className="dot active" />
                    <CheckCircle className="dot" />
                    <CheckCircle className="dot" />
                  </div>
                  <span className="progress-text">Start Exploring</span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {selectedStream && (
          <div style={{ 
            marginTop: '2rem', 
            padding: '1rem', 
            background: '#f0f9ff', 
            borderRadius: '0.5rem',
            border: '1px solid #0ea5e9'
          }}>
            <p>✅ Selected: <strong>{streams.find(s => s.id === selectedStream)?.title}</strong></p>
          </div>
        )}
      </div>
    </div>
  );
};

export default SimpleRoadmap;