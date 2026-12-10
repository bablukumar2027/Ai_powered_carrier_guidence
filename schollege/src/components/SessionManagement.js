import React, { useState, useEffect } from 'react';
import './SessionManagement.css';

const SessionManagement = () => {
  const [activeTab, setActiveTab] = useState('promotion');
  const [sessionSummary, setSessionSummary] = useState(null);
  const [students, setStudents] = useState([]);
  const [selectedClass, setSelectedClass] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [loading, setLoading] = useState(false);
  const [promotionModal, setPromotionModal] = useState(false);
  const [promotionResults, setPromotionResults] = useState(null);

  // Fetch session summary
  const fetchSessionSummary = async () => {
    try {
      const response = await fetch('/api/session/summary', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      const data = await response.json();

      if (data.success) {
        setSessionSummary(data.summary);
      }
    } catch (err) {
      console.error('Error fetching session summary:', err);
    }
  };

  // Fetch students by class and status
  const fetchStudents = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (selectedClass) params.append('className', selectedClass);
      if (selectedStatus) params.append('status', selectedStatus);

      const response = await fetch(`/api/session/students?${params}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      const data = await response.json();

      if (data.success) {
        setStudents(data.students);
      }
    } catch (err) {
      console.error('Error fetching students:', err);
    } finally {
      setLoading(false);
    }
  };

  // Perform end of year promotion
  const performPromotion = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/session/end-year-promotion', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({})
      });

      const data = await response.json();

      if (data.success) {
        setPromotionResults(data.summary);
        setPromotionModal(true);
        fetchSessionSummary();
        fetchStudents();
      }
    } catch (err) {
      console.error('Error performing promotion:', err);
    } finally {
      setLoading(false);
    }
  };

  // Update student status
  const updateStudentStatus = async (studentId, newStatus, newClass) => {
    try {
      const response = await fetch(`/api/session/student/${studentId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          newStatus,
          newClass,
          remarks: 'Manual status update'
        })
      });

      const data = await response.json();

      if (data.success) {
        fetchStudents();
        fetchSessionSummary();
        alert('Student status updated successfully');
      }
    } catch (err) {
      console.error('Error updating student status:', err);
      alert('Error updating student status');
    }
  };

  useEffect(() => {
    fetchSessionSummary();
  }, []);

  useEffect(() => {
    if (activeTab === 'students') {
      fetchStudents();
    }
  }, [activeTab, selectedClass, selectedStatus]);

  const getStatusColor = (status) => {
    const colors = {
      'active': '#27ae60',
      'promoted': '#3498db',
      'repeater': '#f39c12',
      'waiting': '#e67e22',
      'passed-out': '#9b59b6',
      'transferred': '#e74c3c',
      'dropout': '#c0392b'
    };
    return colors[status] || '#95a5a6';
  };

  return (
    <div className="session-management">
      <div className="session-header">
        <h2>Session Management</h2>
        <p>Manage student promotions, class upgrades, and academic sessions</p>
      </div>

      {/* Tabs */}
      <div className="tabs">
        <button
          className={activeTab === 'promotion' ? 'active' : ''}
          onClick={() => setActiveTab('promotion')}
        >
          Promotion Overview
        </button>
        <button
          className={activeTab === 'students' ? 'active' : ''}
          onClick={() => setActiveTab('students')}
        >
          Student Management
        </button>
        <button
          className={activeTab === 'dropouts' ? 'active' : ''}
          onClick={() => setActiveTab('dropouts')}
        >
          Dropout Tracking
        </button>
      </div>

      {/* Promotion Overview Tab */}
      {activeTab === 'promotion' && sessionSummary && (
        <div className="promotion-overview">
          <div className="summary-cards">
            <div className="summary-card">
              <h3>Total Students</h3>
              <div className="card-value">{sessionSummary.totalStudents}</div>
            </div>
            <div className="summary-card">
              <h3>Active Students</h3>
              <div className="card-value">{sessionSummary.activeStudents}</div>
            </div>
            <div className="summary-card">
              <h3>Promoted</h3>
              <div className="card-value">{sessionSummary.promoted}</div>
            </div>
            <div className="summary-card">
              <h3>Repeaters</h3>
              <div className="card-value">{sessionSummary.repeaters}</div>
            </div>
            <div className="summary-card">
              <h3>Waiting</h3>
              <div className="card-value">{sessionSummary.waiting}</div>
            </div>
            <div className="summary-card">
              <h3>Passed Out</h3>
              <div className="card-value">{sessionSummary.passedOut}</div>
            </div>
          </div>

          <div className="class-breakdown">
            <h3>Class-wise Breakdown</h3>
            <div className="class-cards">
              {Object.entries(sessionSummary.classWiseBreakdown).map(([className, data]) => (
                <div key={className} className="class-card">
                  <h4>Class {className}</h4>
                  <div className="class-stats">
                    <div className="stat">
                      <span>Total:</span>
                      <span>{data.total}</span>
                    </div>
                    <div className="stat">
                      <span>Active:</span>
                      <span>{data.active}</span>
                    </div>
                    <div className="stat">
                      <span>Promoted:</span>
                      <span>{data.promoted}</span>
                    </div>
                    <div className="stat">
                      <span>Repeaters:</span>
                      <span>{data.repeaters}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="promotion-actions">
            <button
              onClick={performPromotion}
              disabled={loading}
              className="promotion-btn"
            >
              {loading ? 'Processing...' : 'Perform End of Year Promotion'}
            </button>
          </div>
        </div>
      )}

      {/* Student Management Tab */}
      {activeTab === 'students' && (
        <div className="student-management">
          <div className="filters">
            <div className="filter-group">
              <label>Class:</label>
              <select value={selectedClass} onChange={(e) => setSelectedClass(e.target.value)}>
                <option value="">All Classes</option>
                <option value="1">Class 1</option>
                <option value="2">Class 2</option>
                <option value="3">Class 3</option>
                <option value="4">Class 4</option>
                <option value="5">Class 5</option>
                <option value="6">Class 6</option>
                <option value="7">Class 7</option>
                <option value="8">Class 8</option>
                <option value="9">Class 9</option>
                <option value="10">Class 10</option>
                <option value="11">Class 11</option>
                <option value="12">Class 12</option>
              </select>
            </div>

            <div className="filter-group">
              <label>Status:</label>
              <select value={selectedStatus} onChange={(e) => setSelectedStatus(e.target.value)}>
                <option value="">All Status</option>
                <option value="active">Active</option>
                <option value="promoted">Promoted</option>
                <option value="repeater">Repeater</option>
                <option value="waiting">Waiting</option>
                <option value="passed-out">Passed Out</option>
                <option value="transferred">Transferred</option>
                <option value="dropout">Dropout</option>
              </select>
            </div>

            <button onClick={fetchStudents} disabled={loading}>
              {loading ? 'Loading...' : 'Refresh'}
            </button>
          </div>

          <div className="students-table">
            {students.length === 0 ? (
              <p>No students found</p>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Unique ID</th>
                    <th>Class</th>
                    <th>Status</th>
                    <th>Attendance</th>
                    <th>Behavior</th>
                    <th>TC Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((student) => (
                    <tr key={student._id}>
                      <td>{student.name}</td>
                      <td>{student.uniqueId}</td>
                      <td>{student.class}</td>
                      <td>
                        <span
                          className="status-badge"
                          style={{ backgroundColor: getStatusColor(student.status) }}
                        >
                          {student.status}
                        </span>
                      </td>
                      <td>{student.attendancePercentage}%</td>
                      <td>{student.behaviorScore}/10</td>
                      <td>
                        {student.tcIssued ? (
                          <span className="tc-issued">Issued</span>
                        ) : (
                          <span className="tc-not-issued">Not Issued</span>
                        )}
                      </td>
                      <td>
                        <select
                          onChange={(e) => {
                            const [newStatus, newClass] = e.target.value.split(':');
                            updateStudentStatus(student._id, newStatus, newClass || student.class);
                          }}
                          defaultValue=""
                        >
                          <option value="" disabled>Update Status</option>
                          <option value="active">Active</option>
                          <option value="promoted">Promoted</option>
                          <option value="repeater">Repeater</option>
                          <option value="waiting">Waiting</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {/* Dropout Tracking Tab */}
      {activeTab === 'dropouts' && (
        <DropoutTracking />
      )}

      {/* Promotion Results Modal */}
      {promotionModal && promotionResults && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>Promotion Results</h3>
            <div className="promotion-results">
              <div className="result-item">
                <span>Total Processed:</span>
                <span>{promotionResults.totalProcessed}</span>
              </div>
              <div className="result-item">
                <span>Promoted:</span>
                <span className="success">{promotionResults.promoted}</span>
              </div>
              <div className="result-item">
                <span>Repeaters:</span>
                <span className="warning">{promotionResults.repeaters}</span>
              </div>
              <div className="result-item">
                <span>Waiting:</span>
                <span className="info">{promotionResults.waiting}</span>
              </div>
              <div className="result-item">
                <span>Class 12 Passed Out:</span>
                <span className="success">{promotionResults.class12PassedOut}</span>
              </div>
            </div>
            <button onClick={() => setPromotionModal(false)}>Close</button>
          </div>
        </div>
      )}
    </div>
  );
};

// Dropout Tracking Component
const DropoutTracking = () => {
  const [dropoutData, setDropoutData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [selectedStudents, setSelectedStudents] = useState([]);

  const detectDropouts = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/dropout/detect', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      const data = await response.json();

      if (data.success) {
        setDropoutData(data);
      }
    } catch (err) {
      console.error('Error detecting dropouts:', err);
    } finally {
      setLoading(false);
    }
  };

  const markAsDropout = async () => {
    if (selectedStudents.length === 0) {
      alert('Please select students to mark as dropout');
      return;
    }

    try {
      const response = await fetch('/api/dropout/mark', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          studentIds: selectedStudents,
          remarks: 'Marked as dropout by counsellor'
        })
      });

      const data = await response.json();

      if (data.success) {
        alert(`Successfully marked ${data.summary.successful} students as dropout`);
        setSelectedStudents([]);
        detectDropouts();
      }
    } catch (err) {
      console.error('Error marking dropouts:', err);
    }
  };

  useEffect(() => {
    detectDropouts();
  }, []);

  if (!dropoutData) {
    return <div className="loading">Loading dropout data...</div>;
  }

  return (
    <div className="dropout-tracking">
      <div className="dropout-summary">
        <h3>Dropout Summary</h3>
        <div className="summary-stats">
          <div className="stat-card">
            <h4>Total Active Students</h4>
            <p>{dropoutData.summary.totalActiveStudents}</p>
          </div>
          <div className="stat-card">
            <h4>New Admissions (15 days)</h4>
            <p>{dropoutData.summary.newAdmissions}</p>
          </div>
          <div className="stat-card">
            <h4>Potential Dropouts</h4>
            <p className="warning">{dropoutData.summary.potentialDropouts}</p>
          </div>
          <div className="stat-card">
            <h4>Dropout Rate</h4>
            <p className="danger">{dropoutData.summary.dropoutRate}%</p>
          </div>
        </div>
      </div>

      <div className="dropout-actions">
        <button onClick={detectDropouts} disabled={loading}>
          {loading ? 'Detecting...' : 'Refresh Detection'}
        </button>
        <button
          onClick={markAsDropout}
          disabled={selectedStudents.length === 0}
          className="danger-btn"
        >
          Mark Selected as Dropout ({selectedStudents.length})
        </button>
      </div>

      {/* New Admissions */}
      {dropoutData.newAdmissions.length > 0 && (
        <div className="new-admissions">
          <h3>New Admissions (Last 15 Days)</h3>
          <div className="admissions-list">
            {dropoutData.newAdmissions.map((student) => (
              <div key={student.studentId} className="admission-card">
                <h4>{student.name}</h4>
                <p>Unique ID: {student.uniqueId}</p>
                <p>Class: {student.class}</p>
                <p>Days since admission: {student.daysSinceAdmission}</p>
                <p>Attendance: {student.attendancePercentage}%</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Potential Dropouts */}
      {dropoutData.potentialDropouts.length > 0 && (
        <div className="potential-dropouts">
          <h3>Potential Dropouts</h3>
          <div className="dropouts-list">
            {dropoutData.potentialDropouts.map((student) => (
              <div key={student.studentId} className="dropout-card">
                <div className="card-header">
                  <input
                    type="checkbox"
                    onChange={(e) => {
                      if (e.target.checked) {
                        setSelectedStudents([...selectedStudents, student.studentId]);
                      } else {
                        setSelectedStudents(selectedStudents.filter(id => id !== student.studentId));
                      }
                    }}
                  />
                  <h4>{student.name}</h4>
                  <span className={`risk-level ${student.riskLevel}`}>
                    {student.riskLevel.toUpperCase()} RISK
                  </span>
                </div>
                <div className="card-details">
                  <p>Unique ID: {student.uniqueId}</p>
                  <p>Class: {student.class}</p>
                  <p>Attendance: {student.attendancePercentage}%</p>
                  <p>Behavior Score: {student.behaviorScore}/10</p>
                  <p>Reason: {student.dropoutReason}</p>
                  <p>Mobile: {student.mobile}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default SessionManagement;