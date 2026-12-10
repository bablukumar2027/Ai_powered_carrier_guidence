import React, { useEffect, useState } from "react";
import "./StudentNGOAnnouncements.css";

const StudentAnnouncements = () => {
  const [announcements, setAnnouncements] = useState([]);
  const [category, setCategory] = useState("all");
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {   
    const fetchAnnouncements = async () => {
      try {
        setIsLoading(true);                 
        const url = category === "all"                             
          ? "https://carrier-1-9qft.onrender.com/api/announcements"                           
          : `https://carrier-1-9qft.onrender.com/api/announcements?category=${category}`;
        
        const res = await fetch(url);
        const data = await res.json();
        setAnnouncements(data.data || []);
      } catch (err) {
        console.log("Error fetching announcements:", err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchAnnouncements();
  }, [category]);

  const filteredAnnouncements = announcements.filter(announcement =>
    announcement.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    announcement.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
    announcement.ngoName.toLowerCase().includes(searchTerm.toLowerCase())
  );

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

  const getCategoryIcon = (category) => {
    const icons = {
      scholarship: "🎓",
      tuition: "💰",
      books: "📚",
      health: "🏥",
      general: "📢"
    };
    return icons[category] || icons.general;
  };

  return (
    <div className="student-announcements-container">
      <div className="announcements-hero">
        <h1>Student Dashboard</h1>
        <p>Discover opportunities and announcements from various NGOs</p>
      </div>

      {/* Filters Section */}
      <div className="filters-section">
        <div className="search-box">
          <div className="search-icon">🔍</div>
          <input
            type="text"
            placeholder="Search announcements..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>

        <div className="category-filter">
          <label>Filter by Category:</label>
          <select 
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="category-select"
          >
            <option value="all">All Categories</option>
            <option value="scholarship">Scholarship</option>
            <option value="tuition">Tuition Support</option>
            <option value="books">Books Distribution</option>
            <option value="health">Health Camp</option>
            <option value="general">General</option>
          </select>
        </div>
      </div>

      {/* Results Info */}
      <div className="results-info">
        <span className="results-count">
          {filteredAnnouncements.length} announcement{filteredAnnouncements.length !== 1 ? 's' : ''} found
          {searchTerm && ` for "${searchTerm}"`}
          {category !== 'all' && ` in ${category}`}
        </span>
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="loading-state">
          <div className="loading-spinner"></div>
          <p>Loading announcements...</p>
        </div>
      )}

      {/* Empty State */}
      {!isLoading && filteredAnnouncements.length === 0 && (
        <div className="empty-state">
          <div className="empty-icon">📭</div>
          <h3>No Announcements Found</h3>
          <p>
            {searchTerm || category !== 'all' 
              ? "Try adjusting your search or filter criteria"
              : "There are no announcements available at the moment. Please check back later."
            }
          </p>
        </div>
      )}

      {/* Announcements Grid */}
      {!isLoading && filteredAnnouncements.length > 0 && (
        <div className="announcements-grid">
          {filteredAnnouncements.map((item) => (
            <div key={item._id} className="announcement-card">
              <div className="card-header">
                <div className="category-badge" style={{ backgroundColor: getCategoryColor(item.category) }}>
                  <span className="category-icon">{getCategoryIcon(item.category)}</span>
                  {item.category}
                </div>
                <div className="date-range">
                  📅 {new Date(item.startDate).toLocaleDateString()} - {new Date(item.endDate).toLocaleDateString()}
                </div>
              </div>

              <h3 className="announcement-title">{item.title}</h3>
              <p className="announcement-description">{item.description}</p>

              <div className="announcement-details">
                <div className="detail-row">
                  <div className="detail-item">
                    <span className="detail-label">🏢 NGO:</span>
                    <span className="detail-value">{item.ngoName}</span>
                  </div>
                </div>

                <div className="detail-row">
                  <div className="detail-item">
                    <span className="detail-label">✅ Eligibility:</span>
                    <span className="detail-value">{item.eligibility}</span>
                  </div>
                </div>

                {/* Show venue for both health and books categories */}
                {(item.category === "health" || item.category === "books") && item.venue && (
                  <div className="detail-row">
                    <div className="detail-item">
                      <span className="detail-label">📍 Venue:</span>
                      <span className="detail-value">{item.venue}</span>
                    </div>
                  </div>
                )}

                {item.contactInfo && (
                  <div className="detail-row">
                    <div className="detail-item">
                      <span className="detail-label">📞 Contact:</span>
                      <span className="detail-value">{item.contactInfo}</span>
                    </div>
                  </div>
                )}

                {item.benefits && (
                  <div className="detail-row">
                    <div className="detail-item">
                      <span className="detail-label">🎁 Benefits:</span>
                      <span className="detail-value">{item.benefits}</span>
                    </div>
                  </div>
                )}
              </div>

              <div className="card-footer">
                <button className="apply-btn">
                  Learn More
                </button>
                <button className="share-btn">
                  Share
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default StudentAnnouncements;
