// src/components/NGODashboard.jsx
import React, { useEffect, useState } from "react";
import "./requestDashboard.css";

const NGODashboard = () => {
  const [ngo, setNgo] = useState(null);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(null);

  useEffect(() => {
    const stored = localStorage.getItem("ngoUser");
    if (stored) {
      const ngoObj = JSON.parse(stored);
      setNgo(ngoObj);
      fetchRequestsForNgo(ngoObj.ngoType);
    } else {
      setLoading(false);
    }
  }, []);

  const fetchRequestsForNgo = async (ngoType) => {
    try {
      const url = `https://carrier-1-9qft.onrender.com/api/requests/for-ngo?ngoType=${encodeURIComponent(ngoType)}`;
      const resp = await fetch(url);
      const result = await resp.json();
      if (resp.ok && result.success) {
        setRequests(result.requests);
      } else {
        console.error(result.message || "Failed to fetch requests");
      }
    } catch (err) {
      console.error("Network error:", err);
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id, status) => {
    setUpdating(id);
    try {
      const resp = await fetch(`https://carrier-1-9qft.onrender.com/api/requests/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status })
      });
      
      if (resp.ok) {
        setRequests(prev => prev.map(req => 
          req._id === id ? { ...req, status } : req
        ));
      } else {
        const r = await resp.json();
        alert(r.message || "Failed to update status");
      }
    } catch (err) {
      console.error("Network error:", err);
      alert("Network error occurred");
    } finally {
      setUpdating(null);
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading your dashboard...</p>
      </div>
    );
  }

  if (!ngo) {
    return (
      <div className="error-container">
        <div className="error-card">
          <h2>Access Required</h2>
          <p>Please login as an NGO to view the dashboard.</p>
          <button className="primary-btn" onClick={() => window.location.href = "/login"}>
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  const pendingRequests = requests.filter(req => !req.status || req.status === "pending");
  const processedRequests = requests.filter(req => req.status && req.status !== "pending");

  return (
    <div className="ngo-dashboard">
      {/* Header Section */}
      <div className="dashboard-header">
        <div className="header-content">
          <h1>Welcome, {ngo.ngoName}</h1>
          <p>Manage student support requests efficiently</p>
        </div>
        <div className="header-stats">
          <div className="stat-card">
            <h3>{requests.length}</h3>
            <p>Total Requests</p>
          </div>
          <div className="stat-card">
            <h3>{pendingRequests.length}</h3>
            <p>Pending</p>
          </div>
          <div className="stat-card">
            <h3>{ngo.ngoType}</h3>
            <p>Your Specialty</p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="dashboard-content">
        {/* Pending Requests Section */}
        {pendingRequests.length > 0 && (
          <section className="requests-section">
            <h2>Pending Requests ({pendingRequests.length})</h2>
            <div className="requests-grid">
              {pendingRequests.map(request => (
                <RequestCard 
                  key={request._id} 
                  request={request} 
                  onUpdateStatus={updateStatus}
                  updating={updating === request._id}
                  showActions={true}
                />
              ))}
            </div>
          </section>
        )}

        {/* Processed Requests Section */}
        {processedRequests.length > 0 && (
          <section className="requests-section">
            <h2>Processed Requests ({processedRequests.length})</h2>
            <div className="requests-grid">
              {processedRequests.map(request => (
                <RequestCard 
                  key={request._id} 
                  request={request} 
                  onUpdateStatus={updateStatus}
                  updating={updating === request._id}
                  showActions={false}
                />
              ))}
            </div>
          </section>
        )}

        {/* Empty State */}
        {requests.length === 0 && (
          <div className="empty-state">
            <div className="empty-icon">📋</div>
            <h3>No Requests Yet</h3>
            <p>Student requests matching your NGO type will appear here.</p>
          </div>
        )}
      </div>
    </div>
  );
};

// Request Card Component - All details visible, no expansion needed
const RequestCard = ({ request, onUpdateStatus, updating, showActions = true }) => {
  const getStatusConfig = (status) => {
    const config = {
      pending: { class: "pending", label: "Pending", icon: "⏳" },
      accepted: { class: "accepted", label: "Accepted", icon: "✅" },
      rejected: { class: "rejected", label: "Rejected", icon: "❌" }
    };
    return config[status] || config.pending;
  };

  const statusConfig = getStatusConfig(request.status);

  return (
    <div className={`request-card ${statusConfig.class}`}>
      {/* Card Header */}
      <div className="card-header">
        <div className="student-avatar">
          {request.name.charAt(0).toUpperCase()}
        </div>
        <div className="student-info">
          <h4>{request.name}</h4>
          <p className="student-email">{request.email}</p>
        </div>
        <div className={`status-badge ${statusConfig.class}`}>
          <span className="status-icon">{statusConfig.icon}</span>
          {statusConfig.label}
        </div>
      </div>

      {/* Main Content - All details visible */}
      <div className="card-content">
        <div className="request-reason">
          <h5>Support Request</h5>
          <p>{request.reason}</p>
        </div>

        {/* Contact Information */}
        <div className="contact-section">
          <div className="contact-item">
            <span className="contact-icon">📞</span>
            <div className="contact-details">
              <span className="contact-label">Phone</span>
              <span className="contact-value">{request.phone}</span>
            </div>
          </div>
          <div className="contact-item">
            <span className="contact-icon">🌐</span>
            <div className="contact-details">
              <span className="contact-label">Language</span>
              <span className="contact-value">{request.language}</span>
            </div>
          </div>
        </div>

        {/* Additional Information */}
        {request.additionalInfo && (
          <div className="additional-info-section">
            <h6>Additional Notes</h6>
            <p>{request.additionalInfo}</p>
          </div>
        )}

        {/* Submission Date */}
        <div className="submission-date">
          <span className="date-icon">📅</span>
          Submitted: {new Date(request.submittedAt).toLocaleDateString()}
        </div>
      </div>

      {/* Action Buttons - Always visible for pending requests */}
      {showActions && (!request.status || request.status === "pending") && (
        <div className="card-actions">
          <button 
            className="btn btn-accept"
            onClick={() => onUpdateStatus(request._id, "accepted")}
            disabled={updating}
          >
            <span className="btn-icon">✓</span>
            {updating ? "Updating..." : "Accept"}
          </button>
          <button 
            className="btn btn-reject"
            onClick={() => onUpdateStatus(request._id, "rejected")}
            disabled={updating}
          >
            <span className="btn-icon">✗</span>
            {updating ? "Updating..." : "Reject"}
          </button>
        </div>
      )}
    </div>
  );
};

export default NGODashboard;