import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "./contexts/AuthContext";
import "./CounsellorHome.css";
import "./ModalStyles.css";

const CounsellorHome = () => {
  console.log("🏠 CounsellorHome component rendered!");
  const { user, token, logout } = useAuth();
  const [showProfile, setShowProfile] = useState(false);
  const [lowAttendanceStudents, setLowAttendanceStudents] = useState([]);
  const [approvedStudents, setApprovedStudents] = useState([]);
  const [dropoutStudents, setDropoutStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState({});
  const [showStudentsModal, setShowStudentsModal] = useState(false);
  const [selectedClassFilter, setSelectedClassFilter] = useState('all');
  const [modalType, setModalType] = useState('low-attendance'); // 'low-attendance' or 'dropout'
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState(null);
  const [showSearchModal, setShowSearchModal] = useState(false);
  const [searchLoading, setSearchLoading] = useState(false);
  const [showBulkEmailModal, setShowBulkEmailModal] = useState(false);
  const [bulkEmailSubject, setBulkEmailSubject] = useState('');
  const [bulkEmailMessage, setBulkEmailMessage] = useState('');
  const [sendingBulkEmail, setSendingBulkEmail] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    console.log("🔍 CounsellorHome useEffect triggered");
    
    const storedToken = localStorage.getItem("token");
    const storedUser = JSON.parse(localStorage.getItem("user") || "{}");
    
    const currentUser = user || storedUser;
    const currentToken = token || storedToken;
    
    if (!currentToken) {
      console.log("❌ Redirecting to counsellor login - no token");
      navigate("/counsellor-login");
      return;
    }

    if (!currentUser || Object.keys(currentUser).length === 0) {
      console.log("⏳ Waiting for user data to load...");
      return;
    }

    if (currentUser.userType !== "counsellor") {
      console.log("❌ Redirecting to counsellor login - wrong role:", currentUser.userType);
      navigate("/counsellor-login");
      return;
    }

    console.log("✅ User authenticated as counsellor, proceeding...");
    fetchLowAttendanceStudents(currentToken);
    fetchApprovedStudents(currentToken);
    fetchDropoutStudents(currentToken);
  }, [user, token, navigate]);

  const fetchLowAttendanceStudents = async (authToken) => {
    try {
      console.log('🔍 Fetching low attendance students...');
      
      const response = await fetch('https://carrier-1-9qft.onrender.com/api/counsellor/low-attendance-students', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${authToken}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        setLowAttendanceStudents(data.students || []);
      } else {
        console.error('❌ Failed to fetch low attendance students:', response.status);
      }
    } catch (error) {
      console.error('❌ Error fetching low attendance students:', error);
    }
  };

  const fetchApprovedStudents = async (authToken) => {
    try {
      console.log('🔍 Fetching approved students...');
      
      const response = await fetch('http://localhost:8000/api/users/institution-students', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${authToken}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        const lowAttendanceStudents = (data.students || []).filter(student => {
          const attendancePercentage = student.attendanceData?.percentage || 0;
          return attendancePercentage < 50;
        });
        setApprovedStudents(lowAttendanceStudents);
      } else {
        console.error('❌ Failed to fetch approved students:', response.status);
      }
    } catch (error) {
      console.error('❌ Error fetching approved students:', error);
    }
  };

  const fetchDropoutStudents = async (authToken) => {
    try {
      console.log('🔍 Fetching dropout students...');
      
      // Simulate dropout students data (replace with actual API call)
      const mockDropoutStudents = [
        {
          _id: 'dropout1',
          name: 'Rahul Kumar',
          uniqueId: 'STU12345',
          email: 'rahul.kumar@email.com',
          currentClass: '10',
          attendanceData: { percentage: 15, last30Days: 4 },
          dropoutDate: '2024-10-15',
          dropoutReason: 'Financial Issues'
        },
        {
          _id: 'dropout2',
          name: 'Priya Singh',
          uniqueId: 'STU12346',
          email: 'priya.singh@email.com',
          currentClass: '11',
          attendanceData: { percentage: 8, last30Days: 2 },
          dropoutDate: '2024-11-02',
          dropoutReason: 'Family Problems'
        }
      ];
      
      setDropoutStudents(mockDropoutStudents);
    } catch (error) {
      console.error('❌ Error fetching dropout students:', error);
    } finally {
      setLoading(false);
    }
  };

  // Calculate dynamic counts
  const getDynamicCounts = () => {
    const pendingStudents = lowAttendanceStudents.filter(student => 
      !student.lastAction || student.lastAction === 'pending'
    ).length;
    
    const tackledStudents = lowAttendanceStudents.filter(student => 
      student.lastAction === 'tackled'
    ).length;
    
    const totalActiveStudents = lowAttendanceStudents.length;
    
    return {
      pending: pendingStudents,
      tackled: tackledStudents,
      total: totalActiveStudents
    };
  };

  const counts = getDynamicCounts();

  // Search student by unique ID
  const searchStudentById = async (uniqueId) => {
    if (!uniqueId.trim()) {
      setSearchResults(null);
      return;
    }

    setSearchLoading(true);
    try {
      console.log('🔍 Searching for student with ID:', uniqueId);
      
      // Search in low attendance students
      const foundInLowAttendance = lowAttendanceStudents.find(student => 
        student.uniqueId?.toLowerCase() === uniqueId.toLowerCase()
      );
      
      // Search in approved students
      const foundInApproved = approvedStudents.find(student => 
        student.uniqueId?.toLowerCase() === uniqueId.toLowerCase()
      );
      
      // Search in dropout students
      const foundInDropout = dropoutStudents.find(student => 
        student.uniqueId?.toLowerCase() === uniqueId.toLowerCase()
      );
      
      const foundStudent = foundInLowAttendance || foundInApproved || foundInDropout;
      
      if (foundStudent) {
        // Determine student category
        let category = 'general';
        if (foundInLowAttendance) category = 'low-attendance';
        if (foundInDropout) category = 'dropout';
        
        setSearchResults({
          ...foundStudent,
          category: category
        });
        console.log('✅ Student found:', foundStudent.name, 'Category:', category);
      } else {
        setSearchResults({ error: 'Student not found' });
        console.log('❌ Student not found with ID:', uniqueId);
      }
    } catch (error) {
      console.error('❌ Error searching student:', error);
      setSearchResults({ error: 'Search failed' });
    } finally {
      setSearchLoading(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      searchStudentById(searchQuery.trim());
      setShowSearchModal(true);
    }
  };

  const handleSearchChange = (e) => {
    const value = e.target.value;
    setSearchQuery(value);
    
    // Clear results if search is empty
    if (!value.trim()) {
      setSearchResults(null);
    }
  };

  const handleAttendanceAction = async (studentId, action) => {
    console.log(`🎯 Dropdown changed: Student ${studentId}, Action: ${action}`);
    setActionLoading(prev => ({ ...prev, [studentId]: true }));
    
    const storedUser = JSON.parse(localStorage.getItem("user") || "{}");
    const currentToken = token || localStorage.getItem("token");
    
    try {
      const response = await fetch('http://localhost:8000/api/counsellor/attendance-action', {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${currentToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          studentId,
          action,
          notes: `Action marked by ${storedUser.name || 'Counsellor'}`
        }),
      });

      const result = await response.json();

      if (response.ok) {
        // Handle dropout action - move student to dropout category
        if (action === 'dropout') {
          const studentToMove = lowAttendanceStudents.find(s => s._id === studentId) || 
                               approvedStudents.find(s => s._id === studentId);
          
          if (studentToMove) {
            // Create dropout student object
            const dropoutStudent = {
              ...studentToMove,
              lastAction: 'dropout',
              actionTaken: true,
              dropoutDate: new Date().toISOString().split('T')[0], // Today's date
              dropoutReason: 'Marked as dropout by counsellor'
            };
            
            // Add to dropout students
            setDropoutStudents(prev => [...prev, dropoutStudent]);
            
            // Remove from low attendance and approved students
            setLowAttendanceStudents(prev => prev.filter(s => s._id !== studentId));
            setApprovedStudents(prev => prev.filter(s => s._id !== studentId));
            
            console.log(`✅ Student ${studentId} moved to dropout category`);
          }
        } else {
          // Update both lowAttendanceStudents and approvedStudents for other actions
          setLowAttendanceStudents(prev => 
            prev.map(student => 
              student._id === studentId 
                ? { ...student, lastAction: action, actionTaken: true }
                : student
            )
          );
          
          setApprovedStudents(prev => 
            prev.map(student => 
              student._id === studentId 
                ? { ...student, lastAction: action, actionTaken: true }
                : student
            )
          );
          
          console.log(`✅ Student ${studentId} status updated to: ${action}`);
        }
      } else {
        console.error('❌ Failed to update action:', result);
        alert(`Failed to update action: ${result.message || 'Unknown error'}`);
      }
    } catch (error) {
      console.error('❌ Error updating action:', error);
      alert('Error updating action');
    } finally {
      setActionLoading(prev => ({ ...prev, [studentId]: false }));
    }
  };

  const handleSendBulkEmail = async () => {
    if (!bulkEmailSubject.trim() || !bulkEmailMessage.trim()) {
      alert('Please fill in both subject and message fields');
      return;
    }

    // Extract emails from low attendance students
    const studentEmails = lowAttendanceStudents
      .filter(student => student.email)
      .map(student => student.email);

    if (studentEmails.length === 0) {
      alert('No valid email addresses found for low attendance students');
      return;
    }

    setSendingBulkEmail(true);
    const currentToken = token || localStorage.getItem("token");

    try {
      const response = await fetch('http://localhost:8000/api/counsellor/send-bulk-warning', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${currentToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          studentEmails,
          subject: bulkEmailSubject,
          message: bulkEmailMessage
        }),
      });

      const result = await response.json();

      if (response.ok) {
        alert(`✅ Email sent successfully! ${result.summary.successful}/${result.summary.total} emails delivered.`);
        setShowBulkEmailModal(false);
        setBulkEmailSubject('');
        setBulkEmailMessage('');
      } else {
        alert(`❌ Failed to send emails: ${result.message || 'Unknown error'}`);
      }
    } catch (error) {
      console.error('❌ Error sending bulk email:', error);
      alert('Error sending bulk email');
    } finally {
      setSendingBulkEmail(false);
    }
  };

  const toggleProfile = () => {
    setShowProfile(!showProfile);
  };

  const getDropdownColor = (status) => {
    switch (status) {
      case 'tackled':
        return '#d1fae5';
      case 'pending':
        return '#fef3c7';
      case 'dropout':
        return '#fee2e2';
      case 'escalated':
        return '#fee2e2';
      default:
        return '#fef3c7';
    }
  };

  const getDropdownTextColor = (status) => {
    switch (status) {
      case 'tackled':
        return '#065f46';
      case 'pending':
        return '#92400e';
      case 'dropout':
        return '#991b1b';
      case 'escalated':
        return '#991b1b';
      default:
        return '#92400e';
    }
  };

  const storedUser = JSON.parse(localStorage.getItem("user") || "{}");
  const currentUser = user || storedUser;
  
  if (!currentUser || Object.keys(currentUser).length === 0) {
    return <div>Loading...</div>;
  }

  const firstLetter = (currentUser?.name?.charAt(0) || "U").toUpperCase();

  return (
    <div className="counsellor-home">
      {/* Enhanced Navbar */}
      <nav className="counsellor-navbar">
        <div className="navbar-brand">
          <h2>मार्गदर्शक</h2>
          <span className="navbar-subtitle">Counsellor Portal</span>
        </div>

        <div className="navbar-menu">
          <div className="nav-item">
            <span className="nav-icon">📊</span>
            <span>Dashboard</span>
          </div>
          <div className="profile-dropdown">
            <div className="profile-circle" onClick={toggleProfile}>
              {firstLetter}
            </div>

            {showProfile && (
              <div className="profile-menu">
                <div className="profile-info">
                  <p><strong>Name:</strong> {currentUser.name || 'N/A'}</p>
                  <p><strong>Email:</strong> {currentUser.email || 'N/A'}</p>
                  <p><strong>Role:</strong> Counsellor</p>
                </div>
                <button className="logout-btn" onClick={() => logout()}>
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="counsellor-content">
        {/* Welcome Section */}
        <div className="welcome-section">
          <h1>Welcome back, {currentUser.name || 'Counsellor'}! 👋</h1>
          <p>Here's what's happening with your students today.</p>
        </div>

        {/* Stats Cards */}
        <div className="stats-grid">
          <div className="stat-card low-attendance">
            <div className="stat-icon">⚠️</div>
            <div className="stat-content">
              <h3>{counts.pending}</h3>
              <p>Pending Students</p>
              <span className="stat-desc">Need attention ({counts.total} total low attendance)</span>
              {counts.total > 0 && (
                <button 
                  className="bulk-email-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowBulkEmailModal(true);
                  }}
                  title="Send warning email to all low attendance students"
                >
                  📢 Send Warning to All
                </button>
              )}
            </div>
          </div>

          <div className="stat-card tackled" onClick={() => {setModalType('low-attendance'); setShowStudentsModal(true);}}>
            <div className="stat-icon">✅</div>
            <div className="stat-content">
              <h3>{counts.tackled}</h3>
              <p>Resolved Students</p>
              <span className="stat-desc">Successfully addressed</span>
            </div>
          </div>

          <div className="stat-card dropout" onClick={() => {setModalType('dropout'); setShowStudentsModal(true);}}>
            <div className="stat-icon">📚</div>
            <div className="stat-content">
              <h3>{dropoutStudents.length}</h3>
              <p>Dropout Students</p>
              <span className="stat-desc">Need immediate attention</span>
            </div>
          </div>
        </div>

        {/* Search Section */}
        <div className="search-section">
          <h2>Search Student</h2>
          <form onSubmit={handleSearchSubmit} className="search-form">
            <div className="search-input-container">
              <input
                type="text"
                placeholder="Enter Student Unique ID (e.g., STU12345)"
                value={searchQuery}
                onChange={handleSearchChange}
                className="search-input"
              />
              <button type="submit" className="search-btn">
                <span className="search-icon">🔍</span>
                Search
              </button>
            </div>
            <p className="search-hint">Search students by their unique ID to view detailed information</p>
          </form>
        </div>

        {/* Quick Actions */}
        <div className="quick-actions">
          <h2>Quick Actions</h2>
          <div className="action-buttons">
            <button className="action-btn primary" onClick={() => {setModalType('low-attendance'); setShowStudentsModal(true);}}>
              <span className="btn-icon">📋</span>
              View Low Attendance
            </button>
            <button className="action-btn secondary" onClick={() => {setModalType('dropout'); setShowStudentsModal(true);}}>
              <span className="btn-icon">🚨</span>
              View Dropouts
            </button>
            <button className="action-btn tertiary">
              <span className="btn-icon">📧</span>
              Send Notifications
            </button>
          </div>
        </div>
      </div>

      {/* Students Modal */}
      {showStudentsModal && (
        <div className="modal-overlay" onClick={() => setShowStudentsModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            {/* Modal Header */}
            <div className="modal-header">
              <h2>
                {modalType === 'low-attendance' ? '📋 Low Attendance Students' : '🚨 Dropout Students'}
              </h2>
              <button className="close-btn" onClick={() => setShowStudentsModal(false)}>✕</button>
            </div>

            {/* Modal Body */}
            <div className="modal-body">
              {modalType === 'low-attendance' ? (
                <div>
                  {/* Class Filter */}
                  <div className="filter-section">
                    <h3>Filter by Class</h3>
                    <div className="filter-buttons">
                      {['all', '9', '10', '11', '12'].map(cls => (
                        <button
                          key={cls}
                          className={`filter-btn ${selectedClassFilter === cls ? 'active' : ''}`}
                          onClick={() => setSelectedClassFilter(cls)}
                        >
                          {cls === 'all' ? 'All Classes' : `Class ${cls}`}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Students Table */}
                  <div className="students-table">
                    <div className="table-header">
                      <div>Student</div>
                      <div>Class</div>
                      <div>Attendance</div>
                      <div>Status</div>
                      <div>Action</div>
                    </div>
                    <div className="table-body">
                      {approvedStudents
                        .filter(student => {
                          if (selectedClassFilter === 'all') return true;
                          const studentClass = student.currentClass?.toLowerCase() || '';
                          const filterClass = selectedClassFilter.toLowerCase();
                          return studentClass.includes(filterClass);
                        })
                        .map((student) => (
                          <div key={student._id} className="table-row">
                            <div className="student-info">
                              <div className="student-avatar">
                                {student.name?.charAt(0)?.toUpperCase() || 'S'}
                              </div>
                              <div>
                                <div className="student-name">{student.name}</div>
                                <div className="student-id">{student.uniqueId || `STU${Math.random().toString(36).substr(2, 9)}`}</div>
                              </div>
                            </div>
                            <div>{student.currentClass || 'N/A'}</div>
                            <div>
                              <span className="attendance-badge low">
                                {student.attendanceData?.percentage || 0}%
                              </span>
                            </div>
                            <div>
                              <span className="status-badge pending">
                                {student.lastAction || 'pending'}
                              </span>
                            </div>
                            <div>
                              <select
                                value={student.lastAction || 'pending'}
                                onChange={(e) => handleAttendanceAction(student._id, e.target.value)}
                                disabled={actionLoading[student._id]}
                                className="action-select"
                              >
                                <option value="pending">⏳ Pending</option>
                                <option value="tackled">✅ Resolved</option>
                                <option value="dropout">🚨 Mark as Dropout</option>
                              </select>
                            </div>
                          </div>
                        ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div>
                  {/* Dropout Students Table */}
                  <div className="students-table">
                    <div className="table-header">
                      <div>Student</div>
                      <div>Class</div>
                      <div>Dropout Date</div>
                      <div>Reason</div>
                      <div>Status</div>
                    </div>
                    <div className="table-body">
                      {dropoutStudents.map((student) => (
                        <div key={student._id} className="table-row">
                          <div className="student-info">
                            <div className="student-avatar dropout">
                              {student.name?.charAt(0)?.toUpperCase() || 'S'}
                            </div>
                            <div>
                              <div className="student-name">{student.name}</div>
                              <div className="student-id">{student.uniqueId}</div>
                            </div>
                          </div>
                          <div>{student.currentClass}</div>
                          <div>{student.dropoutDate}</div>
                          <div>{student.dropoutReason}</div>
                          <div>
                            <span className="status-badge dropout">
                              Dropped Out
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Student Search Results Modal */}
      {showSearchModal && (
        <div className="modal-overlay" onClick={() => setShowSearchModal(false)}>
          <div className="modal-content search-modal" onClick={(e) => e.stopPropagation()}>
            {/* Modal Header */}
            <div className="modal-header">
              <h2>🔍 Student Search Results</h2>
              <button className="close-btn" onClick={() => setShowSearchModal(false)}>✕</button>
            </div>

            {/* Modal Body */}
            <div className="modal-body">
              {searchLoading ? (
                <div className="search-loading">
                  <div className="loading-spinner"></div>
                  <p>Searching for student...</p>
                </div>
              ) : searchResults?.error ? (
                <div className="search-error">
                  <div className="error-icon">❌</div>
                  <h3>Student Not Found</h3>
                  <p>{searchResults.error}</p>
                  <p className="error-hint">Please check the Unique ID and try again.</p>
                </div>
              ) : searchResults ? (
                <div className="student-details">
                  {/* Student Header */}
                  <div className="student-header">
                    <div className="student-avatar-large">
                      {searchResults.name?.charAt(0)?.toUpperCase() || 'S'}
                    </div>
                    <div className="student-info-header">
                      <h3>{searchResults.name}</h3>
                      <p className="student-id-large">{searchResults.uniqueId}</p>
                      <span className={`category-badge ${searchResults.category}`}>
                        {searchResults.category === 'low-attendance' ? '⚠️ Low Attendance' : 
                         searchResults.category === 'dropout' ? '🚨 Dropout' : '👤 General'}
                      </span>
                    </div>
                  </div>

                  {/* Student Details Grid */}
                  <div className="details-grid">
                    <div className="detail-card">
                      <h4>📧 Contact Information</h4>
                      <div className="detail-item">
                        <span className="detail-label">Email:</span>
                        <span className="detail-value">{searchResults.email || 'N/A'}</span>
                      </div>
                      <div className="detail-item">
                        <span className="detail-label">Phone:</span>
                        <span className="detail-value">{searchResults.mobile || 'N/A'}</span>
                      </div>
                    </div>

                    <div className="detail-card">
                      <h4>🏫 Academic Information</h4>
                      <div className="detail-item">
                        <span className="detail-label">Class:</span>
                        <span className="detail-value">{searchResults.currentClass || 'N/A'}</span>
                      </div>
                      <div className="detail-item">
                        <span className="detail-label">Institution:</span>
                        <span className="detail-value">{searchResults.institutionName || 'N/A'}</span>
                      </div>
                    </div>

                    <div className="detail-card">
                      <h4>📊 Attendance Information</h4>
                      <div className="detail-item">
                        <span className="detail-label">Attendance %:</span>
                        <span className={`detail-value attendance-badge ${
                          searchResults.attendanceData?.percentage >= 75 ? 'good' :
                          searchResults.attendanceData?.percentage >= 50 ? 'average' : 'poor'
                        }`}>
                          {searchResults.attendanceData?.percentage || 0}%
                        </span>
                      </div>
                      <div className="detail-item">
                        <span className="detail-label">Days Present:</span>
                        <span className="detail-value">
                          {searchResults.attendanceData?.last30Days || 0}/30 days
                        </span>
                      </div>
                    </div>

                    <div className="detail-card">
                      <h4>📋 Status Information</h4>
                      <div className="detail-item">
                        <span className="detail-label">Current Status:</span>
                        <span className={`detail-value status-badge ${
                          searchResults.lastAction === 'tackled' ? 'resolved' : 'pending'
                        }`}>
                          {searchResults.lastAction || 'pending'}
                        </span>
                      </div>
                      <div className="detail-item">
                        <span className="detail-label">Action Taken:</span>
                        <span className="detail-value">
                          {searchResults.actionTaken ? '✅ Yes' : '❌ No'}
                        </span>
                      </div>
                    </div>

                    {/* Dropout specific information */}
                    {searchResults.category === 'dropout' && (
                      <div className="detail-card dropout-info">
                        <h4>🚨 Dropout Information</h4>
                        <div className="detail-item">
                          <span className="detail-label">Dropout Date:</span>
                          <span className="detail-value">{searchResults.dropoutDate || 'N/A'}</span>
                        </div>
                        <div className="detail-item">
                          <span className="detail-label">Reason:</span>
                          <span className="detail-value">{searchResults.dropoutReason || 'N/A'}</span>
                        </div>
                      </div>
                    )}

                    {/* Action buttons for low attendance students */}
                    {searchResults.category === 'low-attendance' && (
                      <div className="detail-card actions-card">
                        <h4>⚡ Quick Actions</h4>
                        <div className="action-buttons-vertical">
                          <button 
                            className="action-btn primary"
                            onClick={() => {
                              handleAttendanceAction(searchResults._id, 'tackled');
                              setShowSearchModal(false);
                            }}
                            disabled={actionLoading[searchResults._id]}
                          >
                            <span className="btn-icon">✅</span>
                            Mark as Resolved
                          </button>
                          <button 
                            className="action-btn secondary"
                            onClick={() => {
                              handleAttendanceAction(searchResults._id, 'pending');
                              setShowSearchModal(false);
                            }}
                            disabled={actionLoading[searchResults._id]}
                          >
                            <span className="btn-icon">⏳</span>
                            Mark as Pending
                          </button>
                          <button 
                            className="action-btn danger"
                            onClick={() => {
                              if (window.confirm('Are you sure you want to mark this student as dropout? This action cannot be undone.')) {
                                handleAttendanceAction(searchResults._id, 'dropout');
                                setShowSearchModal(false);
                              }
                            }}
                            disabled={actionLoading[searchResults._id]}
                          >
                            <span className="btn-icon">🚨</span>
                            Mark as Dropout
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      )}

      {/* Bulk Email Modal */}
      {showBulkEmailModal && (
        <div className="modal-overlay" onClick={() => setShowBulkEmailModal(false)}>
          <div className="modal-content bulk-email-modal" onClick={(e) => e.stopPropagation()}>
            {/* Modal Header */}
            <div className="modal-header">
              <h2>📢 Send Bulk Email Warning</h2>
              <button className="close-btn" onClick={() => setShowBulkEmailModal(false)}>✕</button>
            </div>

            {/* Modal Body */}
            <div className="modal-body">
              <div className="bulk-email-info">
                <p>
                  <strong>Recipients:</strong> {lowAttendanceStudents.length} low attendance students
                </p>
                <p className="bulk-email-warning">
                  ⚠️ This will send an email to all students with low attendance
                </p>
              </div>

              <div className="bulk-email-form">
                <div className="form-group">
                  <label htmlFor="email-subject">Subject:</label>
                  <input
                    id="email-subject"
                    type="text"
                    value={bulkEmailSubject}
                    onChange={(e) => setBulkEmailSubject(e.target.value)}
                    placeholder="Enter email subject..."
                    className="form-input"
                    maxLength={100}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="email-message">Message Body:</label>
                  <textarea
                    id="email-message"
                    value={bulkEmailMessage}
                    onChange={(e) => setBulkEmailMessage(e.target.value)}
                    placeholder="Enter your warning message here..."
                    className="form-textarea"
                    rows={6}
                    maxLength={1000}
                  />
                  <div className="char-count">
                    {bulkEmailMessage.length}/1000 characters
                  </div>
                </div>

                <div className="bulk-email-actions">
                  <button
                    className="btn-cancel"
                    onClick={() => setShowBulkEmailModal(false)}
                    disabled={sendingBulkEmail}
                  >
                    Cancel
                  </button>
                  <button
                    className="btn-send"
                    onClick={handleSendBulkEmail}
                    disabled={sendingBulkEmail || !bulkEmailSubject.trim() || !bulkEmailMessage.trim()}
                  >
                    {sendingBulkEmail ? (
                      <>
                        <span className="spinner"></span>
                        Sending...
                      </>
                    ) : (
                      <>
                        📧 Send to {lowAttendanceStudents.length} Students
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CounsellorHome;