import React, { useEffect, useState } from "react";
import "./NGOAnnouncementsview.css";

const NGOMyAnnouncements = () => {
  const [myAnnouncements, setMyAnnouncements] = useState([]);
  const [filteredAnnouncements, setFilteredAnnouncements] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [category, setCategory] = useState("all");
  const [status, setStatus] = useState("all");

  const [editData, setEditData] = useState({
    title: "",
    description: "",
    category: "scholarship",
    startDate: "",
    endDate: "",
    eligibility: "",
    contactInfo: "",
    venue: "",
    benefits: "",
  });

  const getData = async () => {
    try {
      setIsLoading(true);
      const res = await fetch(`https://carrier-1-9qft.onrender.com/api/announcements`);
      const data = await res.json();
      setMyAnnouncements(data.data || []);
    } catch (error) {
      console.error("Error fetching announcements:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    getData();
  }, []);

  // Filter announcements based on search term, category, and status
  useEffect(() => {
    let filtered = myAnnouncements;

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(announcement =>
        announcement.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        announcement.description.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Category filter
    if (category !== "all") {
      filtered = filtered.filter(announcement => announcement.category === category);
    }

    // Status filter (active/expired)
    if (status !== "all") {
      const currentDate = new Date();
      filtered = filtered.filter(announcement => {
        const endDate = new Date(announcement.endDate);
        if (status === "active") {
          return endDate >= currentDate;
        } else {
          return endDate < currentDate;
        }
      });
    }

    setFilteredAnnouncements(filtered);
  }, [myAnnouncements, searchTerm, category, status]);

  const deleteAnnouncement = async (id) => {
    if (!window.confirm("Are you sure you want to delete this announcement?")) {
      return;
    }
    
    try {
      await fetch(`https://carrier-1-9qft.onrender.com/api/announcements/${id}`, { 
        method: "DELETE" 
      });
      getData();
    } catch (error) {
      console.error("Error deleting announcement:", error);
    }
  };

  const startEditing = (item) => {
    setEditingId(item._id);
    setEditData({
      title: item.title,
      description: item.description,
      category: item.category || "scholarship",
      startDate: item.startDate || "",
      endDate: item.endDate || "",
      eligibility: item.eligibility || "",
      contactInfo: item.contactInfo || "",
      venue: item.venue || "",
      benefits: item.benefits || "",
    });
  };

  const handleEditChange = (e) => {
    setEditData({ ...editData, [e.target.name]: e.target.value });
  };

  const saveEdit = async (id) => {
    try {
      await fetch(`https://carrier-1-9qft.onrender.com/api/announcements/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editData),
      });
      setEditingId(null);
      getData();
    } catch (error) {
      console.error("Error updating announcement:", error);
    }
  };

  const cancelEdit = () => setEditingId(null);

  const getCategoryColor = (category) => {
    const colors = {
      scholarship: "#4f46e5",
      tuition: "#059669",
      books: "#dc2626",
      health: "#ea580c",
      general: "#6b7280"
    };
    return colors[category] || colors.general;
  };

  const getStatusBadge = (endDate) => {
    const currentDate = new Date();
    const announcementEndDate = new Date(endDate);
    const isActive = announcementEndDate >= currentDate;
    
    return {
      text: isActive ? "Active" : "Expired",
      color: isActive ? "#10b981" : "#ef4444"
    };
  };

  // Format date to show only date part (remove time)
  const formatDate = (dateString) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    return date.toISOString().split('T')[0];
  };

  // Check if date range is highlighted (within 7 days from start or end)
  const isDateRangeHighlighted = (startDate, endDate) => {
    const currentDate = new Date();
    const start = new Date(startDate);
    const end = new Date(endDate);
    
    // Calculate difference in days
    const daysUntilStart = Math.ceil((start - currentDate) / (1000 * 60 * 60 * 24));
    const daysUntilEnd = Math.ceil((end - currentDate) / (1000 * 60 * 60 * 24));
    
    // Highlight if starting within 7 days or ending within 7 days
    return (daysUntilStart >= 0 && daysUntilStart <= 7) || (daysUntilEnd >= 0 && daysUntilEnd <= 7);
  };

  if (isLoading) {
    return (
      <div className="announcements-loading">
        <div className="loading-spinner"></div>
        <p>Loading announcements...</p>
      </div>
    );
  }

  return (
    <div className="my-announcements-container">
      <div className="announcements-header">
        <h2>My Announcements</h2>
        <p>Manage and edit your published announcements</p>
      </div>

      {/* Filters Section */}
      <div className="filters-section">
        <div className="search-box">
          <div className="search-icon">🔍</div>
          <input
            type="text"
            placeholder="Search your announcements..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>

        <div className="filter-group">
          <label>Category:</label>
          <select 
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="filter-select"
          >
            <option value="all">All Categories</option>
            <option value="scholarship">Scholarship</option>
            <option value="tuition">Tuition</option>
            <option value="books">Books Distribution</option>
            <option value="health">Health Camp</option>
            <option value="general">General</option>
          </select>
        </div>

        <div className="filter-group">
          <label>Status:</label>
          <select 
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="filter-select"
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="expired">Expired</option>
          </select>
        </div>
      </div>

      {/* Results Info */}
      <div className="results-info">
        <span className="results-count">
          {filteredAnnouncements.length} announcement{filteredAnnouncements.length !== 1 ? 's' : ''} found
          {searchTerm && ` for "${searchTerm}"`}
          {category !== 'all' && ` in ${category}`}
          {status !== 'all' && ` (${status})`}
        </span>
      </div>

      {myAnnouncements.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📢</div>
          <h3>No Announcements Yet</h3>
          <p>You haven't created any announcements. Create your first one to get started!</p>
        </div>
      ) : (
        <div className="announcements-grid">
          {filteredAnnouncements.map((item) => {
            const statusBadge = getStatusBadge(item.endDate);
            const isDateHighlighted = isDateRangeHighlighted(item.startDate, item.endDate);
            
            return (
              <div key={item._id} className="announcement-card">
                <div className="announcement-content">
                  <div className="announcement-header">
                    <div className="header-top">
                      <div 
                        className="category-badge"
                        style={{ backgroundColor: getCategoryColor(item.category) }}
                      >
                        {item.category}
                      </div>
                      <div 
                        className="status-badge"
                        style={{ backgroundColor: statusBadge.color }}
                      >
                        {statusBadge.text}
                      </div>
                    </div>
                    <div 
                      className={`date-range ${isDateHighlighted ? 'highlighted-date' : ''}`}
                    >
                      <span className="date-icon">📅</span>
                      <span className="date-text">
                        {formatDate(item.startDate)} to {formatDate(item.endDate)}
                      </span>
                      {isDateHighlighted && <span className="date-highlight-badge">Soon!</span>}
                    </div>
                  </div>

                  <h3 className="announcement-title">{item.title}</h3>
                  <p className="announcement-description">{item.description}</p>

                  <div className="announcement-details">
                    <div className="detail-item">
                      <span className="detail-label">Eligibility:</span>
                      <span className="detail-value">{item.eligibility}</span>
                    </div>
                    <div className="detail-item">
                      <span className="detail-label">Contact:</span>
                      <span className="detail-value">{item.contactInfo}</span>
                    </div>
                    {item.venue && (
                      <div className="detail-item">
                        <span className="detail-label">Venue:</span>
                        <span className="detail-value">{item.venue}</span>
                      </div>
                    )}
                    {item.benefits && (
                      <div className="detail-item">
                        <span className="detail-label">Benefits:</span>
                        <span className="detail-value">{item.benefits}</span>
                      </div>
                    )}
                  </div>

                  <div className="announcement-actions">
                    <button 
                      onClick={() => startEditing(item)}
                      className="edit-btn"
                    >
                      ✏️ Edit
                    </button>
                    <button 
                      onClick={() => deleteAnnouncement(item._id)}
                      className="delete-btn"
                    >
                      🗑️ Delete
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Edit Form Popup */}
      {editingId && (
        <div className="popup-overlay">
          <div className="popup-content">
            <div className="popup-header">
              <h3>Edit Announcement</h3>
              <button className="close-btn" onClick={cancelEdit}>×</button>
            </div>
            
            <div className="form-grid">
              <div className="form-group">
                <label>Title *</label>
                <input
                  name="title"
                  value={editData.title}
                  onChange={handleEditChange}
                  placeholder="Enter title"
                  className="form-input"
                />
              </div>
              
              <div className="form-group">
                <label>Category *</label>
                <select
                  name="category"
                  value={editData.category}
                  onChange={handleEditChange}
                  className="form-select"
                >
                  <option value="scholarship">Scholarship</option>
                  <option value="tuition">Tuition</option>
                  <option value="books">Books Distribution</option>
                  <option value="health">Health Camp</option>
                  <option value="general">General</option>
                </select>
              </div>

              <div className="form-group full-width">
                <label>Description *</label>
                <textarea
                  name="description"
                  value={editData.description}
                  onChange={handleEditChange}
                  placeholder="Enter description"
                  className="form-textarea"
                  rows="4"
                />
              </div>

              <div className="form-group">
                <label>Start Date *</label>
                <input
                  type="date"
                  name="startDate"
                  value={editData.startDate}
                  onChange={handleEditChange}
                  className="form-input"
                />
              </div>

              <div className="form-group">
                <label>End Date *</label>
                <input
                  type="date"
                  name="endDate"
                  value={editData.endDate}
                  onChange={handleEditChange}
                  className="form-input"
                />
              </div>

              <div className="form-group full-width">
                <label>Eligibility Criteria *</label>
                <input
                  name="eligibility"
                  value={editData.eligibility}
                  onChange={handleEditChange}
                  placeholder="Who is eligible?"
                  className="form-input"
                />
              </div>

              <div className="form-group full-width">
                <label>Contact Information *</label>
                <input
                  name="contactInfo"
                  value={editData.contactInfo}
                  onChange={handleEditChange}
                  placeholder="Contact details"
                  className="form-input"
                />
              </div>

              <div className="form-group">
                <label>Venue</label>
                <input
                  name="venue"
                  value={editData.venue}
                  onChange={handleEditChange}
                  placeholder="Event location"
                  className="form-input"
                />
              </div>

              <div className="form-group">
                <label>Benefits</label>
                <input
                  name="benefits"
                  value={editData.benefits}
                  onChange={handleEditChange}
                  placeholder="What benefits?"
                  className="form-input"
                />
              </div>
            </div>

            <div className="popup-actions">
              <button 
                onClick={() => saveEdit(editingId)}
                className="save-btn"
              >
                Save Changes
              </button>
              <button 
                onClick={cancelEdit}
                className="cancel-btn"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default NGOMyAnnouncements;
