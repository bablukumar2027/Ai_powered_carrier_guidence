// frontend/src/components/CollegeDetailModal.jsx
import React, { useEffect } from 'react';
import './CollegeDetailModal.css';

const CollegeDetailModal = ({ college, onClose }) => {
  useEffect(() => {
    // Prevent background scrolling when modal is open
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, []);

  if (!college) return null;

  return (
    <div className="detail_modal-overlay" onClick={onClose}>
      <div className="detail_modal-content" onClick={(e) => e.stopPropagation()}>
        
        {/* Header Section */}
        <div className="detail_modal-header">
          <div className="detail_header-content">
            <div className="detail_college-basic-info">
              <h1 className="detail_college-name">{college.name}</h1>
              <div className="detail_college-meta">
                <span className="detail_college-location">{college.district}, {college.state}</span>
                <span className="detail_college-type">{college.institutionType}</span>
              </div>
            </div>
            <button className="detail_modal-close-button" onClick={onClose}>
              Close
            </button>
          </div>
        </div>

        <div className="detail_modal-body">
          
          {/* Basic Info */}
          <div className="detail_section">
            <h3 className="detail_section-title">Basic Information</h3>
            <p className="detail_paragraph">
              <span className="detail_label">Category:</span> {college.category}
              <br />
              <span className="detail_label">Established:</span> {college.establishedYear || 'N/A'}
              <br />
              <span className="detail_label">Institution Type:</span> {college.institutionType}
              <br />
              <span className="detail_label">Location Type:</span> {college.locationType}
              <br />
              <span className="detail_label">Medium:</span> {college.medium || 'English'}
              <br />
              <span className="detail_label">Primary Admission Exam:</span> {college.primaryAdmissionExam}
            </p>
          </div>

          {/* Programs & Courses */}
          <div className="detail_section">
            <h3 className="detail_section-title">Programs & Courses</h3>
            <p className="detail_paragraph">
              <span className="detail_label">Programs Offered:</span> {(college.programs || []).join(', ')}
              <br />
              <br />
              <span className="detail_label">Courses Available:</span> {(college.coursesOffered || []).join(', ')}
            </p>
          </div>

          {/* Facilities */}
          <div className="detail_section">
            <h3 className="detail_section-title">Campus Facilities</h3>
            <p className="detail_paragraph">
              {(college.facilities || []).map((facility, index) => (
                <span key={index} className="detail_facility-item">
                  {facility}{index < (college.facilities || []).length - 1 ? ', ' : ''}
                </span>
              ))}
            </p>
          </div>

          {/* Cutoffs */}
          {college.cutoffs && Object.keys(college.cutoffs).length > 0 && (
            <div className="detail_section">
              <h3 className="detail_section-title">Recent Cutoffs</h3>
              <div className="detail_cutoffs-list">
                {Object.entries(college.cutoffs).map(([program, cutoff]) => (
                  <p key={program} className="detail_cutoff-item">
                    <span className="detail_label">{program}:</span> {cutoff}%
                  </p>
                ))}
              </div>
            </div>
          )}

          {/* Location */}
          <div className="detail_section">
            <h3 className="detail_section-title">Location</h3>
            <p className="detail_paragraph">
              <span className="detail_label">Address:</span> {college.address || `${college.district}, ${college.state}`}
            </p>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="detail_modal-footer">
          <button className="detail_action-btn detail_close-btn" onClick={onClose}>
            Close
          </button>
          <button className="detail_action-btn detail_apply-btn">
            Apply Now
          </button>
        </div>
      </div>
    </div>
  );
};

export default CollegeDetailModal;