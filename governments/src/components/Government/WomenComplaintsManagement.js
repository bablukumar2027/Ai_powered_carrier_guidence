import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './WomenComplaintsManagement.css';

const WomenComplaintsManagement = () => {
  const [complaints, setComplaints] = useState([]);
  const [filteredComplaints, setFilteredComplaints] = useState([]);
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [stats, setStats] = useState({
    pending: 0,
    under_review: 0,
    investigating: 0,
    resolved: 0,
    closed: 0,
    total: 0
  });
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState({
    status: 'all',
    category: 'all',
    severity: 'all'
  });
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [statusUpdate, setStatusUpdate] = useState({
    status: '',
    notes: '',
    priority: ''
  });
  const [message, setMessage] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  // Fetch complaints and stats on component mount
  useEffect(() => {
    fetchComplaints();
    fetchStats();
  }, []);

  // Filter complaints when filters change
  useEffect(() => {
    let filtered = complaints;

    if (filter.status !== 'all') {
      filtered = filtered.filter(c => c.status === filter.status);
    }
    if (filter.category !== 'all') {
      filtered = filtered.filter(c => c.category === filter.category);
    }
    if (filter.severity !== 'all') {
      filtered = filtered.filter(c => c.severity === filter.severity);
    }

    setFilteredComplaints(filtered);
  }, [complaints, filter]);

  const fetchComplaints = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await axios.get('https://carrier-1-9qft.onrender.com/api/complaints/all', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      setComplaints(response.data.data.complaints || []);
    } catch (error) {
      console.error('Error fetching complaints:', error);
      setMessage('❌ Error fetching complaints');
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:8000/api/complaints/stats', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const statsData = response.data.data;
      setStats({
        pending: statsData.byStatus.pending || 0,
        under_review: statsData.byStatus.under_review || 0,
        investigating: statsData.byStatus.investigating || 0,
        resolved: statsData.byStatus.resolved || 0,
        closed: statsData.byStatus.closed || 0,
        total: (statsData.byStatus.pending || 0) + 
                (statsData.byStatus.under_review || 0) + 
                (statsData.byStatus.investigating || 0) + 
                (statsData.byStatus.resolved || 0) + 
                (statsData.byStatus.closed || 0)
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilter(prev => ({
      ...prev,
      [name]: value
    }));
    setCurrentPage(1); // Reset to first page when filter changes
  };

  const viewComplaintDetails = (complaint) => {
    setSelectedComplaint(complaint);
    setShowDetailsModal(true);
  };

  const handleStatusUpdate = async () => {
    try {
      const token = localStorage.getItem('token');
      await axios.put(
        `http://localhost:8000/api/complaints/${selectedComplaint._id}/status`,
        statusUpdate,
        {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }
      );

      setMessage('✅ Complaint updated successfully');
      setShowStatusModal(false);
      setStatusUpdate({ status: '', notes: '', priority: '' });
      setSelectedComplaint(null);
      
      // Refresh data
      await fetchComplaints();
      await fetchStats();
      
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      console.error('Error updating complaint:', error);
      setMessage('❌ Error updating complaint');
    }
  };

  const openStatusModal = (complaint) => {
    setSelectedComplaint(complaint);
    setStatusUpdate({
      status: complaint.status,
      notes: '',
      priority: complaint.priority || 'medium'
    });
    setShowStatusModal(true);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return '#ff9800';
      case 'under_review': return '#2196f3';
      case 'investigating': return '#9c27b0';
      case 'resolved': return '#4caf50';
      case 'closed': return '#757575';
      default: return '#757575';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'pending': return '⏳';
      case 'under_review': return '👀';
      case 'investigating': return '🔍';
      case 'resolved': return '✅';
      case 'closed': return '📁';
      default: return '❓';
    }
  };

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'low': return '#4caf50';
      case 'medium': return '#ff9800';
      case 'high': return '#f44336';
      case 'critical': return '#9c27b0';
      default: return '#757575';
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="women-complaints-management">
      <div className="complaints-header">
        <h1>🛡️ Women Complaints Management</h1>
        <p>Manage and address women safety complaints and issues</p>
      </div>

      {message && <div className="message">{message}</div>}

      {/* Statistics Cards */}
      <div className="stats-container">
        <div className="stats-grid">
          <div className="stat-card pending">
            <div className="stat-icon">⏳</div>
            <div className="stat-content">
              <h3>{stats.pending}</h3>
              <p>Pending</p>
            </div>
          </div>
          
          <div className="stat-card under-review">
            <div className="stat-icon">👀</div>
            <div className="stat-content">
              <h3>{stats.under_review}</h3>
              <p>Under Review</p>
            </div>
          </div>
          
          <div className="stat-card investigating">
            <div className="stat-icon">🔍</div>
            <div className="stat-content">
              <h3>{stats.investigating}</h3>
              <p>Investigating</p>
            </div>
          </div>
          
          <div className="stat-card resolved">
            <div className="stat-icon">✅</div>
            <div className="stat-content">
              <h3>{stats.resolved}</h3>
              <p>Resolved</p>
            </div>
          </div>
          
          <div className="stat-card total">
            <div className="stat-icon">📊</div>
            <div className="stat-content">
              <h3>{stats.total}</h3>
              <p>Total Complaints</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="filters-container">
        <h3>Filters</h3>
        <div className="filters-grid">
          <div className="filter-group">
            <label>Status</label>
            <select 
              value={filter.status} 
              onChange={(e) => setFilter(prev => ({ ...prev, status: e.target.value }))}
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="under_review">Under Review</option>
              <option value="investigating">Investigating</option>
              <option value="resolved">Resolved</option>
              <option value="closed">Closed</option>
            </select>
          </div>
          
          <div className="filter-group">
            <label>Category</label>
            <select 
              value={filter.category} 
              onChange={(e) => setFilter(prev => ({ ...prev, category: e.target.value }))}
            >
              <option value="all">All Categories</option>
              <option value="harassment">Harassment</option>
              <option value="safety">Safety Issue</option>
              <option value="infrastructure">Infrastructure Problem</option>
              <option value="cyber_crime">Cyber Crime</option>
              <option value="academic">Academic Issue</option>
              <option value="other">Other</option>
            </select>
          </div>
          
          <div className="filter-group">
            <label>Severity</label>
            <select 
              value={filter.severity} 
              onChange={(e) => setFilter(prev => ({ ...prev, severity: e.target.value }))}
            >
              <option value="all">All Severities</option>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="critical">Critical</option>
            </select>
          </div>
        </div>
      </div>

      {/* Complaints Table */}
      <div className="complaints-table-container">
        <h3>Complaints ({filteredComplaints.length})</h3>
        
        {filteredComplaints.length === 0 ? (
          <div className="no-complaints">
            <div className="no-data-icon">📋</div>
            <h4>No complaints found</h4>
            <p>No complaints match the current filters.</p>
          </div>
        ) : (
          <div className="complaints-table">
            <div className="table-header">
              <div className="header-cell">ID</div>
              <div className="header-cell">Name</div>
              <div className="header-cell">Category</div>
              <div className="header-cell">Severity</div>
              <div className="header-cell">Status</div>
              <div className="header-cell">Date</div>
              <div className="header-cell">Actions</div>
            </div>
            
            {filteredComplaints.map((complaint) => (
              <div key={complaint._id} className="table-row">
                <div className="table-cell">
                  <span className="complaint-id">{complaint.complaintId}</span>
                </div>
                <div className="table-cell">
                  <span>{complaint.studentInfo?.name || 'Anonymous'}</span>
                </div>
                <div className="table-cell">
                  <span className="category-badge">{complaint.category}</span>
                </div>
                <div className="table-cell">
                  <span 
                    className="severity-badge"
                    style={{ backgroundColor: getSeverityColor(complaint.severity) }}
                  >
                    {complaint.severity.toUpperCase()}
                  </span>
                </div>
                <div className="table-cell">
                  <span 
                    className="status-badge"
                    style={{ backgroundColor: getStatusColor(complaint.status) }}
                  >
                    <span className="status-icon">{getStatusIcon(complaint.status)}</span>
                    {complaint.status.replace('_', ' ').toUpperCase()}
                  </span>
                </div>
                <div className="table-cell">
                  <span className="date">{formatDate(complaint.createdAt)}</span>
                </div>
                <div className="table-cell actions">
                  <button 
                    className="action-btn view-btn"
                    onClick={() => viewComplaintDetails(complaint)}
                  >
                    View
                  </button>
                  <button 
                    className="action-btn update-btn"
                    onClick={() => {
                      setSelectedComplaint(complaint);
                      setShowStatusModal(true);
                    }}
                  >
                    Update
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Complaint Details Modal */}
      {showDetailsModal && selectedComplaint && (
        <div className="modal-overlay" onClick={() => setShowDetailsModal(false)}>
          <div className="modal-content complaint-details" onClick={(e) => e.stopPropagation()}>
            <h3>Complaint Details</h3>
            <div className="details-grid">
              <div className="detail-section">
                <h4>Complaint Information</h4>
                <p><strong>ID:</strong> {selectedComplaint.complaintId}</p>
                <p><strong>Category:</strong> {selectedComplaint.category}</p>
                <p><strong>Severity:</strong> 
                  <span className="severity-badge" style={{ backgroundColor: getSeverityColor(selectedComplaint.severity) }}>
                    {selectedComplaint.severity}
                  </span>
                </p>
                <p><strong>Status:</strong> 
                  <span className="status-badge" style={{ backgroundColor: getStatusColor(selectedComplaint.status) }}>
                    {selectedComplaint.status.replace('_', ' ')}
                  </span>
                </p>
                <p><strong>Description:</strong> {selectedComplaint.description}</p>
              </div>

              <div className="detail-section">
                <h4>Student Information</h4>
                <p><strong>Name:</strong> {selectedComplaint.studentInfo?.name}</p>
                <p><strong>Email:</strong> {selectedComplaint.studentInfo?.email}</p>
                <p><strong>Phone:</strong> {selectedComplaint.studentInfo?.phone}</p>
                <p><strong>School:</strong> {selectedComplaint.studentInfo?.school}</p>
                <p><strong>Address:</strong> {selectedComplaint.studentInfo?.address}</p>
              </div>

              <div className="detail-section">
                <h4>Location</h4>
                <p><strong>District:</strong> {selectedComplaint.location?.district}</p>
                <p><strong>Block:</strong> {selectedComplaint.location?.block || 'N/A'}</p>
                <p><strong>Area:</strong> {selectedComplaint.location?.area}</p>
                <p><strong>Landmark:</strong> {selectedComplaint.location?.landmark || 'N/A'}</p>
              </div>

              {selectedComplaint.followUpActions && selectedComplaint.followUpActions.length > 0 && (
                <div className="detail-section">
                  <h4>Follow-up Actions</h4>
                  {selectedComplaint.followUpActions.map((action, index) => (
                    <div key={index} className="action-item">
                      <p><strong>{action.action}</strong></p>
                      <p>{action.notes}</p>
                      <small>{formatDate(action.takenAt)}</small>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="modal-buttons">
              <button className="update-btn" onClick={() => {
                setShowDetailsModal(false);
                openStatusModal(selectedComplaint);
              }}>
                Update Status
              </button>
              <button className="close-btn" onClick={() => setShowDetailsModal(false)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Status Update Modal */}
      {showStatusModal && selectedComplaint && (
        <div className="modal-overlay" onClick={() => setShowStatusModal(false)}>
          <div className="modal-content status-update" onClick={(e) => e.stopPropagation()}>
            <h3>Update Complaint Status</h3>
            <form onSubmit={(e) => {
              e.preventDefault();
              handleStatusUpdate();
            }}>
              <div className="form-group">
                <label>New Status</label>
                <select 
                  value={statusUpdate.status}
                  onChange={(e) => setStatusUpdate(prev => ({ ...prev, status: e.target.value }))}
                >
                  <option value="">Select Status</option>
                  <option value="pending">Pending</option>
                  <option value="under_review">Under Review</option>
                  <option value="investigating">Investigating</option>
                  <option value="resolved">Resolved</option>
                  <option value="closed">Closed</option>
                </select>
              </div>

              <div className="form-group">
                <label>Priority</label>
                <select 
                  value={statusUpdate.priority}
                  onChange={(e) => setStatusUpdate(prev => ({ ...prev, priority: e.target.value }))}
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="urgent">Urgent</option>
                </select>
              </div>

              <div className="form-group">
                <label>Notes</label>
                <textarea 
                  value={statusUpdate.notes}
                  onChange={(e) => setStatusUpdate(prev => ({ ...prev, notes: e.target.value }))}
                  placeholder="Enter notes about this status update..."
                  rows="4"
                />
              </div>

              <div className="form-actions">
                <button 
                  type="submit" 
                  className="submit-button"
                  disabled={!statusUpdate.status}
                >
                  Update Status
                </button>
                <button 
                  type="button" 
                  className="cancel-button"
                  onClick={() => {
                    setShowStatusModal(false);
                    setStatusUpdate({ status: '', notes: '', priority: '' });
                  }}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default WomenComplaintsManagement;