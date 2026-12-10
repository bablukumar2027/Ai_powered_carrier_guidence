import React, { useState, useEffect } from 'react';
import './SchoolChange.css';

const SchoolChange = () => {
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [formData, setFormData] = useState({
    oldSchool: '',
    newSchool: '',
    reason: '',
    academicYear: new Date().getFullYear() + '-' + (new Date().getFullYear() + 1)
  });
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [existingRequest, setExistingRequest] = useState(null);
  const [showWithdrawConfirm, setShowWithdrawConfirm] = useState(false);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) {
          window.location.href = 'https://carrier-1-9qft.onrender.com/';
          return;
        }

        const response = await fetch('https://carrier-1-9qft.onrender.com/api/auth/me', {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        });

        if (response.ok) {
          const userData = await response.json();
          setUser(userData.user);
          // Set old school from user data
          setFormData(prev => ({
            ...prev,
            oldSchool: userData.user.schoolCollege || userData.user.institutionName || ''
          }));
          
          // Check for existing requests
          await checkExistingRequests(token);
        } else {
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          window.location.href = 'https://carrier-ebon.vercel.app/';
        }
      } catch (error) {
        console.error('Auth check error:', error);
        window.location.href = 'https://carrier-ebon.vercel.app/';
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, []);

  const checkExistingRequests = async (token) => {
    try {
      const response = await fetch('https://carrier-1-9qft.onrender.com/api/student-requests/my-requests', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        const pendingRequests = data.requests?.filter(req => 
          ['pending', 'current_approved'].includes(req.status)
        );
        if (pendingRequests.length > 0) {
          setExistingRequest(pendingRequests[0]);
        }
      }
    } catch (error) {
      console.error('Error checking existing requests:', error);
    }
  };

  // --- EXACT FETCH LOGIC COPIED FROM SIGNUP.JS (Adapted for User Context) ---
  const fetchInstitutionSuggestions = async (query) => {
    try {
      // In Signup, we get type from dropdown. Here, we get it from the logged-in user.
      // If user.institutionType is "School", api becomes "schools". 
      // If "College", api becomes "colleges".
      const typeRaw = user?.institutionType || 'School'; 
      const institutionType = typeRaw.toLowerCase(); 
      const searchQuery = query.toLowerCase();
      
      console.log('Fetching suggestions for:', institutionType, 'with query:', searchQuery);
      
      // EXACT API CALL FROM SIGNUP
      const response = await fetch(`https://carrier-1-9qft.onrender.com/api/${institutionType}s/search?search=${encodeURIComponent(searchQuery)}`);
      const result = await response.json();
      
      console.log('API Response:', result);
      
      if (result.success && result.data) {
        const names = result.data.map(item => item.name).filter(name => 
          name.toLowerCase().includes(searchQuery)
        ).slice(0, 5);
        
        console.log('Processed suggestions:', names);
        setSuggestions(names);
        setShowSuggestions(true);
      } else {
        console.log('No success or data in response');
        setSuggestions([]);
        setShowSuggestions(false);
      }
    } catch (error) {
      console.error('Error fetching suggestions:', error);
      setSuggestions([]);
      setShowSuggestions(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    // Auto-fill institution name when transfer type changes
    if (name === 'transferType') {
      // Auto-fill based on user's current institution type
      // If user is in school and selects school, suggest different schools
      // If user is in school and selects college, suggest colleges
      // If user is in college and selects school, suggest schools
      // If user is in college and selects college, suggest different colleges
      
      let suggestedInstitution = '';
      
      if (user?.institutionType === 'School') {
        // Current user is in school
        if (value === 'School') {
          // School to School transfer - suggest different schools
          suggestedInstitution = 'oriental'; // Different from current
        } else {
          // School to College transfer - suggest popular colleges
          suggestedInstitution = 'LNCT';
        }
      } else if (user?.institutionType === 'College') {
        // Current user is in college
        if (value === 'College') {
          // College to College transfer - suggest different colleges
          suggestedInstitution = 'PSIT'; // Different from current
        } else {
          // College to School transfer - suggest popular schools
          suggestedInstitution = 'gyan main';
        }
      } else {
        // Default fallback
        const popularInstitutions = {
          'School': 'gyan main',
          'College': 'LNCT'
        };
        suggestedInstitution = popularInstitutions[value] || '';
      }
      
      setFormData(prev => ({
        ...prev,
        newSchool: suggestedInstitution,
        transferType: value
      }));
      // Clear suggestions when type changes
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    // Fetch suggestions when typing in 'newSchool'
    if (name === 'newSchool') {
      if (value.length > 0) {
        fetchInstitutionSuggestions(value);
      } else {
        setSuggestions([]);
        setShowSuggestions(false);
      }
    }
  };

  const handleSuggestionClick = (suggestion) => {
    console.log('Suggestion clicked:', suggestion);
    setFormData(prev => ({
      ...prev,
      newSchool: suggestion
    }));
    setSuggestions([]);
    setShowSuggestions(false);
  };

  const handleSuggestionMouseDown = (suggestion) => {
    // Prevent input blur from hiding suggestions before click completes
    handleSuggestionClick(suggestion);
  };

  const handleInputBlur = () => {
    // Hide suggestions after a small delay to allow click to register
    setTimeout(() => {
      setShowSuggestions(false);
    }, 200);
  };

  const validateForm = () => {
    if (!formData.oldSchool.trim()) {
      setError('Current school information is missing');
      return false;
    }
    if (!formData.newSchool.trim()) {
      setError('Please enter a new school/college');
      return false;
    }
    if (formData.oldSchool.toLowerCase() === formData.newSchool.toLowerCase()) {
      setError('New school cannot be the same as current school');
      return false;
    }
    if (!formData.reason.trim()) {
      setError('Please provide a reason for school change');
      return false;
    }
    if (!formData.academicYear.trim()) {
      setError('Academic year is required');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);

    try {
      const token = localStorage.getItem('token');
      const payload = {
        oldSchool: formData.oldSchool,
        newSchool: formData.newSchool,
        reason: formData.reason,
        academicYear: formData.academicYear,
        uniqueId: user.uniqueId,
        studentName: user.name,
        email: user.email
      };

      const response = await fetch('https://carrier-1-9qft.onrender.com/api/student-requests/school-change', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      const data = await response.json();

      if (response.ok) {
        setSuccess(`Transfer request submitted successfully! Your request to transfer from "${formData.oldSchool}" to "${formData.newSchool}" has been sent to both institutions for approval.`);
        // Set the existing request to show withdraw option
        setExistingRequest({
          _id: data.request?._id || data.data?._id,
          oldSchool: formData.oldSchool,
          newSchool: formData.newSchool,
          status: 'pending',
          requestedAt: new Date().toISOString()
        });
        setFormData(prev => ({
          ...prev,
          newSchool: '',
          reason: ''
        }));
        setShowSuggestions(false);
      } else {
        setError(data.message || 'Failed to submit request');
      }
    } catch (error) {
      console.error('Error submitting request:', error);
      setError('Network error. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleWithdrawRequest = async () => {
    if (!existingRequest) return;

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`https://carrier-1-9qft.onrender.com/api/student-requests/school-change/${existingRequest._id}/withdraw`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (response.ok) {
        setSuccess('Request withdrawn successfully! You can continue at your current institution.');
        setExistingRequest(null);
        setShowWithdrawConfirm(false);
      } else {
        setError(data.message || 'Failed to withdraw request');
      }
    } catch (error) {
      console.error('Error withdrawing request:', error);
      setError('Network error. Please try again.');
    }
  };

  if (loading) {
    return (
      <div className="school-change-loading">
        <div className="spinner"></div>
        <p>Loading your information...</p>
      </div>
    );
  }

  return (
    <div className="school-change-container">
      <div className="school-change-card">
        <div className="school-change-header">
          <h2>🏫 School/College Change Request</h2>
          <p>Request to transfer to a new institution</p>
        </div>

        {error && <div className="error-message">❌ {error}</div>}
        {success && <div className="success-message">✅ {success}</div>}

        {/* Existing Request Display */}
        {existingRequest && (
          <div className="existing-request-card" style={{
            backgroundColor: '#fef3c7',
            border: '1px solid #f59e0b',
            borderRadius: '8px',
            padding: '20px',
            marginBottom: '20px'
          }}>
            <h3 style={{ color: '#92400e', marginBottom: '15px' }}>⏳ Pending Transfer Request</h3>
            <div style={{ marginBottom: '15px' }}>
              <p><strong>From:</strong> {existingRequest.oldSchool}</p>
              <p><strong>To:</strong> {existingRequest.newSchool}</p>
              <p><strong>Status:</strong> <span style={{ 
                backgroundColor: '#fbbf24', 
                color: '#78350f', 
                padding: '2px 8px', 
                borderRadius: '4px',
                fontSize: '12px'
              }}>
                {existingRequest.status === 'pending' ? 'Pending Current School Approval' : 'Pending New School Approval'}
              </span></p>
              <p><strong>Requested:</strong> {new Date(existingRequest.requestedAt).toLocaleDateString()}</p>
            </div>
            
            {!showWithdrawConfirm ? (
              <button
                type="button"
                onClick={() => setShowWithdrawConfirm(true)}
                className="withdraw-btn"
                style={{
                  backgroundColor: '#ef4444',
                  color: 'white',
                  border: 'none',
                  padding: '10px 20px',
                  borderRadius: '5px',
                  cursor: 'pointer',
                  fontSize: '14px'
                }}
              >
                🔄 Withdraw Request
              </button>
            ) : (
              <div className="withdraw-confirm" style={{ marginTop: '15px' }}>
                <p style={{ color: '#991b1b', marginBottom: '10px' }}>
                  Are you sure you want to withdraw this request? You will continue at your current institution.
                </p>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <button
                    type="button"
                    onClick={handleWithdrawRequest}
                    className="confirm-withdraw-btn"
                    style={{
                      backgroundColor: '#dc2626',
                      color: 'white',
                      border: 'none',
                      padding: '8px 16px',
                      borderRadius: '5px',
                      cursor: 'pointer',
                      fontSize: '14px'
                    }}
                  >
                    ✅ Yes, Withdraw
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowWithdrawConfirm(false)}
                    className="cancel-withdraw-btn"
                    style={{
                      backgroundColor: '#6b7280',
                      color: 'white',
                      border: 'none',
                      padding: '8px 16px',
                      borderRadius: '5px',
                      cursor: 'pointer',
                      fontSize: '14px'
                    }}
                  >
                    ❌ Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {!existingRequest && (
          <form onSubmit={handleSubmit} className="school-change-form">
          {/* Current School Information */}
          <div className="form-group">
            <label>Current Institution</label>
            <input
              type="text"
              name="oldSchool"
              value={formData.oldSchool}
              disabled
              className="disabled-input"
            />
            <small>Your current institution (auto-filled)</small>
          </div>

          {/* New School with Suggestions */}
          <div className="form-group">
            <label htmlFor="newSchool">New Institution *</label>
            <div className="input-with-suggestions" style={{ position: 'relative' }}>
              <input
                type="text"
                id="newSchool"
                name="newSchool"
                value={formData.newSchool}
                onChange={handleInputChange}
                onBlur={handleInputBlur}
                onFocus={() => setShowSuggestions(true)}
                placeholder="Start typing to search institutions..."
                className="suggestion-input"
                autoComplete="off"
              />
              
              {/* Suggestions Dropdown - Styled like Signup */}
              {showSuggestions && suggestions.length > 0 && (
                <div className="suggestions-list" style={{
                  position: 'absolute',
                  top: '100%',
                  left: 0,
                  right: 0,
                  backgroundColor: 'white',
                  border: '1px solid #ddd',
                  borderRadius: '0 0 4px 4px',
                  boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
                  zIndex: 1000,
                  maxHeight: '200px',
                  overflowY: 'auto'
                }}>
                  {suggestions.map((suggestion, index) => (
                    <div
                      key={`${suggestion}-${index}`}
                      className="suggestion-item"
                      onClick={() => handleSuggestionClick(suggestion)}
                      onMouseDown={(e) => {
                        e.preventDefault();
                        handleSuggestionMouseDown(suggestion);
                      }}
                      style={{
                        padding: '12px 16px',
                        cursor: 'pointer',
                        borderBottom: '1px solid #eee',
                        userSelect: 'none',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px'
                      }}
                      onMouseEnter={(e) => e.target.style.backgroundColor = '#f8fafc'}
                      onMouseLeave={(e) => e.target.style.backgroundColor = 'white'}
                    >
                      {/* Icon based on type */}
                      <span style={{ fontSize: '16px' }}>
                        {user?.institutionType === 'College' ? '🎓' : '🏫'}
                      </span>
                      <span>{suggestion}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <small>Search and select your new institution</small>
          </div>

          {/* Academic Year */}
          <div className="form-group">
            <label htmlFor="academicYear">Academic Year *</label>
            <input
              type="text"
              id="academicYear"
              name="academicYear"
              value={formData.academicYear}
              onChange={handleInputChange}
              placeholder="e.g., 2024-2025"
            />
            <small>Academic year for the transfer</small>
          </div>

          {/* Reason for Change */}
          <div className="form-group">
            <label htmlFor="reason">Reason for Change *</label>
            <textarea
              id="reason"
              name="reason"
              value={formData.reason}
              onChange={handleInputChange}
              placeholder="Please explain why you want to change your institution..."
              rows="4"
            />
            <small>Provide detailed reason for your transfer request</small>
          </div>

          {/* Submit Button */}
          <div className="form-actions">
            <button
              type="submit"
              disabled={isSubmitting}
              className="submit-btn"
            >
              {isSubmitting ? (
                <><span className="spinner-small"></span> Submitting Request...</>
              ) : (
                '📤 Submit Change Request'
              )}
            </button>
          </div>
          </form>
        )}

        {/* Information Section */}
        <div className="info-section">
          <h3>📋 Process Information</h3>
          <div className="process-steps">
            <div className="step">
              <span className="step-number">1</span>
              <div className="step-content">
                <h4>Submit Request</h4>
                <p>Fill and submit this form with your new institution details</p>
              </div>
            </div>
            <div className="step">
              <span className="step-number">2</span>
              <div className="step-content">
                <h4>Current Institution Approval</h4>
                <p>Your current institution will review and approve your transfer request</p>
              </div>
            </div>
            <div className="step">
              <span className="step-number">3</span>
              <div className="step-content">
                <h4>New Institution Approval</h4>
                <p>After current institution approval, your request goes to the new institution</p>
              </div>
            </div>
            <div className="step">
              <span className="step-number">4</span>
              <div className="step-content">
                <h4>Transfer Complete</h4>
                <p>Once both institutions approve, your records will be transferred</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SchoolChange;
