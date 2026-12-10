import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Edit, Save, X, QrCode, Download } from 'lucide-react';
import QRCode from 'qrcode';
import API_BASE_URL from '../api/config.js';
import './Profile.css';

const Profile = () => {
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editedUser, setEditedUser] = useState({});
  const [qrCodeUrl, setQrCodeUrl] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [showDashboard, setShowDashboard] = useState(false);
  const [attendanceData, setAttendanceData] = useState([]);
  const [behaviorScore, setBehaviorScore] = useState(0);
  const [alerts, setAlerts] = useState([]);
  
  const navigate = useNavigate();
  useEffect(() => {
    fetchUserData();
    // Removed fetchAllSchools() to fix 404 error
  }, [navigate]);

  useEffect(() => {
    if (user) {
      generateQRCode();
      generateMockData(user);
    }
  }, [user]);

  const fetchUserData = async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate('/');
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/me`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (response.ok) {
        const userData = await response.json();
        setUser(userData.user);
        setEditedUser(userData.user);
      } else {
        localStorage.removeItem("token");
        navigate('/');
      }
    } catch (error) {
      console.error("Error fetching user data:", error);
    } finally {
      setLoading(false);
    }
  };

  const generateQRCode = async () => {
    if (!user) return;
    try {
      const studentData = {
        name: user.name || 'N/A',
        class: user.currentClass || 'Not specified',
        school: user.schoolCollege || 'Not specified',
        gender: user.gender || 'Not specified',
        id: user.aadharAbcId || 'N/A'
      };
      const encodedData = btoa(JSON.stringify(studentData));
      const qrUrl = `https://carrier-student.vercel.app/qr-profile.html?data=${encodedData}`;
      const url = await QRCode.toDataURL(qrUrl, {
        width: 200, margin: 2, color: { dark: '#000000', light: '#ffffff' }, errorCorrectionLevel: 'M'
      });
      setQrCodeUrl(url);
    } catch (error) { console.error('Error generating QR code:', error); }
  };

  const generateMockData = (userData) => {
    // Generate mock attendance data for last 30 days
    const attendance = [];
    const today = new Date();
    for (let i = 29; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const isPresent = Math.random() > 0.2; // 80% attendance rate
      attendance.push({
        date: date.toLocaleDateString('en', { month: 'short', day: 'numeric' }),
        present: isPresent ? 1 : 0,
        status: isPresent ? 'Present' : 'Absent'
      });
    }
    setAttendanceData(attendance);

    // Set behavior score from user data or generate mock
    const score = userData.behaviorScore || Math.floor(Math.random() * 4) + 7; // 7-10 range
    setBehaviorScore(score);

    // Generate alerts based on data
    const mockAlerts = [];
    const presentDays = attendance.filter(d => d.present).length;
    const attendancePercentage = (presentDays / 30) * 100;

    if (attendancePercentage < 75) {
      mockAlerts.push({
        type: 'warning',
        message: `Your attendance is ${attendancePercentage.toFixed(1)}%. Maintain minimum 75% attendance.`
      });
    } else {
      mockAlerts.push({
        type: 'success',
        message: `Great! Your attendance is ${attendancePercentage.toFixed(1)}%. Keep it up!`
      });
    }

    if (score >= 8) {
      mockAlerts.push({
        type: 'success',
        message: 'Excellent behavior! Your conduct has been outstanding this month.'
      });
    } else if (score < 6) {
      mockAlerts.push({
        type: 'warning',
        message: 'Focus on improving behavior. Your teachers are here to help.'
      });
    }

    // Weekly comparison
    const lastWeekPresent = attendance.slice(0, 7).filter(d => d.present).length;
    const prevWeekPresent = attendance.slice(7, 14).filter(d => d.present).length;
    
    if (lastWeekPresent < prevWeekPresent) {
      const drop = ((prevWeekPresent - lastWeekPresent) / 7) * 100;
      mockAlerts.push({
        type: 'warning',
        message: `Your attendance dropped by ${drop.toFixed(0)}% last week. Try to be more regular.`
      });
    } else if (lastWeekPresent > prevWeekPresent) {
      mockAlerts.push({
        type: 'success',
        message: 'Your attendance improved last week! Keep up the good work.'
      });
    }

    setAlerts(mockAlerts);
  };

  const getAttendanceStats = () => {
    const present = attendanceData.filter(d => d.present).length;
    const absent = attendanceData.length - present;
    const percentage = attendanceData.length > 0 ? (present / attendanceData.length) * 100 : 0;
    return { present, absent, percentage };
  };

  const getBehaviorColor = (score) => {
    if (score >= 8) return '#10b981'; // green
    if (score >= 6) return '#f59e0b'; // yellow
    return '#ef4444'; // red
  };

  const getBehaviorLabel = (score) => {
    if (score >= 8) return 'Excellent';
    if (score >= 6) return 'Good';
    if (score >= 4) return 'Average';
    return 'Needs Improvement';
  };

  const handleEdit = () => {
    setIsEditing(true);
  };

  const handleSave = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/api/auth/update-profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(editedUser),
      });

      if (response.ok) {
        setUser(editedUser);
        setIsEditing(false);
        generateQRCode(editedUser);
        setSuccessMessage('Profile updated successfully!');
        setTimeout(() => setSuccessMessage(''), 3000);
      } else {
        alert('Failed to update profile');
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      alert('Error updating profile');
    }
  };

  const handleCancel = () => {
    setEditedUser(user);
    setIsEditing(false);
  };

  const handleInputChange = (field, value) => {
    setEditedUser(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleShowDashboard = () => {
    setShowDashboard(true);
  };

  const handleHideDashboard = () => {
    setShowDashboard(false);
  };

  const downloadQRCode = () => {
    const link = document.createElement('a');
    link.download = `${user.name || 'student'}-qrcode.png`;
    link.href = qrCodeUrl;
    link.click();
  };

  const testQRCode = () => {
    const studentData = {
      name: user.name || 'N/A',
      class: user.currentClass || 'Not specified',
      school: user.schoolCollege || 'Not specified',
      gender: user.gender || 'Not specified',
      id: user.aadharAbcId || 'N/A'
    };
    const encodedData = btoa(JSON.stringify(studentData));
    window.open(`https://carrier-student.vercel.app/qr-profile.html?data=${encodedData}`, '_blank');
  };



  if (loading) {
    return (
      <div className="profile-page">
        <div className="loading-container">
          <div className="loading-spinner">Loading profile...</div>
        </div>
      </div>
    );
  }

  const stats = getAttendanceStats();

  return (
    <div className="profile-page">
      {/* QR Code Section at Top */}
      <div className="qr-section-top">
        <h2 className="qr-title-main"><QrCode size={24} /> Your Unique QR Code</h2>
        <div className="qr-code-container-top">
          {qrCodeUrl ? (
            <>
              <img src={qrCodeUrl} alt="Student QR Code" className="qr-code-image-top" />
              <div className="qr-buttons-top">
                <button onClick={testQRCode} className="test-qr-btn"><QrCode size={16} /> Test</button>
                <button onClick={downloadQRCode} className="download-qr-btn"><Download size={16} /> Download</button>
              </div>
            </>
          ) : (<div className="qr-loading">Generating QR...</div>)}
        </div>
        <p className="qr-description-top">Scan to view basic student details</p>
      </div>

      {/* Registration Form Section */}
      <div className="registration-form-section">
        <div className="form-header">
          <h2>Student Information</h2>
          <p>Your registration details</p>
        </div>
        
        <div className="form-grid">
          <div className="form-group">
            <label>Full Name</label>
            {isEditing ? (
              <input 
                type="text" 
                value={editedUser.name || ''} 
                onChange={(e) => handleInputChange('name', e.target.value)}
                className="form-input"
              />
            ) : (
              <div className="form-value">{user.name || 'Not provided'}</div>
            )}
          </div>

          <div className="form-group">
            <label>Email Address</label>
            <div className="form-value">{user.email || 'Not provided'}</div>
          </div>

          <div className="form-group">
            <label>Phone Number</label>
            {isEditing ? (
              <input 
                type="tel" 
                value={editedUser.phone || ''} 
                onChange={(e) => handleInputChange('phone', e.target.value)}
                className="form-input"
              />
            ) : (
              <div className="form-value">{user.phone || 'Not provided'}</div>
            )}
          </div>

          <div className="form-group">
            <label>Current Class</label>
            {isEditing ? (
              <select 
                value={editedUser.currentClass || ''} 
                onChange={(e) => handleInputChange('currentClass', e.target.value)}
                className="form-input"
              >
                <option value="">Select Class</option>
                <option value="Class 10">Class 10</option>
                <option value="Class 11">Class 11</option>
                <option value="Class 12">Class 12</option>
                <option value="Graduation">Graduation</option>
                <option value="Post Graduation">Post Graduation</option>
              </select>
            ) : (
              <div className="form-value">{user.currentClass || 'Not provided'}</div>
            )}
          </div>

          <div className="form-group">
            <label>School/College</label>
            {isEditing ? (
              <input 
                type="text" 
                value={editedUser.schoolCollege || ''} 
                onChange={(e) => handleInputChange('schoolCollege', e.target.value)}
                className="form-input"
              />
            ) : (
              <div className="form-value">{user.schoolCollege || 'Not provided'}</div>
            )}
          </div>

          <div className="form-group">
            <label>Gender</label>
            {isEditing ? (
              <select 
                value={editedUser.gender || ''} 
                onChange={(e) => handleInputChange('gender', e.target.value)}
                className="form-input"
              >
                <option value="">Select Gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            ) : (
              <div className="form-value">{user.gender || 'Not provided'}</div>
            )}
          </div>

          <div className="form-group">
            <label>APAAR/ABC ID</label>
            <div className="form-value">{user.aadharAbcId || 'Not provided'}</div>
          </div>

          <div className="form-group">
            <label>Date of Birth</label>
            {isEditing ? (
              <input 
                type="date" 
                value={editedUser.dob || ''} 
                onChange={(e) => handleInputChange('dob', e.target.value)}
                className="form-input"
              />
            ) : (
              <div className="form-value">{user.dob || 'Not provided'}</div>
            )}
          </div>
        </div>

        {isEditing && <div className="edit-notice-form">✏️ Editing mode enabled. APAAR/ABC ID cannot be changed.</div>}

        <div className="form-actions">
          {isEditing ? (
            <div className="edit-actions-form">
              <button onClick={handleSave} className="save-btn"><Save size={18} /> Save Changes</button>
              <button onClick={handleCancel} className="cancel-btn"><X size={18} /> Cancel</button>
            </div>
          ) : (
            <button onClick={handleEdit} className="edit-button-form"><Edit size={18} /> Edit Profile</button>
          )}
        </div>
        
        {successMessage && <div className="success-message"><h4>✅ {successMessage}</h4></div>}
      </div>

      {/* School Change Card */}
      <div className="school-change-card">
        <div className="card-header">
          <h3>🏫 School/College Change Request</h3>
          <p>Request transfer to a new institution</p>
        </div>
        <div className="card-content">
          <div className="school-info">
            <div className="current-school">
              <label>Current Institution</label>
              <div className="school-value">{user.schoolCollege || 'Not specified'}</div>
            </div>
          </div>
          <button 
            onClick={() => navigate('/school-change')} 
            className="school-change-btn"
          >
            Request Transfer
          </button>
        </div>
      </div>

      {/* Dashboard Modal/Section */}
      {showDashboard && (
        <div className="dashboard-overlay">
          <div className="dashboard-modal">
            <div className="dashboard-header">
              <button onClick={handleHideDashboard} className="close-dashboard-btn">×</button>
              <h1>Student Dashboard</h1>
              <p>Welcome to {user.institutionName || user.schoolCollege || 'Your Institution'}, {user.name || 'Student'}!</p>
            </div>

            {/* 3 Main Components */}
            <div className="main-components">
              {/* Attendance Chart */}
              <div className="component-card attendance-component">
                <div className="component-header">
                  <h2>📊 Last 30 Days Attendance</h2>
                </div>
                <div className="attendance-stats">
                  <div className="stat-box">
                    <span className="stat-number">{stats.present}</span>
                    <span className="stat-label">Present</span>
                  </div>
                  <div className="stat-box">
                    <span className="stat-number">{stats.absent}</span>
                    <span className="stat-label">Absent</span>
                  </div>
                  <div className="stat-box">
                    <span className="stat-number">{stats.percentage.toFixed(1)}%</span>
                    <span className="stat-label">Attendance</span>
                  </div>
                </div>
              </div>

              {/* Behavior Indicator */}
              <div className="component-card behavior-component">
                <div className="component-header">
                  <h2>🎯 Behavior Indicator</h2>
                </div>
                <div className="behavior-content">
                  <div className="score-display">
                    <div className="score-circle" style={{ borderColor: getBehaviorColor(behaviorScore) }}>
                      <span className="score-number" style={{ color: getBehaviorColor(behaviorScore) }}>
                        {behaviorScore}
                      </span>
                      <span className="score-max">/10</span>
                    </div>
                    <div className="behavior-details">
                      <h3 style={{ color: getBehaviorColor(behaviorScore) }}>
                        {getBehaviorLabel(behaviorScore)}
                      </h3>
                      <div className="progress-bar">
                        <div 
                          className="progress-fill" 
                          style={{ 
                            width: `${(behaviorScore / 10) * 100}%`,
                            backgroundColor: getBehaviorColor(behaviorScore)
                          }}
                        ></div>
                      </div>
                    </div>
                  </div>
                  <div className="behavior-insights">
                    <div className="insight-item">
                      <span className="insight-icon">📈</span>
                      <span>Weekly improvement: +{Math.floor(Math.random() * 3) + 1} points</span>
                    </div>
                    <div className="insight-item">
                      <span className="insight-icon">⭐</span>
                      <span>Class ranking: Top {Math.floor(Math.random() * 20) + 10}%</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Alerts and Insights */}
              <div className="component-card alerts-component">
                <div className="component-header">
                  <h2>🔔 Alerts & Insights</h2>
                </div>
                <div className="alerts-content">
                  {alerts.length > 0 ? (
                    alerts.map((alert, index) => (
                      <div key={index} className={`alert-item ${alert.type}`}>
                        <span className="alert-icon">
                          {alert.type === 'success' ? '✅' : '⚠️'}
                        </span>
                        <span className="alert-message">{alert.message}</span>
                      </div>
                    ))
                  ) : (
                    <div className="no-alerts">
                      <span className="no-alerts-icon">🎉</span>
                      <p>Great job! No alerts at the moment.</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Profile;
