import React, { useState, useMemo, useEffect } from 'react';
import './ExamInfo.css';

const API_BASE_URL = 'https://carrier-1-9qft.onrender.com/api';

const calculateDaysRemaining = (date) => {
  const today = new Date();
  const targetDate = new Date(date);
  const diffTime = targetDate - today;
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
};

const getUrgencyColor = (days) => {
  if (days < 0) return '#95a5a6';
  if (days <= 7) return '#e74c3c';
  if (days <= 30) return '#e67e22';
  if (days <= 90) return '#f1c40f';
  return '#2ecc71';
};

const Exam = () => {
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [selectedRegion, setSelectedRegion] = useState('all');
  const [exams, setExams] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

 const fetchExams = async () => {
  setIsLoading(true);
  setError(null);

  try {
    const response = await fetch("https://carrier-1-9qft.onrender.com/api/exams");
    const result = await response.json();

    if (result.success) {
      setExams(result.data); // <-- सही यहाँ है
    } else {
      setExams([]);
    }
  } catch (err) {
    console.log(err);
    setError("Failed to connect with backend / MongoDB Atlas");
  } finally {
    setIsLoading(false);
  }
};


  useEffect(() => {
    fetchExams();
  }, []);

  const filteredAndSortedExams = useMemo(() => {
    let filtered = exams.filter(exam => {
      const typeMatch = selectedFilter === 'all' || exam.category === selectedFilter;
      const regionMatch = selectedRegion === 'all' || exam.region === selectedRegion;
      return typeMatch && regionMatch;
    });

    return filtered.sort(
      (a, b) => new Date(a.lastRegistrationDate) - new Date(b.lastRegistrationDate)
    );
  }, [exams, selectedFilter, selectedRegion]);

  const handleCardClick = (website) => {
    if (website) window.open(website, '_blank');
  };

  const filterOptions = [
    { value: 'all', label: '🎯 All Exams' },
    { value: 'government', label: '🏛️ Government Jobs' },
    { value: 'admission', label: '🎓 Admission Tests' },
    { value: 'engineering', label: '⚙️ Engineering (JEE)' },
    { value: 'medical', label: '⚕️ Medical (NEET)' },
    { value: 'banking', label: '💰 Banking Exams' },
    { value: 'defence', label: '🎖️ Defence Services' },
    { value: 'teaching', label: '📚 Teaching Jobs' },
    { value: 'police', label: '👮 Police/Security' },
    { value: 'railway', label: '🚂 Railway Jobs' }
  ];

  const regionOptions = [
    { value: 'all', label: '🌍 All India' },
    { value: 'jammukashmir', label: '🏔️ J&K Focused' },
  ];

  if (isLoading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <h2 className="loading-text">Loading Exams...</h2>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-container">
        <div className="error-icon">⚠️</div>
        <h2 className="error-title">Oops! Something went wrong</h2>
        <p className="error-message">{error}</p>
        <button className="reload-button" onClick={fetchExams}>
          🔄 Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="exam-container">
      {/* Header Section with Gradient */}
      <div className="header-section">
        <div className="title-container">
          <h1 className="main-title">🚀 Full Exam Dashboard</h1>
          <p className="subtitle">Discover your next career opportunity</p>
        </div>

        {/* Filter Section */}
        <div className="filter-section">
          <div className="filter-group">
            <label htmlFor="category-filter" className="filter-label">
              📊 Filter by Category
            </label>
            <select
              id="category-filter"
              value={selectedFilter}
              onChange={(e) => setSelectedFilter(e.target.value)}
              className="filter-dropdown category-dropdown"
            >
              {filterOptions.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <label htmlFor="region-filter" className="filter-label">
              🌎 Filter by Region
            </label>
            <select
              id="region-filter"
              value={selectedRegion}
              onChange={(e) => setSelectedRegion(e.target.value)}
              className="filter-dropdown region-dropdown"
            >
              {regionOptions.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Stats Bar */}
      <div className="stats-bar">
        <div className="stat-item">
          <span className="stat-number">{filteredAndSortedExams.length}</span>
          <span className="stat-label">Exams Found</span>
        </div>
        <div className="stat-item">
          <span className="stat-number">
            {filteredAndSortedExams.filter(exam => calculateDaysRemaining(exam.lastRegistrationDate) <= 7).length}
          </span>
          <span className="stat-label">Urgent</span>
        </div>
        <div className="stat-item">
          <span className="stat-number">
            {filteredAndSortedExams.filter(exam => calculateDaysRemaining(exam.lastRegistrationDate) > 7 && calculateDaysRemaining(exam.lastRegistrationDate) <= 30).length}
          </span>
          <span className="stat-label">This Month</span>
        </div>
      </div>

      {/* Cards Grid */}
      <div className="exams-grid">
        {filteredAndSortedExams.length > 0 ? (
          filteredAndSortedExams.map(exam => {
            const daysRemaining = calculateDaysRemaining(exam.lastRegistrationDate);
            const urgencyColor = getUrgencyColor(daysRemaining);
            const isUrgent = daysRemaining <= 7;
            const isThisMonth = daysRemaining > 7 && daysRemaining <= 30;

            return (
              <div
                key={exam._id}
                className={`exam-card ${isUrgent ? 'urgent' : ''} ${isThisMonth ? 'this-month' : ''}`}
                onClick={() => handleCardClick(exam.website)}
              >
                <div className="card-header">
                  <h3 className="exam-name">{exam.name}</h3>
                  <span 
                    className="days-remaining" 
                    style={{ 
                      backgroundColor: urgencyColor,
                      boxShadow: `0 2px 8px ${urgencyColor}40`
                    }}
                  >
                    {daysRemaining > 0 ? `${daysRemaining} days left` : "⏰ Closed"}
                  </span>
                </div>

                <div className="card-body">
                  <p className="description">{exam.description}</p>

                  <div className="fees-section">
                    <span className="fees-icon">💰</span>
                    <span className="exam-fees">
                      Fees: ₹{exam.fees ? exam.fees : "Not specified"}
                    </span>
                  </div>

                  <div className="exam-details">
                    <div className="detail-item">
                      <span className="detail-icon">📅</span>
                      <div className="detail-content">
                        <span className="detail-label">Exam Date</span>
                        <span className="detail-value">{new Date(exam.examDate).toLocaleDateString()}</span>
                      </div>
                    </div>
                    <div className="detail-item">
                      <span className="detail-icon">⏰</span>
                      <div className="detail-content">
                        <span className="detail-label">Last Date</span>
                        <span className="detail-value">{new Date(exam.lastRegistrationDate).toLocaleDateString()}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="card-footer">
                  <span className="click-hint">Click to apply →</span>
                </div>

                {/* Card Corner Decoration */}
                <div className="card-corner"></div>
              </div>
            );
          })
        ) : (
          <div className="no-exams">
            <div className="no-exams-icon">🔍</div>
            <h3>No exams found</h3>
            <p>Try changing your filters to see more results</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Exam;
