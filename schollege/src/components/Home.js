import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Profile from "./Profile";
import Sidebar from "./Sidebar";
import ModernNavbar from "./ModernNavbar";
import ModernDashboard from "./ModernDashboard";
import "./Home.css";
import "./ModernLayout.css";
import tokenManager from "../utils/tokenManager";

const Home = () => {
  const [user, setUser] = useState(null);
  const [showProfile, setShowProfile] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [showSidebar, setShowSidebar] = useState(false);
  const [searchUniqueId, setSearchUniqueId] = useState('');
  const [searchResult, setSearchResult] = useState(null);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState('');
  const [showSearchResult, setShowSearchResult] = useState(false);
  const [profileLoading, setProfileLoading] = useState(true);
  const [currentSchoolRequests, setCurrentSchoolRequests] = useState([]);
  const [newSchoolRequests, setNewSchoolRequests] = useState([]);
  const [showSchoolChangeModal, setShowSchoolChangeModal] = useState(false);
  const [selectedChangeRequest, setSelectedChangeRequest] = useState(null);
  const [pendingRequestsCount, setPendingRequestsCount] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    // 👇 URL se token uthao (3000 → 3003 redirect fix)
    const url = new URL(window.location.href);
    const urlToken = url.searchParams.get("token");

    if (urlToken) {
      localStorage.setItem("token", urlToken);
    }

    checkAuth();
    loadUserProfile();
  }, []);

  const checkAuth = () => {
    const token = localStorage.getItem("token");
    const userData = localStorage.getItem("user");

    if (!token) {
      navigate("/login");
      return;
    }

    setUser(JSON.parse(userData));
  };

  const loadUserProfile = async () => {
    const token = localStorage.getItem("token");

    try {
      console.log("Loading institution profile...");
      const response = await fetch(
        "https://carrier-1-9qft.onrender.com/api/institution/profile",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.ok) {
        const userData = await response.json();
        console.log("Institution profile data:", userData);
        setUser(userData);
        localStorage.setItem(
          "user",
          JSON.stringify({
            id: userData._id,
            name: userData.name,
            email: userData.email,
            userType: userData.userType,
            institutionName: userData.institutionName,
            principalName: userData.principalName,
            principalContact: userData.principalContact,
            address: userData.address,
            website: userData.website,
            institutionId: userData.institutionId,
            institutionType: userData.institutionType,
            classes: userData.classes,
            degrees: userData.degrees,
            counsellors: userData.counsellors
          })
        );
      } else {
        console.error("Failed to load profile:", response.status, response.statusText);
        // Try to use cached user data as fallback
        const cachedUser = localStorage.getItem("user");
        if (cachedUser) {
          setUser(JSON.parse(cachedUser));
        }
      }
    } catch (error) {
      console.error("Error loading profile:", error);
    } finally {
      setProfileLoading(false);
    }
  };

  const handleProfileUpdate = (updatedUser) => {
    setUser(updatedUser);
    localStorage.setItem(
      "user",
      JSON.stringify({
        id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
      })
    );
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    // Redirect to landing page
    window.location.href = "https://carrier-ebon.vercel.app";
  };

  const getInitialLetter = (email) => {
    return email ? email.charAt(0).toUpperCase() : "U";
  };

  const handleSearchStudent = async () => {
    if (!searchUniqueId.trim()) {
      setSearchError('Please enter a Unique ID to search');
      return;
    }

    console.log("=== FRONTEND SEARCH CALLED ===");
    console.log("Searching for:", searchUniqueId.toUpperCase());
    
    setSearchLoading(true);
    setSearchError('');
    setShowSearchResult(false);

    try {
      console.log("Token exists:", !!tokenManager.getToken());
      
      // Use token manager for authenticated request
      const searchUrl = `https://carrier-1-9qft.onrender.com/api/student-requests/search/${searchUniqueId.toUpperCase()}`;
      console.log("Search URL:", searchUrl);
      
      const response = await tokenManager.makeAuthenticatedRequest(searchUrl, {
        method: 'GET'
      });

      console.log("Response status:", response.status);
      console.log("Response ok:", response.ok);

      const result = await response.json();
      console.log("Response result:", result);

      if (!response.ok) {
        setSearchError(result.message || 'Error searching student');
        return;
      }

      if (result.success && result.student) {
        console.log("Found student:", result.student);
        setSearchResult(result.student);
        setShowSearchResult(true);
      } else {
        setSearchError(result.message || 'No student found with this Unique ID in your institution');
      }
    } catch (error) {
      console.error('Search error:', error);
      
      // Handle token-related errors
      if (error.message.includes('Session expired') || error.message.includes('log in again')) {
        setSearchError('Your session has expired. Please log in again.');
        // Token manager will handle redirect to login
        return;
      }
      setSearchError('Network error. Please try again.');
    } finally {
      setSearchLoading(false);
    }
  };

  const handleSearchKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSearchStudent();
    }
  };

  const clearSearch = () => {
    setSearchUniqueId('');
    setSearchResult(null);
    setSearchError('');
    setShowSearchResult(false);
  };

  const fetchSchoolChangeRequests = async () => {
    try {
      const token = localStorage.getItem('token');
      
      // Fetch current school requests (students wanting to leave)
      const currentResponse = await fetch('https://carrier-1-9qft.onrender.com/api/student-requests/school-change/pending-current', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      // Fetch new school requests (students wanting to join)
      const newResponse = await fetch('https://carrier-1-9qft.onrender.com/api/student-requests/school-change/pending-new', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (currentResponse.ok) {
        const currentData = await currentResponse.json();
        setCurrentSchoolRequests(currentData.requests || []);
      }

      if (newResponse.ok) {
        const newData = await newResponse.json();
        setNewSchoolRequests(newData.requests || []);
      }
    } catch (error) {
      console.error('Error fetching school change requests:', error);
    }
  };

  useEffect(() => {
    if (user) {
      fetchSchoolChangeRequests();
    }
  }, [user]);

  useEffect(() => {
    // Update pending requests count
    const totalCount = currentSchoolRequests.length + newSchoolRequests.length;
    setPendingRequestsCount(totalCount);
  }, [currentSchoolRequests, newSchoolRequests]);

  const handleApproveCurrentSchool = async (requestId) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:8000/api/student-requests/school-change/${requestId}/approve-current`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        alert('Student transfer approved! The request has been forwarded to the new institution.');
        fetchSchoolChangeRequests();
        setShowSchoolChangeModal(false);
      } else {
        const data = await response.json();
        alert('Error: ' + (data.message || 'Failed to approve request'));
      }
    } catch (error) {
      console.error('Error approving current school request:', error);
      alert('Network error. Please try again.');
    }
  };

  const handleApproveNewSchool = async (requestId) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:8000/api/student-requests/school-change/${requestId}/approve-new`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        alert('Student admission approved! The student has been transferred to your institution.');
        fetchSchoolChangeRequests();
        setShowSchoolChangeModal(false);
      } else {
        const data = await response.json();
        alert('Error: ' + (data.message || 'Failed to approve request'));
      }
    } catch (error) {
      console.error('Error approving new school request:', error);
      alert('Network error. Please try again.');
    }
  };

  const handleApproveSchoolChange = async (requestId) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:8000/api/student-requests/school-change/${requestId}/approve`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        alert('School change request approved successfully!');
        fetchSchoolChangeRequests();
        setShowSchoolChangeModal(false);
      } else {
        const data = await response.json();
        alert('Error: ' + (data.message || 'Failed to approve request'));
      }
    } catch (error) {
      console.error('Error approving school change:', error);
      alert('Network error. Please try again.');
    }
  };

  const handleRejectSchoolChange = async (requestId, reason) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:8000/api/student-requests/school-change/${requestId}/reject`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ rejectionReason: reason }),
      });

      if (response.ok) {
        alert('School change request rejected!');
        fetchSchoolChangeRequests();
        setShowSchoolChangeModal(false);
      } else {
        const data = await response.json();
        alert('Error: ' + (data.message || 'Failed to reject request'));
      }
    } catch (error) {
      console.error('Error rejecting school change:', error);
      alert('Network error. Please try again.');
    }
  };

  return (
    <div className="homeContainer">
      {profileLoading || !user ? (
        <div style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          height: '100vh',
          fontSize: '1.2rem',
          color: '#667eea',
          position: 'fixed',
          top: '0',
          left: '0',
          right: '0',
          bottom: '0',
          backgroundColor: 'white',
          zIndex: '9999'
        }}>
          <div>
            <div style={{ fontSize: '2rem', marginBottom: '10px' }}>🏫</div>
            <div>Loading Institution Profile...</div>
          </div>
        </div>
      ) : (
        <>
          <ModernNavbar 
            user={user}
            onLogout={logout}
            onProfileClick={() => setShowProfile(true)}
            pendingRequestsCount={pendingRequestsCount}
          />

          <main className="main-content-modern">
            <ModernDashboard 
              user={user}
              pendingRequestsCount={pendingRequestsCount}
            />

            <div className="welcomeCard">
              <h2 className="welcomeTitle">Student Management System</h2>
              <p className="welcomeSubtitle">Search and manage your students efficiently</p>

              {/* Student Search Section */}
              <div className="studentSearchSection" style={{ 
                backgroundColor: '#f8fafc', 
                border: '2px solid #e2e8f0', 
                borderRadius: '12px', 
                padding: '25px', 
                margin: '30px 0',
                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
              }}>
                <h3 style={{ 
                  color: '#1e40af', 
                  marginBottom: '15px', 
                  fontSize: '20px',
                  textAlign: 'center'
                }}>
                  🔍 Search Student Details
                </h3>
                <p style={{ 
                  color: '#64748b', 
                  marginBottom: '20px', 
                  textAlign: 'center',
                  fontSize: '14px'
                }}>
                  Enter student's Unique ID to view their details
                </p>
                
                <div className="searchContainer" style={{ display: 'flex', gap: '10px', marginBottom: '15px' }}>
                  <input
                    type="text"
                    value={searchUniqueId}
                    onChange={(e) => setSearchUniqueId(e.target.value)}
                    onKeyPress={handleSearchKeyPress}
                    placeholder="Search details of students by unique ID"
                    style={{
                      flex: 1,
                      padding: '12px 16px',
                      border: '2px solid #d1d5db',
                      borderRadius: '8px',
                      fontSize: '16px',
                      outline: 'none',
                      transition: 'border-color 0.3s'
                    }}
                    onFocus={(e) => e.target.style.borderColor = '#3b82f6'}
                    onBlur={(e) => e.target.style.borderColor = '#d1d5db'}
                  />
                  <button
                    onClick={handleSearchStudent}
                    disabled={searchLoading}
                    style={{
                      padding: '12px 24px',
                      backgroundColor: searchLoading ? '#9ca3af' : '#3b82f6',
                      color: 'white',
                      border: 'none',
                      borderRadius: '8px',
                      fontSize: '16px',
                      cursor: searchLoading ? 'not-allowed' : 'pointer',
                      fontWeight: 'bold',
                      transition: 'background-color 0.3s'
                    }}
                  >
                    {searchLoading ? 'Searching...' : 'Search'}
                  </button>
                  {searchUniqueId && (
                    <button
                      onClick={clearSearch}
                      style={{
                        padding: '12px 16px',
                        backgroundColor: '#ef4444',
                        color: 'white',
                        border: 'none',
                        borderRadius: '8px',
                        fontSize: '14px',
                        cursor: 'pointer',
                        fontWeight: 'bold'
                      }}
                    >
                      Clear
                    </button>
                  )}
                </div>

                {searchError && (
                  <div style={{
                    backgroundColor: '#fee2e2',
                    border: '1px solid #fecaca',
                    color: '#dc2626',
                    padding: '12px',
                    borderRadius: '6px',
                    marginBottom: '15px',
                    textAlign: 'center'
                  }}>
                    ❌ {searchError}
                  </div>
                )}
              </div>

              {/* Current School - Students Wanting to Leave */}
              {currentSchoolRequests.length > 0 && (
                <div className="schoolChangeRequestsSection" style={{ 
                  backgroundColor: '#fee2e2', 
                  border: '2px solid #ef4444', 
                  borderRadius: '12px', 
                  padding: '25px', 
                  margin: '30px 0',
                  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                }}>
                  <h3 style={{ 
                    color: '#dc2626', 
                    marginBottom: '15px', 
                    fontSize: '20px',
                    textAlign: 'center'
                  }}>
                    🚪 Students Requesting Transfer ({currentSchoolRequests.length})
                  </h3>
                  <p style={{ 
                    color: '#991b1b', 
                    marginBottom: '20px', 
                    textAlign: 'center',
                    fontSize: '14px'
                  }}>
                    Students from your institution requesting to transfer to other schools/colleges
                  </p>
                  
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                    {currentSchoolRequests.map((request) => (
                      <div key={request._id} style={{
                        backgroundColor: 'white',
                        border: '1px solid #fca5a5',
                        borderRadius: '8px',
                        padding: '15px',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center'
                      }}>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontWeight: 'bold', color: '#1f2937', marginBottom: '5px' }}>
                            🎓 {request.studentName}
                          </div>
                          <div style={{ fontSize: '14px', color: '#6b7280', marginBottom: '3px' }}>
                            📧 {request.email}
                          </div>
                          <div style={{ fontSize: '14px', color: '#6b7280', marginBottom: '3px' }}>
                            🆔 {request.uniqueId}
                          </div>
                          <div style={{ fontSize: '14px', color: '#6b7280', marginBottom: '3px' }}>
                            🏫 To: {request.newSchool}
                          </div>
                          <div style={{ fontSize: '14px', color: '#6b7280', marginBottom: '3px' }}>
                            📅 Academic Year: {request.academicYear}
                          </div>
                          <div style={{ fontSize: '12px', color: '#991b1b', marginTop: '5px' }}>
                            <strong>Reason:</strong> {request.reason}
                          </div>
                        </div>
                        <div style={{ display: 'flex', gap: '10px' }}>
                          <button
                            onClick={() => {
                              setSelectedChangeRequest({...request, requestType: 'current'});
                              setShowSchoolChangeModal(true);
                            }}
                            style={{
                              padding: '8px 16px',
                              backgroundColor: '#ef4444',
                              color: 'white',
                              border: 'none',
                              borderRadius: '6px',
                              fontSize: '14px',
                              cursor: 'pointer',
                              fontWeight: 'bold'
                            }}
                          >
                            Review Transfer
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* New School - Students Wanting to Join */}
              {newSchoolRequests.length > 0 && (
                <div className="schoolChangeRequestsSection" style={{ 
                  backgroundColor: '#dcfce7', 
                  border: '2px solid #22c55e', 
                  borderRadius: '12px', 
                  padding: '25px', 
                  margin: '30px 0',
                  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                }}>
                  <h3 style={{ 
                    color: '#16a34a', 
                    marginBottom: '15px', 
                    fontSize: '20px',
                    textAlign: 'center'
                  }}>
                    🎓 Students Seeking Admission ({newSchoolRequests.length})
                  </h3>
                  <p style={{ 
                    color: '#15803d', 
                    marginBottom: '20px', 
                    textAlign: 'center',
                    fontSize: '14px'
                  }}>
                    Students approved by their previous institution, seeking admission to your institution
                  </p>
                  
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                    {newSchoolRequests.map((request) => (
                      <div key={request._id} style={{
                        backgroundColor: 'white',
                        border: '1px solid #86efac',
                        borderRadius: '8px',
                        padding: '15px',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center'
                      }}>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontWeight: 'bold', color: '#1f2937', marginBottom: '5px' }}>
                            🎓 {request.studentName}
                          </div>
                          <div style={{ fontSize: '14px', color: '#6b7280', marginBottom: '3px' }}>
                            📧 {request.email}
                          </div>
                          <div style={{ fontSize: '14px', color: '#6b7280', marginBottom: '3px' }}>
                            🆔 {request.uniqueId}
                          </div>
                          <div style={{ fontSize: '14px', color: '#6b7280', marginBottom: '3px' }}>
                            🏫 From: {request.oldSchool}
                          </div>
                          <div style={{ fontSize: '14px', color: '#6b7280', marginBottom: '3px' }}>
                            📅 Academic Year: {request.academicYear}
                          </div>
                          <div style={{ fontSize: '12px', color: '#15803d', marginTop: '5px' }}>
                            <strong>Reason:</strong> {request.reason}
                          </div>
                          <div style={{ fontSize: '12px', color: '#059669', marginTop: '5px' }}>
                            <strong>✅ Approved by previous institution on:</strong> {new Date(request.currentSchoolApprovedAt).toLocaleDateString()}
                          </div>
                        </div>
                        <div style={{ display: 'flex', gap: '10px' }}>
                          <button
                            onClick={() => {
                              setSelectedChangeRequest({...request, requestType: 'new'});
                              setShowSchoolChangeModal(true);
                            }}
                            style={{
                              padding: '8px 16px',
                              backgroundColor: '#22c55e',
                              color: 'white',
                              border: 'none',
                              borderRadius: '6px',
                              fontSize: '14px',
                              cursor: 'pointer',
                              fontWeight: 'bold'
                            }}
                          >
                            Review Admission
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}


            </div>
            {/* Student Search Section */}
            <div className="student-search-card">
              <h3 className="card-title">🔍 Search Student Details</h3>
              <p className="card-subtitle">Enter student's Unique ID to view their details</p>
              
              <div className="search-container">
                <input
                  type="text"
                  value={searchUniqueId}
                  onChange={(e) => setSearchUniqueId(e.target.value)}
                  onKeyPress={handleSearchKeyPress}
                  placeholder="Search details of students by unique ID"
                  className="search-input"
                />
                <button
                  onClick={handleSearchStudent}
                  disabled={searchLoading}
                  className="search-btn"
                >
                  {searchLoading ? 'Searching...' : 'Search'}
                </button>
                {searchUniqueId && (
                  <button
                    onClick={clearSearch}
                    className="clear-btn"
                  >
                    Clear
                  </button>
                )}
              </div>

              {searchError && (
                <div className="error-message">
                  ❌ {searchError}
                </div>
              )}
            </div>

            {/* Current School - Students Wanting to Leave */}
            {currentSchoolRequests.length > 0 && (
              <div className="requests-card transfer-requests">
                <h3 className="card-title">🚪 Students Requesting Transfer ({currentSchoolRequests.length})</h3>
                <p className="card-subtitle">Students from your institution requesting to transfer to other schools/colleges</p>
                
                <div className="requests-list">
                  {currentSchoolRequests.map((request) => (
                    <div key={request._id} className="request-item">
                      <div className="request-info">
                        <div className="request-name">🎓 {request.studentName}</div>
                        <div className="request-details">
                          📧 {request.email} | 🆔 {request.uniqueId}
                        </div>
                        <div className="request-details">
                          🏫 To: {request.newSchool} | 📅 {request.academicYear}
                        </div>
                        <div className="request-reason">
                          <strong>Reason:</strong> {request.reason}
                        </div>
                      </div>
                      <button
                        onClick={() => {
                          setSelectedChangeRequest({...request, requestType: 'current'});
                          setShowSchoolChangeModal(true);
                        }}
                        className="review-btn transfer-btn"
                      >
                        Review Transfer
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* New School - Students Wanting to Join */}
            {newSchoolRequests.length > 0 && (
              <div className="requests-card admission-requests">
                <h3 className="card-title">🎓 Students Seeking Admission ({newSchoolRequests.length})</h3>
                <p className="card-subtitle">Students approved by their previous institution, seeking admission to your institution</p>
                
                <div className="requests-list">
                  {newSchoolRequests.map((request) => (
                    <div key={request._id} className="request-item">
                      <div className="request-info">
                        <div className="request-name">🎓 {request.studentName}</div>
                        <div className="request-details">
                          📧 {request.email} | 🆔 {request.uniqueId}
                        </div>
                        <div className="request-details">
                          🏫 From: {request.oldSchool} | 📅 {request.academicYear}
                        </div>
                        <div className="request-reason">
                          <strong>Reason:</strong> {request.reason}
                        </div>
                        <div className="request-approved">
                          <strong>✅ Approved by previous institution on:</strong> {new Date(request.currentSchoolApprovedAt).toLocaleDateString()}
                        </div>
                      </div>
                      <button
                        onClick={() => {
                          setSelectedChangeRequest({...request, requestType: 'new'});
                          setShowSchoolChangeModal(true);
                        }}
                        className="review-btn admission-btn"
                      >
                        Review Admission
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </main>

          <Sidebar isOpen={showSidebar} onClose={() => setShowSidebar(false)} />

          {showProfile && (
            <Profile
              user={user}
              onClose={() => setShowProfile(false)}
              onUpdate={handleProfileUpdate}
            />
          )}

          {/* Student Details Popup Modal */}
          {showSearchResult && searchResult && (
            <div style={{
              position: 'fixed',
              top: '0',
              left: '0',
              right: '0',
              bottom: '0',
              backgroundColor: 'rgba(0, 0, 0, 0.5)',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              zIndex: '1000'
            }}>
              <div style={{
                backgroundColor: 'white',
                borderRadius: '16px',
                padding: '30px',
                maxWidth: '600px',
                width: '90%',
                maxHeight: '80vh',
                overflowY: 'auto',
                position: 'relative',
                boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)'
              }}>
                {/* Close Button */}
                <button
                  onClick={() => setShowSearchResult(false)}
                  style={{
                    position: 'absolute',
                    top: '15px',
                    right: '15px',
                    background: 'none',
                    border: 'none',
                    fontSize: '24px',
                    cursor: 'pointer',
                    color: '#6b7280',
                    width: '32px',
                    height: '32px',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    transition: 'background-color 0.2s'
                  }}
                  onMouseOver={(e) => e.target.style.backgroundColor = '#f3f4f6'}
                  onMouseOut={(e) => e.target.style.backgroundColor = 'transparent'}
                >
                  ✕
                </button>

                {/* Header */}
                <div style={{
                  textAlign: 'center',
                  marginBottom: '25px'
                }}>
                  <h2 style={{
                    color: '#1e40af',
                    margin: '0 0 10px 0',
                    fontSize: '24px',
                    fontWeight: 'bold'
                  }}>
                    🎓 Student Details
                  </h2>
                  <div style={{
                    backgroundColor: '#f0f9ff',
                    border: '2px solid #3b82f6',
                    borderRadius: '8px',
                    padding: '15px',
                    marginTop: '15px'
                  }}>
                    <div style={{ fontSize: '12px', color: '#1e40af', fontWeight: 'bold', marginBottom: '5px' }}>
                      🆔 UNIQUE ID
                    </div>
                    <div style={{ fontSize: '20px', color: '#1e40af', fontWeight: 'bold', letterSpacing: '1px' }}>
                      {searchResult.uniqueId}
                    </div>
                  </div>
                </div>

                {/* Student Information */}
                <div style={{
                  backgroundColor: '#f8fafc',
                  borderRadius: '12px',
                  padding: '20px',
                  marginBottom: '20px'
                }}>
                  <h3 style={{
                    color: '#374151',
                    margin: '0 0 15px 0',
                    fontSize: '18px',
                    fontWeight: '600'
                  }}>
                    📋 Personal Information
                  </h3>
                  
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                    <div>
                      <div style={{ fontSize: '12px', color: '#6b7280', marginBottom: '3px' }}>Full Name</div>
                      <div style={{ fontSize: '16px', fontWeight: '500', color: '#111827' }}>{searchResult.name}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: '12px', color: '#6b7280', marginBottom: '3px' }}>Email</div>
                      <div style={{ fontSize: '14px', color: '#111827', wordBreak: 'break-word' }}>{searchResult.email}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: '12px', color: '#6b7280', marginBottom: '3px' }}>Mobile</div>
                      <div style={{ fontSize: '16px', color: '#111827' }}>{searchResult.mobile || 'Not provided'}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: '12px', color: '#6b7280', marginBottom: '3px' }}>Parent Name</div>
                      <div style={{ fontSize: '16px', color: '#111827' }}>{searchResult.parentName || 'Not provided'}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: '12px', color: '#6b7280', marginBottom: '3px' }}>Parent Mobile</div>
                      <div style={{ fontSize: '16px', color: '#111827' }}>{searchResult.parentMobile || 'Not provided'}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: '12px', color: '#6b7280', marginBottom: '3px' }}>Joined Date</div>
                      <div style={{ fontSize: '16px', color: '#111827' }}>
                        📅 {new Date(searchResult.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Institution Information */}
                <div style={{
                  backgroundColor: '#f0fdf4',
                  borderRadius: '12px',
                  padding: '20px',
                  marginBottom: '20px'
                }}>
                  <h3 style={{
                    color: '#374151',
                    margin: '0 0 15px 0',
                    fontSize: '18px',
                    fontWeight: '600'
                  }}>
                    🏫 Institution Information
                  </h3>
                  
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                    <div>
                      <div style={{ fontSize: '12px', color: '#6b7280', marginBottom: '3px' }}>Institution</div>
                      <div style={{
                        fontSize: '16px',
                        fontWeight: '500',
                        color: '#111827'
                      }}>
                        <span style={{
                          backgroundColor: searchResult.schoolCollege ? '#dcfce7' : '#fee2e2',
                          color: searchResult.schoolCollege ? '#166534' : '#dc2626',
                          padding: '4px 8px',
                          borderRadius: '4px',
                          fontSize: '14px',
                          fontWeight: 'bold'
                        }}>
                          {searchResult.schoolCollege || searchResult.institutionName || 'Not assigned'}
                        </span>
                      </div>
                    </div>
                    <div>
                      <div style={{ fontSize: '12px', color: '#6b7280', marginBottom: '3px' }}>Class/Degree</div>
                      <div style={{ fontSize: '16px', color: '#111827' }}>
                        {searchResult.currentClass || searchResult.degree || 'Not assigned'}
                      </div>
                    </div>
                  </div>

                  {/* Institution Type Badge */}
                  <div style={{
                    marginTop: '15px',
                    textAlign: 'center'
                  }}>
                    <span style={{
                      backgroundColor: searchResult.institutionType === 'School' ? '#8b5cf6' : '#10b981',
                      color: 'white',
                      padding: '8px 16px',
                      borderRadius: '20px',
                      fontSize: '14px',
                      fontWeight: 'bold',
                      display: 'inline-block'
                    }}>
                      {searchResult.institutionType === 'School' ? '🎒 SCHOOL STUDENT' : '🎓 COLLEGE STUDENT'}
                    </span>
                  </div>
                </div>

                {/* Action Buttons */}
                <div style={{
                  display: 'flex',
                  gap: '10px',
                  justifyContent: 'center',
                  marginTop: '25px'
                }}>
                  <button
                    onClick={() => setShowSearchResult(false)}
                    style={{
                      padding: '12px 24px',
                      backgroundColor: '#3b82f6',
                      color: 'white',
                      border: 'none',
                      borderRadius: '8px',
                      fontSize: '16px',
                      cursor: 'pointer',
                      fontWeight: 'bold',
                      transition: 'background-color 0.2s'
                    }}
                    onMouseOver={(e) => e.target.style.backgroundColor = '#2563eb'}
                    onMouseOut={(e) => e.target.style.backgroundColor = '#3b82f6'}
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* School Change Request Review Modal */}
          {showSchoolChangeModal && selectedChangeRequest && (
            <div style={{
              position: 'fixed',
              top: '0',
              left: '0',
              right: '0',
              bottom: '0',
              backgroundColor: 'rgba(0, 0, 0, 0.5)',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              zIndex: '1000'
            }}>
              <div style={{
                backgroundColor: 'white',
                borderRadius: '16px',
                padding: '30px',
                maxWidth: '600px',
                width: '90%',
                maxHeight: '80vh',
                overflowY: 'auto',
                position: 'relative',
                boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)'
              }}>
                {/* Close Button */}
                <button
                  onClick={() => {
                    setShowSchoolChangeModal(false);
                    setSelectedChangeRequest(null);
                  }}
                  style={{
                    position: 'absolute',
                    top: '15px',
                    right: '15px',
                    background: 'none',
                    border: 'none',
                    fontSize: '24px',
                    cursor: 'pointer',
                    color: '#6b7280',
                    width: '32px',
                    height: '32px',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    transition: 'background-color 0.2s'
                  }}
                  onMouseOver={(e) => e.target.style.backgroundColor = '#f3f4f6'}
                  onMouseOut={(e) => e.target.style.backgroundColor = 'transparent'}
                >
                  ✕
                </button>

                {/* Header */}
                <div style={{
                  textAlign: 'center',
                  marginBottom: '25px'
                }}>
                  <h2 style={{
                    color: selectedChangeRequest.requestType === 'current' ? '#dc2626' : 
                           selectedChangeRequest.requestType === 'new' ? '#16a34a' : '#d97706',
                    margin: '0 0 10px 0',
                    fontSize: '24px',
                    fontWeight: 'bold'
                  }}>
                    {selectedChangeRequest.requestType === 'current' ? '🚪 Student Transfer Request' :
                     selectedChangeRequest.requestType === 'new' ? '🎓 Student Admission Request' :
                     '🔄 School Change Request'}
                  </h2>
                  <div style={{
                    backgroundColor: selectedChangeRequest.requestType === 'current' ? '#fee2e2' :
                                   selectedChangeRequest.requestType === 'new' ? '#dcfce7' : '#fef3c7',
                    border: selectedChangeRequest.requestType === 'current' ? '2px solid #ef4444' :
                            selectedChangeRequest.requestType === 'new' ? '2px solid #22c55e' : '2px solid #f59e0b',
                    borderRadius: '8px',
                    padding: '15px',
                    marginTop: '15px'
                  }}>
                    <div style={{ 
                      fontSize: '14px', 
                      color: selectedChangeRequest.requestType === 'current' ? '#991b1b' :
                             selectedChangeRequest.requestType === 'new' ? '#15803d' : '#92400e', 
                      fontWeight: 'bold', 
                      marginBottom: '5px' 
                    }}>
                      🆔 STUDENT UNIQUE ID
                    </div>
                    <div style={{ fontSize: '18px', color: '#1f2937', fontWeight: 'bold', letterSpacing: '1px' }}>
                      {selectedChangeRequest.uniqueId}
                    </div>
                  </div>
                </div>

                {/* Student Information */}
                <div style={{
                  backgroundColor: '#f8fafc',
                  borderRadius: '12px',
                  padding: '20px',
                  marginBottom: '20px'
                }}>
                  <h3 style={{
                    color: '#374151',
                    margin: '0 0 15px 0',
                    fontSize: '18px',
                    fontWeight: '600'
                  }}>
                    📋 Student Information
                  </h3>
                  
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                    <div>
                      <div style={{ fontSize: '12px', color: '#6b7280', marginBottom: '3px' }}>Full Name</div>
                      <div style={{ fontSize: '16px', fontWeight: '500', color: '#111827' }}>{selectedChangeRequest.studentName}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: '12px', color: '#6b7280', marginBottom: '3px' }}>Email</div>
                      <div style={{ fontSize: '14px', color: '#111827', wordBreak: 'break-word' }}>{selectedChangeRequest.email}</div>
                    </div>
                  </div>
                </div>

                {/* Transfer Information */}
                <div style={{
                  backgroundColor: selectedChangeRequest.requestType === 'current' ? '#fef2f2' :
                                 selectedChangeRequest.requestType === 'new' ? '#f0fdf4' : '#f0fdf4',
                  borderRadius: '12px',
                  padding: '20px',
                  marginBottom: '20px'
                }}>
                  <h3 style={{
                    color: '#374151',
                    margin: '0 0 15px 0',
                    fontSize: '18px',
                    fontWeight: '600'
                  }}>
                    🏫 {selectedChangeRequest.requestType === 'current' ? 'Transfer Details' :
                        selectedChangeRequest.requestType === 'new' ? 'Admission Details' : 'Transfer Details'}
                  </h3>
                  
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                    <div>
                      <div style={{ fontSize: '12px', color: '#6b7280', marginBottom: '3px' }}>
                        {selectedChangeRequest.requestType === 'current' ? 'From Institution (Your School)' : 'From Institution'}
                      </div>
                      <div style={{ 
                        fontSize: '16px', 
                        color: '#111827',
                        fontWeight: selectedChangeRequest.requestType === 'current' ? 'bold' : 'normal'
                      }}>
                        {selectedChangeRequest.oldSchool}
                      </div>
                    </div>
                    <div>
                      <div style={{ fontSize: '12px', color: '#6b7280', marginBottom: '3px' }}>
                        {selectedChangeRequest.requestType === 'new' ? 'To Institution (Your School)' : 'To Institution'}
                      </div>
                      <div style={{ 
                        fontSize: '16px', 
                        color: '#111827', 
                        fontWeight: 'bold',
                        color: selectedChangeRequest.requestType === 'new' ? '#059669' : '#111827'
                      }}>
                        {selectedChangeRequest.newSchool}
                      </div>
                    </div>
                    <div>
                      <div style={{ fontSize: '12px', color: '#6b7280', marginBottom: '3px' }}>Academic Year</div>
                      <div style={{ fontSize: '16px', color: '#111827' }}>{selectedChangeRequest.academicYear}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: '12px', color: '#6b7280', marginBottom: '3px' }}>
                        {selectedChangeRequest.requestType === 'new' ? 'Previous School Approved On' : 'Requested On'}
                      </div>
                      <div style={{ fontSize: '16px', color: '#111827' }}>
                        📅 {selectedChangeRequest.requestType === 'new' ? 
                             new Date(selectedChangeRequest.currentSchoolApprovedAt).toLocaleDateString() :
                             new Date(selectedChangeRequest.requestedAt).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Reason for Change */}
                <div style={{
                  backgroundColor: '#fef3c7',
                  borderRadius: '12px',
                  padding: '20px',
                  marginBottom: '25px'
                }}>
                  <h3 style={{
                    color: '#374151',
                    margin: '0 0 15px 0',
                    fontSize: '18px',
                    fontWeight: '600'
                  }}>
                    📝 Reason for Change
                  </h3>
                  <p style={{ 
                    fontSize: '16px', 
                    color: '#1f2937', 
                    lineHeight: '1.5',
                    margin: '0'
                  }}>
                    {selectedChangeRequest.reason}
                  </p>
                </div>

                {/* Action Buttons */}
                <div style={{
                  display: 'flex',
                  gap: '15px',
                  justifyContent: 'center',
                  marginTop: '25px'
                }}>
                  <button
                    onClick={() => {
                      const confirmMessage = selectedChangeRequest.requestType === 'current' ? 
                        'Are you sure you want to approve this student transfer? This will forward the request to the new institution.' :
                        selectedChangeRequest.requestType === 'new' ?
                        'Are you sure you want to approve this student admission? The student will be transferred to your institution.' :
                        'Are you sure you want to approve this school change request?';
                      
                      if (window.confirm(confirmMessage)) {
                        if (selectedChangeRequest.requestType === 'current') {
                          handleApproveCurrentSchool(selectedChangeRequest._id);
                        } else if (selectedChangeRequest.requestType === 'new') {
                          handleApproveNewSchool(selectedChangeRequest._id);
                        } else {
                          handleApproveSchoolChange(selectedChangeRequest._id);
                        }
                      }
                    }}
                    style={{
                      padding: '12px 24px',
                      backgroundColor: selectedChangeRequest.requestType === 'current' ? '#ef4444' :
                                     selectedChangeRequest.requestType === 'new' ? '#22c55e' : '#10b981',
                      color: 'white',
                      border: 'none',
                      borderRadius: '8px',
                      fontSize: '16px',
                      cursor: 'pointer',
                      fontWeight: 'bold',
                      transition: 'background-color 0.2s'
                    }}
                    onMouseOver={(e) => e.target.style.backgroundColor = 
                      selectedChangeRequest.requestType === 'current' ? '#dc2626' :
                      selectedChangeRequest.requestType === 'new' ? '#16a34a' : '#059669'}
                    onMouseOut={(e) => e.target.style.backgroundColor = 
                      selectedChangeRequest.requestType === 'current' ? '#ef4444' :
                      selectedChangeRequest.requestType === 'new' ? '#22c55e' : '#10b981'}
                  >
                    {selectedChangeRequest.requestType === 'current' ? '✅ Approve Transfer' :
                     selectedChangeRequest.requestType === 'new' ? '✅ Approve Admission' :
                     '✅ Approve Request'}
                  </button>
                  <button
                    onClick={() => {
                      const reason = prompt('Please provide reason for rejection:');
                      if (reason && reason.trim()) {
                        handleRejectSchoolChange(selectedChangeRequest._id, reason.trim());
                      }
                    }}
                    style={{
                      padding: '12px 24px',
                      backgroundColor: '#ef4444',
                      color: 'white',
                      border: 'none',
                      borderRadius: '8px',
                      fontSize: '16px',
                      cursor: 'pointer',
                      fontWeight: 'bold',
                      transition: 'background-color 0.2s'
                    }}
                    onMouseOver={(e) => e.target.style.backgroundColor = '#dc2626'}
                    onMouseOut={(e) => e.target.style.backgroundColor = '#ef4444'}
                  >
                    ❌ Reject Request
                  </button>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Home;