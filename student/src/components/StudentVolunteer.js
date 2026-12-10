import React, { useState, useEffect } from "react";
import "./StudentVolunteer.css";
import { useAuth } from './AuthContext';

const StudentVolunteerForm = () => {
  const { user, token } = useAuth();
  const currentStudentId = user?.id || user?._id || user?.userId;

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    age: "",
    gender: "",
    college: "",
    course: "",
    skills: "",
    reason: "",
    daysAvailable: [],
    timeSlot: "",
  });

  const [volunteers, setVolunteers] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [activeTab, setActiveTab] = useState("form");
  const [loadingRequests, setLoadingRequests] = useState(true);

  // Fetch only current student's volunteer requests
  const fetchVolunteers = async () => {
    if (!currentStudentId) {
      console.log('No user logged in');
      setVolunteers([]);
      setLoadingRequests(false);
      return;
    }

    try {
      const headers = {
        'Content-Type': 'application/json',
      };
      
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      console.log('Fetching volunteer requests for student:', currentStudentId);
      
      // Use student-specific endpoint
      const res = await fetch(`https://carrier-1-9qft.onrender.com/api/volunteers/student/${currentStudentId}`, {
        headers: headers
      });
      
      if (res.ok) {
        const data = await res.json();
        setVolunteers(data.volunteers || []);
      } else {
        throw new Error('Failed to fetch from API');
      }
    } catch (err) {
      console.error("Failed to fetch volunteers:", err);
      // Fallback to localStorage with student ID filter
      const studentSpecificKey = `volunteerRequests_${currentStudentId}`;
      const savedVolunteers = localStorage.getItem(studentSpecificKey);
      if (savedVolunteers) {
        const volunteerData = JSON.parse(savedVolunteers);
        setVolunteers(volunteerData);
      } else {
        setVolunteers([]);
      }
    } finally {
      setLoadingRequests(false);
    }
  };

  useEffect(() => {
    fetchVolunteers();
  }, [currentStudentId, token]);

  // Save to localStorage with student-specific key
  useEffect(() => {
    if (volunteers.length > 0 && currentStudentId) {
      const studentSpecificKey = `volunteerRequests_${currentStudentId}`;
      localStorage.setItem(studentSpecificKey, JSON.stringify(volunteers));
    }
  }, [volunteers, currentStudentId]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleDaysChange = (e) => {
    const value = e.target.value;
    let updatedDays = [...formData.daysAvailable];

    if (updatedDays.includes(value)) {
      updatedDays = updatedDays.filter((day) => day !== value);
    } else {
      updatedDays.push(value);
    }

    setFormData({ ...formData, daysAvailable: updatedDays });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!currentStudentId) {
      alert('Please log in to submit a volunteer application');
      return;
    }
    
    setIsSubmitting(true);

    try {
      const volunteerData = {
        ...formData,
        studentId: currentStudentId,
        studentName: user?.name || formData.name,
        status: 'Pending'
      };

      const headers = {
        'Content-Type': 'application/json',
      };
      
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const res = await fetch("https://carrier-1-9qft.onrender.com/api/volunteers/apply", {
        method: "POST",
        headers: headers,
        body: JSON.stringify(volunteerData),
      });

      const data = await res.json();
      
      if (res.ok) {
        const newVolunteer = {
          _id: data.volunteer?._id || Date.now().toString(),
          ...volunteerData,
          submittedDate: new Date().toLocaleDateString(),
          submittedTime: new Date().toLocaleTimeString(),
          timestamp: new Date().toISOString()
        };
        
        setVolunteers(prev => [newVolunteer, ...prev]);
        alert(data.message || "Application submitted successfully!");
        
        // Reset form
        setFormData({
          name: "",
          email: "",
          phone: "",
          age: "",
          gender: "",
          college: "",
          course: "",
          skills: "",
          reason: "",
          daysAvailable: [],
          timeSlot: "",
        });
        setActiveTab("requests");
      } else {
        alert(data.message || "Failed to submit application");
      }
    } catch (err) {
      console.error("Error submitting volunteer:", err);
      // Even if API fails, save locally with studentId
      const newVolunteer = {
        _id: Date.now().toString(),
        ...formData,
        studentId: currentStudentId,
        studentName: user?.name || formData.name,
        status: 'pending',
        submittedDate: new Date().toLocaleDateString(),
        submittedTime: new Date().toLocaleTimeString(),
        timestamp: new Date().toISOString(),
        localSave: true
      };
      
      setVolunteers(prev => [newVolunteer, ...prev]);
      alert("Application saved locally. We'll sync with server when available.");
      setActiveTab("requests");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (volunteerId, isLocalSave = false) => {
    if (!window.confirm("Are you sure you want to delete this application?")) return;

    setDeletingId(volunteerId);

    try {
      if (!isLocalSave) {
        const headers = {
          'Content-Type': 'application/json',
        };
        
        if (token) {
          headers['Authorization'] = `Bearer ${token}`;
        }

        const res = await fetch(`https://carrier-1-9qft.onrender.com/api/volunteers/${volunteerId}`, {
          method: "DELETE",
          headers: headers
        });

        if (!res.ok) {
          throw new Error('Failed to delete from server');
        }
      }

      // Remove from local state
      setVolunteers(prev => prev.filter(volunteer => volunteer._id !== volunteerId));
      
      // Update localStorage
      const studentSpecificKey = `volunteerRequests_${currentStudentId}`;
      const updatedVolunteers = volunteers.filter(volunteer => volunteer._id !== volunteerId);
      if (updatedVolunteers.length > 0) {
        localStorage.setItem(studentSpecificKey, JSON.stringify(updatedVolunteers));
      } else {
        localStorage.removeItem(studentSpecificKey);
      }

    } catch (err) {
      console.error("Delete error:", err);
      alert("Failed to delete application");
    } finally {
      setDeletingId(null);
    }
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      pending: { class: 'status-pending', text: 'Pending', icon: '⏳' },
      approved: { class: 'status-accepted', text: 'Accepted', icon: '✅' },
      rejected: { class: 'status-rejected', text: 'Rejected', icon: '❌' },
      reviewed: { class: 'status-reviewed', text: 'Under Review', icon: '🔍' }
    };
    
    const config = statusConfig[status?.toLowerCase()] || statusConfig.pending;
    return (
      <span className={`status-badge ${config.class}`}>
        <span className="status-icon">{config.icon}</span>
        {config.text}
      </span>
    );
  };

  return (
    <div className="volunteer-container">
      {/* User Info Banner */}
      {currentStudentId && (
        <div className="user-info-banner">
          <h1>Student Volunteer Program</h1>
        <p>Join us in making a difference! Apply to become a volunteer today.</p>
        </div>
      )}

      <div className="volunteer-header">
        
        {!currentStudentId && (
          <div className="login-warning">
            ⚠️ Please log in to submit and view your volunteer applications
          </div>
        )}
      </div>

      {/* Navigation Tabs */}
      <div className="tabs-container">
        <button 
          className={`tab-button ${activeTab === "form" ? "active" : ""}`}
          onClick={() => setActiveTab("form")}
          disabled={!currentStudentId}
        >
          Apply Now
        </button>
        <button 
          className={`tab-button ${activeTab === "requests" ? "active" : ""}`}
          onClick={() => setActiveTab("requests")}
          disabled={!currentStudentId}
        >
          My Applications ({volunteers.length})
        </button>
      </div>

      {/* Form Section */}
      {activeTab === "form" && (
        <div className="form-section">
          <div className="form-card">
            <div className="form-header">
              <h2>Volunteer Application</h2>
              <p>Please fill out all the required information</p>
              {!currentStudentId && (
                <div className="form-warning">
                  🔒 Please log in to submit an application
                </div>
              )}
            </div>
            
            <form onSubmit={handleSubmit} className="volunteer-form">
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="name">Full Name *</label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    placeholder={user?.name ? `Logged in as: ${user.name}` : "Enter your full name"}
                    value={formData.name}
                    onChange={handleChange}
                    className="form-input"
                    required
                    disabled={!currentStudentId}
                  />
                </div>
                
                <div className="form-group">
                  <label htmlFor="email">Email Address *</label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    placeholder={user?.email ? `Logged in email: ${user.email}` : "Enter your email"}
                    value={formData.email}
                    onChange={handleChange}
                    className="form-input"
                    required
                    disabled={!currentStudentId}
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="phone">Phone Number *</label>
                  <input
                    type="text"
                    id="phone"
                    name="phone"
                    placeholder="Enter your phone number"
                    value={formData.phone}
                    onChange={handleChange}
                    className="form-input"
                    required
                    disabled={!currentStudentId}
                  />
                </div>
                
                <div className="form-group">
                  <label htmlFor="age">Age *</label>
                  <input
                    type="number"
                    id="age"
                    name="age"
                    placeholder="Your age"
                    value={formData.age}
                    onChange={handleChange}
                    className="form-input"
                    required
                    disabled={!currentStudentId}
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="gender">Gender *</label>
                  <select
                    id="gender"
                    name="gender"
                    value={formData.gender}
                    className="form-input"
                    onChange={handleChange}
                    required
                    disabled={!currentStudentId}
                  >
                    <option value="">Select Gender</option>
                    <option>Male</option>
                    <option>Female</option>
                    <option>Other</option>
                    <option>Prefer not to say</option>
                  </select>
                </div>
                
                <div className="form-group">
                  <label htmlFor="timeSlot">Preferred Time Slot</label>
                  <select
                    id="timeSlot"
                    name="timeSlot"
                    value={formData.timeSlot}
                    onChange={handleChange}
                    className="form-input"
                    disabled={!currentStudentId}
                  >
                    <option value="">Select Time Slot</option>
                    <option>Morning (9 AM - 12 PM)</option>
                    <option>Afternoon (1 PM - 5 PM)</option>
                    <option>Evening (6 PM - 9 PM)</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="college">College/University</label>
                <input
                  type="text"
                  id="college"
                  name="college"
                  placeholder="Enter your college name"
                  value={formData.college}
                  onChange={handleChange}
                  className="form-input"
                  disabled={!currentStudentId}
                />
              </div>

              <div className="form-group">
                <label htmlFor="course">Course / Program</label>
                <input
                  type="text"
                  id="course"
                  name="course"
                  placeholder="Enter your course or program"
                  value={formData.course}
                  onChange={handleChange}
                  className="form-input"
                  disabled={!currentStudentId}
                />
              </div>

              <div className="form-group">
                <label htmlFor="skills">Your Skills & Interests</label>
                <textarea
                  id="skills"
                  name="skills"
                  placeholder="List your skills, hobbies, or areas of interest..."
                  value={formData.skills}
                  onChange={handleChange}
                  className="form-textarea"
                  rows="3"
                  disabled={!currentStudentId}
                />
              </div>

              <div className="form-group">
                <label htmlFor="reason">Why do you want to volunteer? *</label>
                <textarea
                  id="reason"
                  name="reason"
                  placeholder="Tell us about your motivation to volunteer..."
                  value={formData.reason}
                  onChange={handleChange}
                  className="form-textarea"
                  rows="4"
                  required
                  disabled={!currentStudentId}
                />
              </div>

              <div className="form-group">
                <label className="days-label">Days Available *</label>
                <div className="days-container">
                  {["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"].map((day) => (
                    <label key={day} className="day-checkbox">
                      <input
                        type="checkbox"
                        value={day.slice(0, 3)}
                        checked={formData.daysAvailable.includes(day.slice(0, 3))}
                        onChange={handleDaysChange}
                        disabled={!currentStudentId}
                      />
                      <span className="checkmark">{day.slice(0, 3)}</span>
                    </label>
                  ))}
                </div>
              </div>

              <button 
                type="submit" 
                className={`submit-button ${isSubmitting ? "submitting" : ""} ${!currentStudentId ? "disabled" : ""}`}
                disabled={isSubmitting || !currentStudentId}
              >
                {isSubmitting ? (
                  <>
                    <span className="spinner"></span>
                    Submitting...
                  </>
                ) : !currentStudentId ? (
                  <>
                    <span className="button-icon">🔒</span>
                    Please Log In to Submit
                  </>
                ) : (
                  "Submit Application"
                )}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Volunteer Requests Section */}
      {activeTab === "requests" && (
        <div className="requests-section">
          <h2 className="requests-title">
            {currentStudentId ? 'My Volunteer Applications' : 'Volunteer Applications'}
          </h2>
          
          {!currentStudentId ? (
            <div className="empty-state">
              <div className="empty-icon">🔒</div>
              <h3>Authentication Required</h3>
              <p>Please log in to view your volunteer applications</p>
            </div>
          ) : loadingRequests ? (
            <div className="empty-state">
              <div className="spinner"></div>
              <h3>Loading Your Applications...</h3>
            </div>
          ) : volunteers.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">📝</div>
              <h3>No Applications Yet</h3>
              <p>You haven't submitted any volunteer applications. Start by filling out the application form!</p>
              <button 
                className="primary-button"
                onClick={() => setActiveTab("form")}
              >
                Apply Now
              </button>
            </div>
          ) : (
            <div className="volunteers-grid">
              {volunteers.map((volunteer) => (
                <div 
                  className="volunteer-card" 
                  key={volunteer._id}
                >
                  <div className="card-header">
                    <h3>{volunteer.name}</h3>
                    {getStatusBadge(volunteer.status)}
                  </div>
                  
                  <div className="card-content">
                    <div className="info-row">
                      <span className="info-label">Email:</span>
                      <span className="info-value">{volunteer.email}</span>
                    </div>
                    <div className="info-row">
                      <span className="info-label">Phone:</span>
                      <span className="info-value">{volunteer.phone}</span>
                    </div>
                    <div className="info-row">
                      <span className="info-label">Age:</span>
                      <span className="info-value">{volunteer.age}</span>
                    </div>
                    <div className="info-row">
                      <span className="info-label">Gender:</span>
                      <span className="info-value">{volunteer.gender}</span>
                    </div>
                    <div className="info-row">
                      <span className="info-label">College:</span>
                      <span className="info-value">{volunteer.college || "Not specified"}</span>
                    </div>
                    <div className="info-row">
                      <span className="info-label">Course:</span>
                      <span className="info-value">{volunteer.course || "Not specified"}</span>
                    </div>
                    <div className="info-row">
                      <span className="info-label">Skills:</span>
                      <span className="info-value">{volunteer.skills || "Not specified"}</span>
                    </div>
                    <div className="info-row">
                      <span className="info-label">Motivation:</span>
                      <span className="info-value truncated">{volunteer.reason}</span>
                    </div>
                    <div className="info-row">
                      <span className="info-label">Available Days:</span>
                      <span className="info-value days">
                        {volunteer.daysAvailable?.join(", ") || "Not specified"}
                      </span>
                    </div>
                    <div className="info-row">
                      <span className="info-label">Time Slot:</span>
                      <span className="info-value">{volunteer.timeSlot || "Not specified"}</span>
                    </div>
                    <div className="info-row">
                      <span className="info-label">Submitted:</span>
                      <span className="info-value">
                        {volunteer.submittedDate} at {volunteer.submittedTime}
                        {volunteer.localSave && <span className="local-badge"> (Local)</span>}
                      </span>
                    </div>
                  </div>
                  
                  <div className="card-actions">
                    <button
                      className="delete-button"
                      onClick={() => handleDelete(volunteer._id, volunteer.localSave)}
                      disabled={deletingId === volunteer._id}
                    >
                      {deletingId === volunteer._id ? (
                        <>
                          <span className="spinner small"></span>
                          Deleting...
                        </>
                      ) : (
                        "Delete Application"
                      )}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default StudentVolunteerForm;
