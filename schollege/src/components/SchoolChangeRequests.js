import React, { useState, useEffect } from 'react';
import './SchoolChangeRequests.css';

const SchoolChangeRequests = () => {
    const [currentSchoolRequests, setCurrentSchoolRequests] = useState([]);
    const [newSchoolRequests, setNewSchoolRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [activeTab, setActiveTab] = useState('current'); // 'current' or 'new'
    const [user, setUser] = useState(null);

    useEffect(() => {
        fetchRequests();
    }, []);

    const fetchRequests = async () => {
        try {
            const token = localStorage.getItem('token');
            
            // Fetch current school requests (pending approval)
            const currentResponse = await fetch(`http://localhost:8000/api/student-requests/school-change/pending-current`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                },
            });

            // Fetch new school requests (approved by current, pending new approval)
            const newResponse = await fetch(`http://localhost:8000/api/student-requests/school-change/pending-new`, {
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

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleApproveCurrent = async (requestId) => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`http://localhost:8000/api/student-requests/school-change/${requestId}/approve-current`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                },
            });

            if (!response.ok) {
                throw new Error('Failed to approve transfer request');
            }

            // Refresh requests
            fetchRequests();
            alert('✅ Student transfer approved! Request forwarded to new institution.');
        } catch (err) {
            setError(err.message);
            alert('❌ Error: ' + err.message);
        }
    };

    const handleApproveNew = async (requestId) => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`http://localhost:8000/api/student-requests/school-change/${requestId}/approve-new`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                },
            });

            if (!response.ok) {
                throw new Error('Failed to approve admission request');
            }

            // Refresh requests
            fetchRequests();
            alert('✅ Student admission approved! Student has been transferred to your institution.');
        } catch (err) {
            setError(err.message);
            alert('❌ Error: ' + err.message);
        }
    };

    const handleReject = async (requestId, rejectionReason = '') => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`http://localhost:8000/api/student-requests/school-change/${requestId}/reject`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                },
                body: JSON.stringify({ rejectionReason }),
            });

            if (!response.ok) {
                throw new Error('Failed to reject request');
            }

            // Refresh requests
            fetchRequests();
            alert('✅ Request rejected successfully.');
        } catch (err) {
            setError(err.message);
            alert('❌ Error: ' + err.message);
        }
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'short',
            year: 'numeric'
        });
    };

    if (loading) {
        return (
            <div className="school-change-loading">
                <div className="spinner"></div>
                <p>Loading school change requests...</p>
            </div>
        );
    }

    return (
        <div className="school-change-requests-container">
            <div className="school-change-requests-header">
                <h2>🏫 School Change Requests</h2>
                <p>Manage student transfer and admission requests</p>
            </div>

            {error && (
                <div className="error-message">
                    ❌ {error}
                </div>
            )}

            {/* Tab Navigation */}
            <div className="tab-navigation">
                <button
                    className={`tab-button ${activeTab === 'current' ? 'active' : ''}`}
                    onClick={() => setActiveTab('current')}
                >
                    <span className="tab-badge">{currentSchoolRequests.length}</span>
                    Outgoing Transfers
                </button>
                <button
                    className={`tab-button ${activeTab === 'new' ? 'active' : ''}`}
                    onClick={() => setActiveTab('new')}
                >
                    <span className="tab-badge">{newSchoolRequests.length}</span>
                    Incoming Admissions
                </button>
            </div>

            {/* Current School Requests - Outgoing Transfers */}
            {activeTab === 'current' && (
                <div className="requests-section">
                    <div className="section-header">
                        <h3>📤 Outgoing Transfer Requests</h3>
                        <p>Students requesting to transfer from your institution</p>
                    </div>

                    {currentSchoolRequests.length === 0 ? (
                        <div className="no-requests">
                            <div className="no-requests-icon">📋</div>
                            <h4>No Pending Transfer Requests</h4>
                            <p>There are currently no students requesting to transfer from your institution.</p>
                        </div>
                    ) : (
                        <div className="requests-list">
                            {currentSchoolRequests.map((request) => (
                                <div key={request._id} className="request-card outgoing">
                                    <div className="request-header">
                                        <div className="student-info">
                                            <h4>{request.studentName}</h4>
                                            <p className="unique-id">ID: {request.uniqueId}</p>
                                        </div>
                                        <div className="request-status pending">
                                            Pending Approval
                                        </div>
                                    </div>

                                    <div className="request-details">
                                        <div className="detail-row">
                                            <span className="label">Email:</span>
                                            <span className="value">{request.email}</span>
                                        </div>
                                        <div className="detail-row">
                                            <span className="label">Current Institution:</span>
                                            <span className="value">{request.oldSchool}</span>
                                        </div>
                                        <div className="detail-row">
                                            <span className="label">Requested Institution:</span>
                                            <span className="value highlight">{request.newSchool}</span>
                                        </div>
                                        <div className="detail-row">
                                            <span className="label">Academic Year:</span>
                                            <span className="value">{request.academicYear}</span>
                                        </div>
                                        <div className="detail-row">
                                            <span className="label">Reason:</span>
                                            <span className="value reason-text">{request.reason}</span>
                                        </div>
                                        <div className="detail-row">
                                            <span className="label">Requested On:</span>
                                            <span className="value">{formatDate(request.requestedAt)}</span>
                                        </div>
                                    </div>

                                    <div className="request-actions">
                                        <button
                                            className="approve-btn"
                                            onClick={() => handleApproveCurrent(request._id)}
                                        >
                                            ✅ Approve Transfer
                                        </button>
                                        <button
                                            className="reject-btn"
                                            onClick={() => {
                                                const reason = prompt('Please enter rejection reason:');
                                                if (reason) {
                                                    handleReject(request._id, reason);
                                                }
                                            }}
                                        >
                                            ❌ Reject Request
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* New School Requests - Incoming Admissions */}
            {activeTab === 'new' && (
                <div className="requests-section">
                    <div className="section-header">
                        <h3>📥 Incoming Admission Requests</h3>
                        <p>Students approved by their current institution for transfer to yours</p>
                    </div>

                    {newSchoolRequests.length === 0 ? (
                        <div className="no-requests">
                            <div className="no-requests-icon">📋</div>
                            <h4>No Pending Admission Requests</h4>
                            <p>There are currently no students awaiting admission to your institution.</p>
                        </div>
                    ) : (
                        <div className="requests-list">
                            {newSchoolRequests.map((request) => (
                                <div key={request._id} className="request-card incoming">
                                    <div className="request-header">
                                        <div className="student-info">
                                            <h4>{request.studentName}</h4>
                                            <p className="unique-id">ID: {request.uniqueId}</p>
                                        </div>
                                        <div className="request-status approved">
                                            Approved by Current
                                        </div>
                                    </div>

                                    <div className="request-details">
                                        <div className="detail-row">
                                            <span className="label">Email:</span>
                                            <span className="value">{request.email}</span>
                                        </div>
                                        <div className="detail-row">
                                            <span className="label">Previous Institution:</span>
                                            <span className="value">{request.oldSchool}</span>
                                        </div>
                                        <div className="detail-row">
                                            <span className="label">Your Institution:</span>
                                            <span className="value highlight">{request.newSchool}</span>
                                        </div>
                                        <div className="detail-row">
                                            <span className="label">Academic Year:</span>
                                            <span className="value">{request.academicYear}</span>
                                        </div>
                                        <div className="detail-row">
                                            <span className="label">Reason:</span>
                                            <span className="value reason-text">{request.reason}</span>
                                        </div>
                                        <div className="detail-row">
                                            <span className="label">Current Approved On:</span>
                                            <span className="value">{formatDate(request.currentSchoolApprovedAt)}</span>
                                        </div>
                                    </div>

                                    <div className="request-actions">
                                        <button
                                            className="approve-btn final"
                                            onClick={() => handleApproveNew(request._id)}
                                        >
                                            ✅ Approve Admission
                                        </button>
                                        <button
                                            className="reject-btn"
                                            onClick={() => {
                                                const reason = prompt('Please enter rejection reason:');
                                                if (reason) {
                                                    handleReject(request._id, reason);
                                                }
                                            }}
                                        >
                                            ❌ Reject Request
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}
        
            
            <div className="process-info">
                <h3>📋 Process Information</h3>
                <div className="process-grid">
                    <div className="process-card">
                        <h4>📤 Outgoing Transfers</h4>
                        <p>When students request to leave your institution:</p>
                        <ol>
                            <li>Review the student's transfer request</li>
                            <li>Approve if all requirements are met</li>
                            <li>Request is forwarded to the new institution</li>
                            <li>Student is removed from your active records</li>
                        </ol>
                    </div>
                    <div className="process-card">
                        <h4>📥 Incoming Admissions</h4>
                        <p>When students request to join your institution:</p>
                        <ol>
                            <li>Review requests approved by previous institution</li>
                            <li>Verify admission requirements</li>
                            <li>Approve to complete the transfer</li>
                            <li>Student is added to your institution records</li>
                        </ol>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SchoolChangeRequests;