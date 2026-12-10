import React, { useState, useEffect } from 'react';
import './WorkshopList.css';

const WorkshopList = ({ showGirlsOnly = false }) => {
  const [workshops, setWorkshops] = useState([]);
  const [filteredWorkshops, setFilteredWorkshops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchWorkshops();
  }, []);

  useEffect(() => {
    filterWorkshops();
  }, [workshops, filter, showGirlsOnly]);

  const fetchWorkshops = async () => {
    try {
      const response = await fetch('http://localhost:8000/api/events/all');
      const data = await response.json();
      if (data.success) {
        setWorkshops(data.events);
      }
    } catch (error) {
      console.error('Error fetching workshops:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterWorkshops = () => {
    let filtered = workshops;

    if (showGirlsOnly) {
      filtered = filtered.filter(workshop => workshop.targetAudience === 'Girls Only');
    }

    if (filter === 'girls') {
      filtered = filtered.filter(workshop => workshop.targetAudience === 'Girls Only');
    }

    setFilteredWorkshops(filtered);
  };

  if (loading) {
    return <div className="loading">Loading workshops...</div>;
  }

  return (
    <div className="workshop-list-container">
      {!showGirlsOnly && (
        <div className="workshop-filters">
          <h3>Filter Workshops</h3>
          <div className="filter-buttons">
            <button 
              className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
              onClick={() => setFilter('all')}
            >
              All Workshops
            </button>
            <button 
              className={`filter-btn ${filter === 'girls' ? 'active' : ''}`}
              onClick={() => setFilter('girls')}
            >
              Girls Only
            </button>
          </div>
        </div>
      )}

      <div className="workshops-grid">
        {filteredWorkshops.length > 0 ? (
          filteredWorkshops.map((workshop) => (
            <WorkshopCard key={workshop._id} workshop={workshop} isGirlsSupport={showGirlsOnly} />
          ))
        ) : (
          <div className="no-workshops">
            <p>No workshops found.</p>
          </div>
        )}
      </div>
    </div>
  );
};

const WorkshopCard = ({ workshop, isGirlsSupport = false }) => {
  return (
    <div className={`workshop-card ${isGirlsSupport ? 'girls-support-card' : ''}`}>
      <div className="workshop-header">
        <h3>{workshop.title}</h3>
        <span className="workshop-type">{workshop.type}</span>
      </div>
      
      <div className="workshop-details">
        <p className="workshop-description">{workshop.description}</p>
        
        <div className="workshop-info">
          <div className="info-item">
            <span className="info-label">Date:</span>
            <span className="info-value">{workshop.date}</span>
          </div>
          <div className="info-item">
            <span className="info-label">Time:</span>
            <span className="info-value">{workshop.time}</span>
          </div>
          <div className="info-item">
            <span className="info-label">Mode:</span>
            <span className="info-value">{workshop.mode}</span>
          </div>
          {workshop.venue && (
            <div className="info-item">
              <span className="info-label">Venue:</span>
              <span className="info-value">{workshop.venue}</span>
            </div>
          )}
          {workshop.government && (
            <div className="info-item">
              <span className="info-label">Government:</span>
              <span className="info-value">{workshop.government}</span>
            </div>
          )}
          {workshop.ngo && (
            <div className="info-item">
              <span className="info-label">NGO:</span>
              <span className="info-value">{workshop.ngo}</span>
            </div>
          )}
        </div>

        {workshop.targetAudience === 'Girls Only' && (
          <div className="girls-only-badge">
            👩 Girls Only Workshop
          </div>
        )}

        {workshop.skills && workshop.skills.length > 0 && (
          <div className="workshop-skills">
            <span className="skills-label">Skills:</span>
            <div className="skills-list">
              {workshop.skills.map((skill, index) => (
                <span key={index} className="skill-tag">{skill}</span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default WorkshopList;