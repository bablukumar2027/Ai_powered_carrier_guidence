import React, { useEffect, useState } from "react";
import "./VolunteerRequest.css";

const NGOVolunteers = () => {
  const [volunteers, setVolunteers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [filter, setFilter] = useState("all"); // "all", "pending", "accepted", "rejected"

  // Fetch all volunteers from backend
  const fetchVolunteers = async () => {
    try {
      const res = await fetch("https://carrier-1-9qft.onrender.com/api/volunteers");
      const data = await res.json();
      // Ensure we always have an array
      setVolunteers(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Failed to fetch volunteers:", err);
      setVolunteers([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVolunteers();
  }, []);

  // --- Action Handlers ---

  const handleAction = async (id, action) => {
    // action: 'accept', 'reject', or 'delete'
    if (action === 'delete' && !window.confirm("Are you sure you want to delete this volunteer?")) return;

    setUpdatingId(id);
    
    let url = "";
    let method = "PUT";

    // Determine URL based on action
    if (action === 'accept') {
        url = `https://carrier-1-9qft.onrender.com/api/volunteers/accept/${id}`;
    } else if (action === 'reject') {
        url = `https://carrier-1-9qft.onrender.com/api/volunteers/reject/${id}`;
    } else if (action === 'delete') {
        url = `https://carrier-1-9qft.onrender.com/api/volunteers/${id}`;
        method = "DELETE";
    }

    try {
      const res = await fetch(url, {
        method: method,
        headers: { 'Content-Type': 'application/json' },
      });
      
      const data = await res.json();

      if (res.ok) {
        // Refresh list to see changes
        await fetchVolunteers();
        // Optional: alert(data.message || `Volunteer ${action}ed successfully`);
      } else {
        alert(data.message || `Failed to ${action} volunteer`);
      }
    } catch (err) {
      console.error(err);
      alert("Network error occurred.");
    } finally {
      setUpdatingId(null);
    }
  };

  // --- Helper: Status Checker (Case Insensitive) ---
  const getStatus = (v) => v.status ? v.status.toLowerCase() : "pending";

  // Filter volunteers based on status
  const filteredVolunteers = volunteers.filter(volunteer => {
    const status = getStatus(volunteer);
    if (filter === "all") return true;
    
    if (filter === "accepted") return status === "approved" || status === "accepted";
    if (filter === "rejected") return status === "rejected";
    if (filter === "pending") return status === "pending";
    
    return true;
  });

  // Get status badge class for UI
  const getStatusBadgeClass = (statusStr) => {
    const s = statusStr?.toLowerCase();
    if (s === "approved" || s === "accepted") return "status-badge status-accepted";
    if (s === "rejected") return "status-badge status-rejected";
    return "status-badge status-pending";
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading volunteers...</p>
      </div>
    );
  }

  return (
    <div className="volunteers-container">
      <div className="volunteers-header">
        <h1>Student Volunteers</h1>
        <p>Manage volunteer applications and track their status</p>
      </div>

      {/* Stats Overview */}
      <div className="stats-overview">
        <div className="stat-card">
          <h3>{volunteers.length}</h3>
          <p>Total</p>
        </div>
        <div className="stat-card">
          <h3>{volunteers.filter(v => getStatus(v) === "pending").length}</h3>
          <p>Pending</p>
        </div>
        <div className="stat-card">
          <h3>{volunteers.filter(v => getStatus(v) === "approved" || getStatus(v) === "accepted").length}</h3>
          <p>Accepted</p>
        </div>
        <div className="stat-card">
            {/* Logic fixed to ensure rejected count shows correctly */}
          <h3>{volunteers.filter(v => getStatus(v) === "rejected").length}</h3>
          <p>Rejected</p>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="filter-tabs">
        {["all", "pending", "accepted", "rejected"].map((f) => (
            <button 
                key={f}
                className={`filter-tab ${filter === f ? "active" : ""}`}
                onClick={() => setFilter(f)}
            >
                {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
        ))}
      </div>

      {/* Volunteers Grid */}
      {filteredVolunteers.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">👥</div>
          <h3>No volunteers found</h3>
          <p>No {filter === 'all' ? '' : filter} volunteer applications.</p>
        </div>
      ) : (
        <div className="volunteers-grid">
          {filteredVolunteers.map((volunteer) => {
             const status = getStatus(volunteer);
             const isUpdating = updatingId === volunteer._id;

             return (
                <div className="volunteer-card" key={volunteer._id}>
                <div className="card-header">
                    <div className="volunteer-avatar">
                    {volunteer.name?.charAt(0).toUpperCase()}
                    </div>
                    <div className="volunteer-info">
                    <h3>{volunteer.name}</h3>
                    <span className={getStatusBadgeClass(volunteer.status)}>
                        {volunteer.status}
                    </span>
                    </div>
                </div>

                <div className="card-body">
                    <div className="info-row">
                        <span className="info-label">📧 Email:</span>
                        <span className="info-value">{volunteer.email}</span>
                    </div>
                    <div className="info-row">
                        <span className="info-label">📞 Phone:</span>
                        <span className="info-value">{volunteer.phone}</span>
                    </div>
                    <div className="info-row">
                        <span className="info-label">🎓 College:</span>
                        <span className="info-value">{volunteer.college}</span>
                    </div>
                    <div className="info-row">
                        <span className="info-label">🛠️ Skills:</span>
                        <span className="info-value">{volunteer.skills}</span>
                    </div>
                    <div className="info-row">
                        <span className="info-label">📝 Reason:</span>
                        <span className="info-value">{volunteer.reason}</span>
                    </div>
                    <div className="info-row">
                        <span className="info-label">📅 Days:</span>
                        <span className="info-value">
                            {Array.isArray(volunteer.daysAvailable) 
                                ? volunteer.daysAvailable.join(", ") 
                                : volunteer.daysAvailable}
                        </span>
                    </div>
                </div>

                <div className="card-actions">
                    {/* ACTION BUTTONS FOR PENDING */}
                    {status === "pending" && (
                    <div className="action-buttons">
                        <button
                            className="btn btn-accept"
                            onClick={() => handleAction(volunteer._id, 'accept')}
                            disabled={isUpdating}
                        >
                        {isUpdating ? "..." : "✓ Accept"}
                        </button>
                        <button
                            className="btn btn-reject"
                            onClick={() => handleAction(volunteer._id, 'reject')}
                            disabled={isUpdating}
                        >
                        {isUpdating ? "..." : "✗ Reject"}
                        </button>
                    </div>
                    )}

                    {/* ACTIONS FOR ACCEPTED/REJECTED (Delete option) */}
                    {(status === "approved" || status === "accepted" || status === "rejected") && (
                    <div className="action-buttons">
                        <button
                            className="btn btn-delete"
                            onClick={() => handleAction(volunteer._id, 'delete')}
                            disabled={isUpdating}
                        >
                        {isUpdating ? "..." : "🗑 Delete"}
                        </button>
                    </div>
                    )}
                </div>
                </div>
             );
          })}
        </div>
      )}
    </div>
  );
};

export default NGOVolunteers;