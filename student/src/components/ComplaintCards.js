import React, { useState } from 'react';
import axios from 'axios';
import './ComplaintCards.css';

const ComplaintCards = () => {
  const [showFileForm, setShowFileForm] = useState(false);
  const [showTrackForm, setShowTrackForm] = useState(false);
  const [trackingResult, setTrackingResult] = useState(null);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  
  // File complaint state
  const [complaintData, setComplaintData] = useState({
    name: '',
    address: '',
    complaintType: '',
    category: '',
    severity: 'medium',
    description: ''
  });
  
  // Tracking state
  const [trackingId, setTrackingId] = useState('');

  const complaintTypes = [
    'Harassment',
    'Safety Issue',
    'Infrastructure Problem',
    'Cyber Crime',
    'Academic Issue',
    'Other'
  ];

  const severityLevels = [
    { value: 'low', label: 'Low' },
    { value: 'medium', label: 'Medium' },
    { value: 'high', label: 'High' },
    { value: 'critical', label: 'Critical' }
  ];

  // Handle form input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setComplaintData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Submit complaint
  const submitComplaint = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      const formData = new FormData();
      formData.append('complaintType', 'formal');
      formData.append('category', complaintData.complaintType.toLowerCase().replace(' ', '_'));
      formData.append('severity', complaintData.severity);
      formData.append('description', complaintData.description);
      formData.append('complainantInfo', JSON.stringify({
        isAnonymous: !complaintData.name,
        name: complaintData.name || 'Anonymous',
        address: complaintData.address || 'Not provided'
      }));
      formData.append('location', JSON.stringify({
        district: 'Not specified',
        area: complaintData.address || 'Not specified',
        landmark: ''
      }));

      const token = localStorage.getItem('token');
      const response = await axios.post('http://localhost:8000/api/complaints/file', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          'Authorization': `Bearer ${token}`
        }
      });

      setMessage('✅ Complaint filed successfully! Your complaint ID is: ' + response.data.data.complaintId);
      setComplaintData({
        name: '',
        address: '',
        complaintType: '',
        category: '',
        severity: 'medium',
        description: ''
      });
      
      setTimeout(() => {
        setShowFileForm(false);
        setMessage('');
      }, 5000);

    } catch (error) {
      setMessage('❌ Error filing complaint: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  // Track complaint
  const trackComplaint = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      const response = await axios.get(`http://localhost:8000/api/complaints/track/${trackingId}`);
      setTrackingResult(response.data.data);
      setMessage('✅ Complaint found!');
    } catch (error) {
      setMessage('❌ Complaint not found: ' + (error.response?.data?.message || error.message));
      setTrackingResult(null);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return '#ff9800';
      case 'under_review': return '#2196f3';
      case 'investigating': return '#9c27b0';
      case 'resolved': return '#4caf50';
      case 'closed': return '#757575';
      default: return '#757575';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'pending': return '⏳';
      case 'under_review': return '👀';
      case 'investigating': return '🔍';
      case 'resolved': return '✅';
      case 'closed': return '📁';
      default: return '❓';
    }
  };

  return (
    <div className="complaint-cards-container">
      <div className="cards-header">
        <h2>Complaint Management</h2>
        <p>File complaints and track their status</p>
      </div>

      <div className="cards-grid">
        {/* File Complaint Card */}
        <div className="complaint-card file-card">
          <div className="card-header">
            <div className="card-icon">📝</div>
            <h3>File Complaint</h3>
          </div>
          <div className="card-content">
            <p>Submit a new complaint for any issues you're facing</p>
            <button 
              className="card-button primary"
              onClick={() => setShowFileForm(true)}
            >
              File New Complaint
            </button>
          </div>
        </div>

        {/* Track Complaint Card */}
        <div className="complaint-card track-card">
          <div className="card-header">
            <div className="card-icon">🔍</div>
            <h3>Track Complaint</h3>
          </div>
          <div className="card-content">
            <p>Check the status of your previously filed complaints</p>
            <button 
              className="card-button secondary"
              onClick={() => setShowTrackForm(true)}
            >
              Track Status
            </button>
          </div>
        </div>
      </div>

      {/* File Complaint Modal */}
      {showFileForm && (
        <div className="modal-overlay" onClick={() => setShowFileForm(false)}>
          <div className="modal-content complaint-form" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>File New Complaint</h3>
              <button 
                className="close-button"
                onClick={() => setShowFileForm(false)}
              >
                ×
              </button>
            </div>
            
            {message && <div className="message">{message}</div>}
            
            <form onSubmit={submitComplaint}>
              <div className="form-row">
                <div className="form-group">
                  <label>Name (Optional)</label>
                  <input
                    type="text"
                    name="name"
                    value={complaintData.name}
                    onChange={handleInputChange}
                    placeholder="Enter your name (leave blank for anonymous)"
                  />
                </div>
                
                <div className="form-group">
                  <label>Address (Optional)</label>
                  <input
                    type="text"
                    name="address"
                    value={complaintData.address}
                    onChange={handleInputChange}
                    placeholder="Enter your address"
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Complaint Type *</label>
                  <select
                    name="complaintType"
                    value={complaintData.complaintType}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="">Select Type</option>
                    {complaintTypes.map((type, index) => (
                      <option key={index} value={type}>{type}</option>
                    ))}
                  </select>
                </div>
                
                <div className="form-group">
                  <label>Severity *</label>
                  <select
                    name="severity"
                    value={complaintData.severity}
                    onChange={handleInputChange}
                    required
                  >
                    {severityLevels.map((level, index) => (
                      <option key={index} value={level.value}>{level.label}</option>
                    ))}
                  </select>
                </div>
              </div>
              
              <div className="form-group full-width">
                <label>Description *</label>
                <textarea
                  name="description"
                  value={complaintData.description}
                  onChange={handleInputChange}
                  placeholder="Describe your complaint in detail..."
                  rows="5"
                  required
                />
              </div>
              
              <div className="form-actions">
                <button 
                  type="submit" 
                  className="submit-button"
                  disabled={loading}
                >
                  {loading ? 'Submitting...' : 'Submit Complaint'}
                </button>
                <button 
                  type="button" 
                  className="cancel-button"
                  onClick={() => setShowFileForm(false)}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Track Complaint Modal */}
      {showTrackForm && (
        <div className="modal-overlay" onClick={() => setShowTrackForm(false)}>
          <div className="modal-content tracking-form" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Track Complaint Status</h3>
              <button 
                className="close-button"
                onClick={() => setShowTrackForm(false)}
              >
                ×
              </button>
            </div>
            
            {message && <div className="message">{message}</div>}
            
            <form onSubmit={trackComplaint}>
              <div className="form-group">
                <label>Complaint ID *</label>
                <input
                  type="text"
                  value={trackingId}
                  onChange={(e) => setTrackingId(e.target.value)}
                  placeholder="Enter complaint ID (e.g., COMP123456789)"
                  required
                />
              </div>
              
              <div className="form-actions">
                <button 
                  type="submit" 
                  className="submit-button"
                  disabled={loading}
                >
                  {loading ? 'Tracking...' : 'Track Complaint'}
                </button>
                <button 
                  type="button" 
                  className="cancel-button"
                  onClick={() => setShowTrackForm(false)}
                >
                  Cancel
                </button>
              </div>
            </form>
            
            {trackingResult && (
              <div className="tracking-result">
                <div className="result-header">
                  <h4>Complaint Details</h4>
                  <div 
                    className="status-badge"
                    style={{ backgroundColor: getStatusColor(trackingResult.status) }}
                  >
                    <span className="status-icon">{getStatusIcon(trackingResult.status)}</span>
                    {trackingResult.status.replace('_', ' ').toUpperCase()}
                  </div>
                </div>
                
                <div className="complaint-info">
                  <div className="info-grid">
                    <div className="info-item">
                      <label>Complaint ID:</label>
                      <span>{trackingResult.complaintId}</span>
                    </div>
                    <div className="info-item">
                      <label>Category:</label>
                      <span>{trackingResult.category}</span>
                    </div>
                    <div className="info-item">
                      <label>Severity:</label>
                      <span className={`severity ${trackingResult.severity}`}>
                        {trackingResult.severity.toUpperCase()}
                      </span>
                    </div>
                    <div className="info-item">
                      <label>Status:</label>
                      <span className={`status ${trackingResult.status}`}>
                        {trackingResult.status.replace('_', ' ').toUpperCase()}
                      </span>
                    </div>
                    <div className="info-item">
                      <label>Description:</label>
                      <span>{trackingResult.description}</span>
                    </div>
                    <div className="info-item">
                      <label>Filed Date:</label>
                      <span>{new Date(trackingResult.createdAt).toLocaleDateString()}</span>
                    </div>
                    <div className="info-item">
                      <label>Last Updated:</label>
                      <span>{new Date(trackingResult.updatedAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>
                
                {trackingResult.followUpActions && trackingResult.followUpActions.length > 0 && (
                  <div className="follow-up-actions">
                    <h5>Follow-up Actions:</h5>
                    {trackingResult.followUpActions.map((action, index) => (
                      <div key={index} className="action-item">
                        <div className="action-header">
                          <strong>{action.action}</strong>
                          <small>{new Date(action.takenAt).toLocaleDateString()}</small>
                        </div>
                        {action.notes && <p>{action.notes}</p>}
                      </div>
                    ))}
                  </div>
                )}
                
                {trackingResult.resolution && trackingResult.resolution.resolvedAt && (
                  <div className="resolution-info">
                    <h5>Resolution:</h5>
                    <p>{trackingResult.resolution.resolutionNotes}</p>
                    <small>Resolved on: {new Date(trackingResult.resolution.resolvedAt).toLocaleDateString()}</small>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ComplaintCards;