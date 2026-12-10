import React from 'react';
import './AddScholarshipandbank.css';

const Add = ({ onViewChange }) => {
  const handleScholarshipClick = () => {
    if (onViewChange) {
      onViewChange('add');
    } else {
      window.location.href = '/government/scholarship/form';
    }
  };

  const handleBankSchemeClick = () => {
    if (onViewChange) {
      onViewChange('bank-form');
    } else {
      window.location.href = '/government/scholarship/bank-loan';
    }
  };

  const handleViewScholarshipsClick = () => {
    if (onViewChange) {
      onViewChange('view-scholarships');
    } else {
      window.location.href = '/government/scholarship/government';
    }
  };

  const handleViewBankSchemesClick = () => {
    if (onViewChange) {
      onViewChange('view-bank-schemes');
    } else {
      window.location.href = '/government/scholarship/gov-bank';
    }
  };

  return (
    <div className="component-content">
      {/* Header Section */}
      <header className="page-header">
        <h1 className="main-title">Manage Scholarships and Bank Schemes</h1>
        <p className="subtitle">Choose an option to manage financial opportunities</p>
      </header>

      {/* Cards Section */}
      <div className="cards-container">
        {/* Add Scholarship Card */}
        <div 
          className="card bank-card"
          onClick={handleScholarshipClick}
        >
          <div className="card-content">
            <div className="card-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path d="M12 14l9-5-9-5-9 5 9 5z" />
                <path d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
                <path d="M12 14v6" />
              </svg>
            </div>
            <h2 className="card-title">Add New Scholarship</h2>
            <p className="card-description">
              Create and manage scholarship programs for students with detailed eligibility criteria and benefits.
            </p>
            <div className="click-indicator">
              <span>Click to proceed →</span>
            </div>
          </div>
          <div className="card-hover-effect"></div>
        </div>

        {/* Add Bank Scheme Card */}
        <div 
          className="card bank-card"
          onClick={handleBankSchemeClick}
        >
          <div className="card-content">
            <div className="card-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path d="M3 6h18" />
                <path d="M3 12h18" />
                <path d="M3 18h18" />
                <rect x="2" y="2" width="20" height="20" rx="2" />
              </svg>
            </div>
            <h2 className="card-title">Add New Bank Schemes</h2>
            <p className="card-description">
              Set up banking schemes and loan programs with interest rates and repayment options.
            </p>
            <div className="click-indicator">
              <span>Click to proceed →</span>
            </div>
          </div>
          <div className="card-hover-effect"></div>
        </div>

        {/* View All Scholarships Card */}
        <div 
          className="card bank-card"
          onClick={handleViewScholarshipsClick}
        >
          <div className="card-content">
            <div className="card-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
            </div>
            <h2 className="card-title">View All Scholarships</h2>
            <p className="card-description">
              Browse, edit, update, or delete existing scholarship programs and manage their details.
            </p>
            <div className="click-indicator">
              <span>Click to view →</span>
            </div>
          </div>
          <div className="card-hover-effect"></div>
        </div>

        {/* View All Bank Schemes Card */}
        <div 
          className="card bank-card"
          onClick={handleViewBankSchemesClick}
        >
          <div className="card-content">
            <div className="card-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <h2 className="card-title">View All Bank Schemes</h2>
            <p className="card-description">
              Access, modify, update, or remove existing banking schemes and loan programs.
            </p>
            <div className="click-indicator">
              <span>Click to view →</span>
            </div>
          </div>
          <div className="card-hover-effect"></div>
        </div>
      </div>

      {/* Footer Info */}
      <footer className="page-footer">
        <p>Select any option above to continue to the respective management page</p>
      </footer>
    </div>
  );
};

export default Add;