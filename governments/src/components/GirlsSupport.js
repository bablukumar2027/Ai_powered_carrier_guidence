import React from 'react';
import WorkshopList from './WorkshopList';
import './GirlsSupport.css';

const GirlsSupport = () => {
  return (
    <div className="girls-support-container">
      <div className="girls-support-header">
        <div className="header-content">
          <h1>👩 Girls Support Workshops</h1>
          <p>Empowering workshops specifically designed for girls' education and skill development</p>
        </div>
        <div className="header-icon">
          <svg viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
          </svg>
        </div>
      </div>

      <div className="girls-support-content">
        <div className="section-description">
          <h2>Workshops for Girls</h2>
          <p>These workshops are created specifically to support and empower girls in their educational journey. Browse through the available workshops designed to help girls develop essential skills and confidence.</p>
        </div>

        <WorkshopList showGirlsOnly={true} />
      </div>
    </div>
  );
};

export default GirlsSupport;