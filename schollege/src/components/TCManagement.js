import React, { useState, useEffect } from 'react';
import './TCManagement.css';

const TCManagement = () => {
  // ... (Keep all your existing state: searchUniqueId, searchResult, etc.) ...
  const [searchUniqueId, setSearchUniqueId] = useState('');
  const [searchResult, setSearchResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [tcList, setTcList] = useState([]);
  const [showIssueForm, setShowIssueForm] = useState(false);
  
  // Issue TC Form Data
  const [tcFormData, setTcFormData] = useState({
    reasonForLeaving: '',
    remarks: '',
    hasDues: false,
    duesAmount: 0
  });

  // ... (Keep existing fetch functions: searchStudent, etc.) ...
  // Filter and List State
  const [allStudents, setAllStudents] = useState([]);
  const [filteredStudents, setFilteredStudents] = useState([]);
  const [selectedClass, setSelectedClass] = useState('all');
  const [selectedYear, setSelectedYear] = useState('all');
  const [selectedSession, setSelectedSession] = useState('all');
  const [searchName, setSearchName] = useState('');
  const [showStudentList, setShowStudentList] = useState(false);
  
  // Dropdown Data
  const [availableClasses, setAvailableClasses] = useState([]);
  const [availableYears, setAvailableYears] = useState([]);
  const [availableSessions, setAvailableSessions] = useState([]);
  const [user, setUser] = useState(null);

  // TC Edit/Management State
  const [tcSearchResult, setTcSearchResult] = useState(null);
  const [tcSearchUniqueId, setTcSearchUniqueId] = useState('');
  const [showTcManagement, setShowTcManagement] = useState(false);
  const [tcUpdateMode, setTcUpdateMode] = useState(false);
  
  // Data for editing a TC
  const [tcUpdateData, setTcUpdateData] = useState({
    tcIssued: false, 
    tcNumber: '',
    remarks: ''
  });

  // --- NEW FUNCTION: Handle Dropdown Change ---
  const handleStatusChange = async (newStatus) => {
    if (!searchResult) return;
    
    // newStatus will be "true" or "false" (string from select)
    const isApproved = newStatus === 'true';

    setLoading(true);
    try {
      const response = await fetch('/api/tc/toggle-status', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          studentId: searchResult._id,
          status: isApproved
        })
      });

      const data = await response.json();

      if (data.success) {
        // Update local state immediately to reflect change
        setSearchResult(data.student);
        alert(`Status updated successfully to: ${isApproved ? 'Approved' : 'Not Approved'}`);
        
        // Optional: Refresh the main list if needed
        fetchAllStudents(); 
      } else {
        alert(data.message || 'Failed to update status');
      }
    } catch (err) {
      console.error(err);
      alert('Error updating status');
    } finally {
      setLoading(false);
    }
  };

  // ... (Keep searchStudent, issueTC, markAsDropout functions as they were) ...
  
  // 1. Search Student Logic (Kept mostly same, ensures form opens)
  const searchStudent = async () => {
    if (!searchUniqueId.trim()) { setError('Please enter a Unique ID'); return; }
    setLoading(true); setError('');
    try {
      const response = await fetch(`/api/tc/search/${searchUniqueId}`, {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      const data = await response.json();
      if (data.success) {
        setSearchResult(data.student);
        setShowIssueForm(true);
      } else {
        setError(data.message || 'Student not found');
        setSearchResult(null);
        setShowIssueForm(false);
      }
    } catch (err) { setError('Error searching student'); } 
    finally { setLoading(false); }
  };

    // 2. Search Student for Editing
    const searchTcStudent = async () => {
        if (!tcSearchUniqueId.trim()) { setError('Please enter a Unique ID to edit'); return; }
        setLoading(true); setError('');
        try {
          const response = await fetch(`/api/tc/search/${tcSearchUniqueId}`, {
            headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
          });
          const data = await response.json();
          if (data.success) {
            setTcSearchResult(data.student);
            setTcUpdateData({
              tcIssued: data.student.tcIssued || false,
              tcNumber: data.student.tcNumber || '',
              remarks: data.student.remarks || ''
            });
          } else { setError(data.message || 'Student not found'); setTcSearchResult(null); }
        } catch (err) { setError('Error searching student for editing'); } finally { setLoading(false); }
      };
    
      // 3. Issue TC Logic
      const issueTC = async (student) => {
        const studentData = student || searchResult;
        if (!studentData) return;
        setLoading(true); setError('');
        try {
          const response = await fetch('/api/tc/issue', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${localStorage.getItem('token')}` },
            body: JSON.stringify({
              studentId: studentData._id,
              reasonForLeaving: tcFormData.reasonForLeaving || 'School transfer requested',
              remarks: tcFormData.remarks || 'TC issued as per parent request',
              hasDues: tcFormData.hasDues,
              duesAmount: tcFormData.duesAmount
            })
          });
          const data = await response.json();
          if (data.success) {
            alert('TC issued successfully!');
            setSearchResult(data.student); // Update local result
            setTcFormData({ reasonForLeaving: '', remarks: '', hasDues: false, duesAmount: 0 });
            fetchAllStudents();
          } else { setError(data.message || 'Error issuing TC'); }
        } catch (err) { setError('Error issuing TC'); } finally { setLoading(false); }
      };

     // 4. Update TC Status (Approved/Not Approved/Edit)
  const updateTcStatus = async (studentId, updateData) => {
    setLoading(true);
    try {
      const response = await fetch(`/api/tc/update/${studentId}`, {
        method: 'PUT', // or POST depending on your backend route
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(updateData)
      });
      
      const data = await response.json();
      
      if (data.success) {
        alert('TC Details updated successfully');
        setTcUpdateMode(false);
        fetchTCList();
        fetchAllStudents();
        // Refresh the current view
        searchTcStudent(); 
      } else {
        setError(data.message || 'Failed to update TC');
      }
    } catch (err) {
      setError('Error updating TC details');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // 5. Mark as Dropout
  const markAsDropout = async (student) => {
    if (!window.confirm(`Are you sure you want to mark ${student.name} (${student.uniqueId}) as a dropout?`)) {
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/dropout/mark', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          studentIds: [student._id],
          remarks: 'Marked as dropout by school admin'
        })
      });

      const data = await response.json();

      if (data.success) {
        alert('Student marked as dropout successfully!');
        fetchAllStudents();
        // If this student was currently searched, refresh search result
        if (searchResult && searchResult._id === student._id) {
            searchStudent();
        }
      } else {
        setError(data.message);
      }
    } catch (err) {
      setError('Error marking dropout');
    } finally {
      setLoading(false);
    }
  };

  // 6. Fetch Data Functions (Lists, User)
  const fetchAllStudents = async () => {
    try {
      const response = await fetch('/api/session/students', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      const data = await response.json();

      if (data.success) {
        setAllStudents(data.students);
        setFilteredStudents(data.students);
        
        // Extract filters
        const classes = [...new Set(data.students.map(s => s.class))].sort();
        const years = [...new Set(data.students.map(s => {
          const session = s.sessions?.find(sess => sess.status === 'active');
          return session ? session.academicYear : 'Current';
        }))].sort();
        
        setAvailableClasses(classes);
        setAvailableYears(years);
        setAvailableSessions(['all', 'active', 'promoted', 'repeater', 'waiting', 'passed-out', 'transferred', 'dropout']);
      }
    } catch (err) {
      console.error('Error fetching students:', err);
    }
  };

  const fetchTCList = async () => {
    try {
      const response = await fetch('/api/tc/school', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      const data = await response.json();
      if (data.success) setTcList(data.tcs);
    } catch (err) {
      console.error('Error fetching TC list:', err);
    }
  };

  const fetchUser = async () => {
    try {
      const response = await fetch('/api/institution/profile', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      const data = await response.json();
      if (data) setUser(data);
    } catch (err) {
      console.error('Error fetching user:', err);
    }
  };

  // Manual Logout
  const handleLogout = () => {
    if (window.confirm('Are you sure you want to logout?')) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/institution/login';
    }
  };

  // --- USE EFFECTS ---
  
  // Initial Load
  useEffect(() => {
    fetchTCList();
    fetchAllStudents();
    fetchUser();
  }, []);

  // Filtering Logic
  useEffect(() => {
    let filtered = allStudents;

    if (selectedClass !== 'all') filtered = filtered.filter(s => s.class === selectedClass);
    
    if (selectedYear !== 'all') {
      filtered = filtered.filter(s => {
        const session = s.sessions?.find(sess => sess.academicYear === selectedYear);
        return session;
      });
    }

    if (selectedSession !== 'all') {
      filtered = filtered.filter(s => {
        const session = s.sessions?.find(sess => sess.status === selectedSession);
        return session;
      });
    }

    if (searchName.trim() || searchUniqueId.trim()) {
      filtered = filtered.filter(s => {
        const nameMatch = searchName.trim() && s.name.toLowerCase().includes(searchName.toLowerCase());
        const idMatch = searchUniqueId.trim() && s.uniqueId.toLowerCase().includes(searchUniqueId.toLowerCase());
        return nameMatch || idMatch;
      });
    }
    setFilteredStudents(filtered);
  }, [allStudents, selectedClass, selectedYear, selectedSession, searchName, searchUniqueId]);

  // Verify TC Helper
  const verifyTC = async (tcNumber) => {
    try {
      const response = await fetch(`/api/tc/verify/${tcNumber}`);
      const data = await response.json();
      if (data.success) {
        alert(`TC Verified!\nStudent: ${data.tc.studentName}\nStatus: ${data.tc.tcStatus}`);
      } else {
        alert('TC not found or invalid');
      }
    } catch (err) {
      alert('Error verifying TC');
    }
  };


  return (
    <div className="tc-management">
      <div className="tc-header">
        <h2>Transfer Certificate Management</h2>
        <p>Issue and manage transfer certificates for students</p>
      </div>

      {/* SEARCH SECTION */}
      <div className="search-section">
        <h3>Search Student (To Issue TC or Dropout)</h3>
        <div className="search-bar">
          <input
            type="text"
            placeholder="Enter Student Unique ID"
            value={searchUniqueId}
            onChange={(e) => setSearchUniqueId(e.target.value.toUpperCase())}
            onKeyPress={(e) => e.key === 'Enter' && searchStudent()}
          />
          <button onClick={searchStudent} disabled={loading}>Search</button>
        </div>
        {error && <div className="error-message">{error}</div>}
      </div>

      {/* --- MODIFIED RESULT SECTION --- */}
      {searchResult && showIssueForm && (
        <div className="student-result">
          <h3>Student Details & Management</h3>
          
          <div className="student-info-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', background: '#f8f9fa', padding: '15px', borderRadius: '8px', border: '1px solid #ddd' }}>
            {/* Left Side: Details */}
            <div className="info-left">
               <p><strong>Name:</strong> {searchResult.name}</p>
               <p><strong>ID:</strong> {searchResult.uniqueId}</p>
               <p><strong>Class:</strong> {searchResult.class}</p>
            </div>

            {/* Right Side: TC STATUS DROPDOWN (The new requirement) */}
            <div className="info-right" style={{ textAlign: 'right' }}>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>TC Status:</label>
              <select 
                value={searchResult.tcIssued ? 'true' : 'false'}
                onChange={(e) => handleStatusChange(e.target.value)}
                style={{
                  padding: '8px',
                  borderRadius: '5px',
                  border: '1px solid #ccc',
                  background: searchResult.tcIssued ? '#d4edda' : '#f8d7da',
                  color: searchResult.tcIssued ? '#155724' : '#721c24',
                  fontWeight: 'bold',
                  cursor: 'pointer'
                }}
                disabled={loading}
              >
                <option value="false">❌ Not Approved / Not Issued</option>
                <option value="true">✅ Approved / Issued</option>
              </select>
              <p style={{fontSize: '0.8rem', color: '#666', marginTop: '5px'}}>
                Changing this updates the database immediately.
              </p>
            </div>
          </div>

          {/* Issue TC Form (Only shows if you want to add specific details) */}
          <div className="tc-form" style={{ marginTop: '20px' }}>
            <h4>Add TC Details / Remarks</h4>
            <div className="form-group">
              <label>Reason:</label>
              <textarea value={tcFormData.reasonForLeaving} onChange={(e) => setTcFormData({...tcFormData, reasonForLeaving: e.target.value})} />
            </div>
            
            <div className="action-buttons-row" style={{display:'flex', gap: '10px', marginTop: '15px'}}>
               {/* Note: issueTC also sets Approved to true, but now you have the dropdown above too */}
               <button onClick={issueTC} disabled={loading} className="issue-tc-btn">Update Details & Save</button>
               
               <button 
                 onClick={() => markAsDropout(searchResult)} 
                 disabled={loading} 
                 className="dropout-btn-small" 
                 style={{background: '#dc3545', color: 'white'}}
               >
                 Mark as Dropout
               </button>
            </div>
          </div>
        </div>
      )}

      {/* ... (Rest of your component: List, Edit Section, etc.) ... */}
      
       {/* 2. STUDENT LIST TOGGLE */}
       <div className="student-list-section">
        <div className="list-header">
          <h3>Student List</h3>
          <button className="toggle-list-btn" onClick={() => setShowStudentList(!showStudentList)}>
            {showStudentList ? 'Hide List' : 'Show List'}
          </button>
        </div>

        {showStudentList && (
          <>
            <div className="filters-section">
                {/* Simplified Filters UI */}
                <div className="filters-row">
                    <select value={selectedClass} onChange={(e) => setSelectedClass(e.target.value)}>
                        <option value="all">All Classes</option>
                        {availableClasses.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                    <select value={selectedSession} onChange={(e) => setSelectedSession(e.target.value)}>
                        <option value="all">All Status</option>
                        {availableSessions.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                    <input type="text" placeholder="Search Name..." value={searchName} onChange={(e) => setSearchName(e.target.value)} />
                </div>
            </div>
            
            <div className="students-table-container">
              <table className="students-table">
                <thead>
                  <tr>
                    <th>Unique ID</th>
                    <th>Name</th>
                    <th>Class</th>
                    <th>TC Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredStudents.map((student) => (
                    <tr key={student._id}>
                      <td>{student.uniqueId}</td>
                      <td>{student.name}</td>
                      <td>{student.class}</td>
                      <td>
                        <span className={`tc-status-badge ${student.tcIssued ? 'issued' : 'not-issued'}`}>
                          {student.tcIssued ? '📜 Issued' : '❌ Not Issued'}
                        </span>
                      </td>
                      <td>
                        <div className="action-buttons">
                            {!student.tcIssued && (
                                <button className="issue-tc-btn-small" onClick={() => issueTC(student)}>Issue TC</button>
                            )}
                             <button className="dropout-btn-small" onClick={() => markAsDropout(student)}>Mark Dropout</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

     {/* 4. EDIT TC / MANAGE DROPOUT SECTION */}
      <div className="tc-management-section" style={{marginTop: '40px', borderTop: '2px solid #eee', paddingTop: '20px'}}>
        <div className="section-header">
          <h3>✏️ Edit / Update TC Status</h3>
          <button className="toggle-tc-btn" onClick={() => setShowTcManagement(!showTcManagement)}>
            {showTcManagement ? 'Hide Edit Section' : 'Show Edit Section'}
          </button>
        </div>

        {showTcManagement && (
          <div className="tc-search-section">
            <h4>Search Student to Edit</h4>
            <div className="tc-search-bar">
              <input
                type="text"
                placeholder="Enter Student Unique ID"
                value={tcSearchUniqueId}
                onChange={(e) => setTcSearchUniqueId(e.target.value.toUpperCase())}
                onKeyPress={(e) => e.key === 'Enter' && searchTcStudent()}
              />
              <button onClick={searchTcStudent} disabled={loading}>Search</button>
            </div>
          </div>
        )}

        {showTcManagement && tcSearchResult && (
          <div className="tc-student-details">
            <div className="student-info-grid">
               <div className="info-item"><strong>Name:</strong> {tcSearchResult.name}</div>
               <div className="info-item"><strong>ID:</strong> {tcSearchResult.uniqueId}</div>
               <div className="info-item"><strong>Current Status:</strong> {tcSearchResult.tcIssued ? 'Approved / Issued' : 'Not Approved'}</div>
            </div>

            <div className="tc-actions">
              {tcUpdateMode ? (
                <div className="tc-update-form" style={{background: '#f9f9f9', padding: '15px', borderRadius: '8px'}}>
                  <h5>Update Status</h5>
                  <div className="form-group">
                    <label style={{display: 'flex', alignItems: 'center', gap: '10px', fontSize: '16px', fontWeight: 'bold'}}>
                      <input
                        type="checkbox"
                        checked={tcUpdateData.tcIssued}
                        onChange={(e) => setTcUpdateData({...tcUpdateData, tcIssued: e.target.checked})}
                        style={{width: '20px', height: '20px'}}
                      />
                      TC Approved / Issued
                    </label>
                  </div>
                  <div className="form-group">
                    <label>TC Number:</label>
                    <input
                      type="text"
                      value={tcUpdateData.tcNumber}
                      onChange={(e) => setTcUpdateData({...tcUpdateData, tcNumber: e.target.value})}
                      disabled={!tcUpdateData.tcIssued}
                    />
                  </div>
                  <div className="form-group">
                    <label>Remarks:</label>
                    <textarea
                      value={tcUpdateData.remarks}
                      onChange={(e) => setTcUpdateData({...tcUpdateData, remarks: e.target.value})}
                    />
                  </div>
                  <div className="form-actions">
                    <button className="save-btn" onClick={() => updateTcStatus(tcSearchResult._id, tcUpdateData)}>💾 Save Changes</button>
                    <button className="cancel-btn" onClick={() => setTcUpdateMode(false)}>❌ Cancel</button>
                  </div>
                </div>
              ) : (
                <div className="tc-action-buttons">
                  <button className="edit-tc-btn" onClick={() => setTcUpdateMode(true)}>✏️ Edit Status / Remarks</button>
                  <button className="dropout-btn-small" onClick={() => markAsDropout(tcSearchResult)}>🚨 Mark as Dropout</button>
                  <button className="cancel-btn" onClick={() => setTcSearchResult(null)}>Clear</button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

       {/* 5. VERIFY TC WIDGET */}
       <div className="tc-verification">
        <h3>Verify TC Validity</h3>
        <div className="verification-form">
          <input type="text" placeholder="Enter TC Number" id="verifyTcNumber" />
          <button onClick={() => {
            const val = document.getElementById('verifyTcNumber').value;
            if (val) verifyTC(val);
          }}>Verify</button>
        </div>
      </div>

    </div>
  );
};

export default TCManagement;