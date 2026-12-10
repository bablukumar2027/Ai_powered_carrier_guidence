import React, { useState, useEffect } from 'react';
import './MotivationalQuizResult.css';

function MotivationalQuizResult({ score, subjectPerformance = {}, previousScore = null }) {
  const [animatedPercentage, setAnimatedPercentage] = useState(0);
  const [showInsights, setShowInsights] = useState(false);

  // Calculate learning progress percentage (hidden)
  const percentage = Math.round(score.percentage || 0);
  
  // Determine performance range and label
  const getPerformanceLabel = (percent) => {
    if (percent <= 40) return { label: 'Need Improvement', color: '#ff6b6b', emoji: '🌱' };
    if (percent <= 60) return { label: 'Good', color: '#4ecdc4', emoji: '🌟' };
    if (percent <= 80) return { label: 'Very Good', color: '#45b7d1', emoji: '⭐' };
    return { label: 'Excellent', color: '#96ceb4', emoji: '🏆' };
  };

  const performance = getPerformanceLabel(percentage);

  // Generate motivational messages
  const getMotivationalMessage = (percent) => {
    const messages = {
      low: [
        "Great attempt! You're getting better every time.",
        "Every expert was once a beginner. Keep going!",
        "Progress is progress, no matter how small!",
        "You're building a strong foundation. Keep learning!"
      ],
      medium: [
        "Nice work! You're on the right track!",
        "Good job! Your efforts are paying off!",
        "You're doing great! Keep up the momentum!",
        "Solid performance! You're growing stronger!"
      ],
      high: [
        "Excellent work! You're really shining!",
        "Outstanding! Your dedication is impressive!",
        "Fantastic! You're mastering this material!",
        "Brilliant performance! Keep reaching for the stars!"
      ]
    };

    let category;
    if (percent <= 40) category = 'low';
    else if (percent <= 80) category = 'medium';
    else category = 'high';

    const categoryMessages = messages[category];
    return categoryMessages[Math.floor(Math.random() * categoryMessages.length)];
  };

  // Generate learning insights
  const generateLearningInsights = () => {
    const insights = [];
    
    // Subject performance insights
    const subjects = Object.entries(subjectPerformance);
    if (subjects.length > 0) {
      const lowestSubject = subjects.reduce((min, [sub, data]) => {
        const percent = (data.correct / data.total) * 100;
        const minPercent = (min[1].correct / min[1].total) * 100;
        return percent < minPercent ? [sub, data] : min;
      });
      
      insights.push(`Most students found ${lowestSubject[0]} challenging too. You're not alone!`);
    }

    // Progress comparison
    if (previousScore && previousScore.percentage) {
      const improvement = percentage - previousScore.percentage;
      if (improvement > 0) {
        insights.push(`You improved by +${improvement}% from your last attempt! 🎉`);
      } else if (improvement === 0) {
        insights.push("Consistent effort! Keep practicing to see improvement.");
      } else {
        insights.push("Every attempt is a learning opportunity. You'll get there!");
      }
    }

    // General encouragement
    const generalInsights = [
      "Focus on understanding concepts rather than memorization.",
      "Take breaks between study sessions for better retention.",
      "Practice regularly to build confidence and speed.",
      "Don't hesitate to ask for help when you need it."
    ];

    if (insights.length < 2) {
      insights.push(generalInsights[Math.floor(Math.random() * generalInsights.length)]);
    }

    return insights.slice(0, 2);
  };

  // Animate progress bar on mount
  useEffect(() => {
    const duration = 2000; // 2 seconds
    const timer = setTimeout(() => {
      setAnimatedPercentage(percentage);
      setShowInsights(true);
    }, duration);

    return () => clearTimeout(timer);
  }, [percentage]);

  const learningInsights = generateLearningInsights();

  return (
    <div className="motivational-quiz-result">
      {/* Header Section */}
      <div className="result-header">
        <div className="celebration-emoji">{performance.emoji}</div>
        <h1>Your Learning Journey</h1>
        <p className="subtitle">Every step forward is progress!</p>
      </div>

      {/* Progress Section */}
      <div className="progress-section">
        <div className="performance-display">
          <div className="performance-emoji">
            {performance.emoji}
          </div>
          <div className="performance-label" style={{ color: performance.color }}>
            {performance.label}
          </div>
          <div className="performance-description">
            Great effort on your learning journey!
          </div>
        </div>

        {/* Progress Bar */}
        <div className="progress-bar-container">
          <div 
            className="progress-bar-fill"
            style={{ 
              width: `${animatedPercentage}%`,
              backgroundColor: performance.color,
              animation: `progressFill 2s ease-out`
            }}
          />
        </div>
      </div>

      {/* Motivational Message */}
      <div className="motivation-section">
        <div className="motivation-card">
          <div className="motivation-icon">💫</div>
          <p className="motivation-text">
            {getMotivationalMessage(percentage)}
          </p>
        </div>
      </div>

      {/* Learning Insights */}
      <div className={`insights-section ${showInsights ? 'show' : ''}`}>
        <h3>Learning Insights</h3>
        <div className="insights-grid">
          {learningInsights.map((insight, index) => (
            <div key={index} className="insight-card">
              <div className="insight-icon">💡</div>
              <p>{insight}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Subject Performance (Optional - shown in a friendly way) */}
      {Object.keys(subjectPerformance).length > 0 && (
        <div className="subject-performance-section">
          <h3>Subject Highlights</h3>
          <div className="subject-grid">
            {Object.entries(subjectPerformance).map(([subject, data], index) => {
              const subjectPercent = Math.round((data.correct / data.total) * 100);
              const subjectPerformance = getPerformanceLabel(subjectPercent);
              
              return (
                <div key={index} className="subject-card">
                  <div className="subject-info">
                    <h4>{subject}</h4>
                    <div className="subject-performance-display">
                      <span className="subject-emoji">{subjectPerformance.emoji}</span>
                      <span className="subject-label" style={{ color: subjectPerformance.color }}>
                        {subjectPerformance.label}
                      </span>
                    </div>
                    <div className="subject-progress">
                      <div 
                        className="subject-progress-bar"
                        style={{ 
                          width: `${subjectPercent}%`,
                          backgroundColor: subjectPerformance.color 
                        }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Continue Learning CTA */}
      <div className="continue-section">
        <button className="continue-btn">
          Continue Learning 🚀
        </button>
      </div>
    </div>
  );
}

export default MotivationalQuizResult;