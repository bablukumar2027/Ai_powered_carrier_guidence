import React, { useState, useEffect } from 'react';
import { useAuth } from './contexts/AuthContext';
import './StudentRequests.css';

const StudentRequests = () => {
    const { token, user, handleAuthError } = useAuth();
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        if (token && user) {
            fetchRequests();
        }
    }, [token, user]);

    const fetchRequests = async () => {
        if (!token) {
            setError('Authentication required');
            setLoading(false);
            return;
        }

        try {
            const response = await fetch(`http://localhost:8000/api/student-requests/institution`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                },
            });

            if (response.status === 401) {
                handleAuthError(401);
                return;
            }

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || 'Failed to fetch requests');
            }

            const data = await response.json();
            setRequests(data.requests || []);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleApprove = async (requestId) => {
        if (!token) {
            setError('Authentication required');
            return;
        }

        try {
            const request = requests.find(req => req._id === requestId);
            
            // Check TC status before approving (Merged from HEAD)
            if (request && request.uniqueId) {
                try {
                    const tcResponse = await fetch(`http://localhost:8000/api/tc/check-status/${request.uniqueId}`);
                    const tcData = await tcResponse.json();
                    
                    if (tcData.success && tcData.tcIssued) {
                        alert(`⚠️ TC Already Issued!\n\nTC Number: ${tcData.tcNumber}\nIssued Date: ${new Date(tcData.tcIssuedDate).toLocaleDateString()}\n\nThis student already has a transfer certificate and cannot be admitted without proper transfer process.`);
                        return;
                    }
                } catch (tcError) {
                    console.log('TC check failed, proceeding with approval:', tcError);
                }
            }

            const response = await fetch(`http://localhost:8000/api/student-requests/${requestId}/approve`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                },
            });

            if (response.status === 401) {
                handleAuthError(401);
                return;
            }

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || 'Failed to approve request');
            }

            // Remove approved request from list
            setRequests(requests.filter(req => req._id !== requestId));
            
            // Trigger custom event to notify ApprovedStudents component
            window.dispatchEvent(new CustomEvent('studentApproved', {
                detail: { requestId, timestamp: new Date() }
            }));
            
            alert('Student request approved successfully! Added to All Students section.');
        } catch (err) {
            setError(err.message);
            alert('Error approving request: ' + err.message);
        }
    };

    const handleReject = async (requestId) => {
        if (!token) {
            setError('Authentication required');
            return;
        }

        const rejectionReason = prompt('Please provide a reason for rejection (optional):');
        
        try {
            const response = await fetch(`http://localhost:8000/api/student-requests/${requestId}/reject`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                },
                body: JSON.stringify({
                    rejectionReason: rejectionReason || '',
                }),
            });

            if (response.status === 401) {
                handleAuthError(401);
                return;
            }

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || 'Failed to reject request');
            }

            // Remove the rejected request from the list
            setRequests(requests.filter(req => req._id !== requestId));
            alert('Student request rejected successfully!');
        } catch (err) {
            setError(err.message);
            alert('Error rejecting request: ' + err.message);
        }
    };

    if (loading) {
        return <div className="loading">Loading student requests...</div>;
    }

    if (!token) {
        return <div className="error">Authentication required. Please login again.</div>;
    }

    if (error) {
        return <div className="error">Error: {error}</div>;
    }

    return (
        <div className="student-requests-container">
            <div className="requests-header">
                <h2>Student Registration Requests</h2>
                <p>Review and approve student registration requests for your institution</p>
            </div>

            {requests.length === 0 ? (
                <div className="no-requests">
                    <div className="no-requests-icon">📋</div>
                    <h3>No Pending Requests</h3>
                    <p>There are no student registration requests waiting for approval.</p>
                </div>
            ) : (
                <div className="requests-list">
                    {requests.map((request) => (
                        <div key={request._id} className="request-card">
                            <div className="request-header">
                                <h3>{request.name}</h3>
                                <span className="request-type">{request.institutionType}</span>
                            </div>
                            
                            {/* Unique ID Display */}
                            {request.uniqueId && (
                                <div className="unique-id-display" style={{ 
                                    backgroundColor: '#dbeafe', 
                                    border: '1px solid #3b82f6', 
                                    borderRadius: '5px', 
                                    padding: '10px', 
                                    margin: '10px 0',
                                    textAlign: 'center'
                                }}>
                                    <div style={{ fontSize: '12px', color: '#1e40af', fontWeight: 'bold', marginBottom: '3px' }}>
                                        🆔 UNIQUE ID
                                    </div>
                                    <div style={{ fontSize: '16px', color: '#1e40af', fontWeight: 'bold', letterSpacing: '1px' }}>
                                        {request.uniqueId}
                                    </div>
                                </div>
                            )}
                            
                            <div className="request-details">
                                <div className="detail-row">
                                    <span className="label">Email:</span>
                                    <span className="value">{request.email}</span>
                                </div>
                                <div className="detail-row">
                                    <span className="label">Mobile:</span>
                                    <span className="value">{request.mobile || 'Not provided'}</span>
                                </div>
                                <div className="detail-row">
                                    <span className="label">Institution:</span>
                                    <span className="value">{request.schoolCollege || request.otherCourse || 'Not specified'}</span>
                                </div>
                                {request.institutionType === 'School' && request.currentClass && (
                                    <div className="detail-row">
                                        <span className="label">Class:</span>
                                        <span className="value">{request.currentClass}</span>
                                    </div>
                                )}
                                {request.institutionType === 'College' && (
                                    <>
                                        {request.degree && (
                                            <div className="detail-row">
                                                <span className="label">Degree:</span>
                                                <span className="value">{request.degree}</span>
                                            </div>
                                        )}
                                        {request.year && (
                                            <div className="detail-row">
                                                <span className="label">Year:</span>
                                                <span className="value">{request.year}</span>
                                            </div>
                                        )}
                                    </>
                                )}
                                <div className="detail-row">
                                    <span className="label">Applied:</span>
                                    <span className="value">{new Date(request.createdAt).toLocaleDateString()}</span>
                                </div>
                            </div>

                            <div className="request-actions">
                                <button 
                                    className="approve-btn"
                                    onClick={() => handleApprove(request._id)}
                                >
                                    ✓ Approve
                                </button>
                                <button 
                                    className="reject-btn"
                                    onClick={() => handleReject(request._id)}
                                >
                                    ✗ Reject
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default StudentRequests;