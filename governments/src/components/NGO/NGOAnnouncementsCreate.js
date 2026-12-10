import React, { useState, useEffect } from "react";
import "./NGOAnnouncementsCreate.css";

const NGOCreateAnnouncement = ({ onAnnouncementCreated }) => {
  const [ngoId, setNgoId] = useState("");
  const [ngoName, setNgoName] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "scholarship",
    startDate: "",
    endDate: "",
    eligibility: "",
    contactInfo: "",
    venue: "",
    benefits: ""
  });

  // Fetch NGO profile
  useEffect(() => {
    const fetchNGO = async () => {
      const token = localStorage.getItem("ngoToken");
      if (!token) return;

      try {
        const res = await fetch("https://carrier-1-9qft.onrender.com/api/ngo/profile", {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        });
        const data = await res.json();
        setNgoId(data._id);
        setNgoName(data.name);
      } catch (err) {
        console.log("Error fetching NGO profile", err);
      }
    };
    fetchNGO();
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const payload = {
        ...formData,
        ngo: ngoId,
        ngoName: ngoName
      };

      const res = await fetch("https://carrier-1-9qft.onrender.com/api/announcements", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      alert(data.message || "Announcement Created Successfully!");

      // Clear form
      setFormData({
        title: "",
        description: "",
        category: "scholarship",
        startDate: "",
        endDate: "",
        eligibility: "",
        contactInfo: "",
        venue: "",
        benefits: ""
      });

      // Notify parent to refresh list
      if (onAnnouncementCreated) onAnnouncementCreated();
    } catch (error) {
      alert("Error creating announcement. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="announcement-container">
      <div className="announcement-card">
        <div className="card-header">
          <h2>Create New Announcement</h2>
          <p>Fill in the details below to create a new announcement</p>
        </div>

        <form onSubmit={handleSubmit} className="announcement-form">
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="title">Title *</label>
              <input
                id="title"
                name="title"
                placeholder="Enter announcement title"
                value={formData.title}
                onChange={handleChange}
                required
                className="form-input"
              />
            </div>

            <div className="form-group">
              <label htmlFor="category">Category *</label>
              <select
                id="category"
                name="category"
                value={formData.category}
                onChange={handleChange}
                className="form-select"
              >
                <option value="scholarship">Scholarship</option>
                <option value="tuition">Tuition</option>
                <option value="books">Books Distribution</option>
                <option value="health">Health Camp</option>
                <option value="general">General</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="description">Description *</label>
            <textarea
              id="description"
              name="description"
              placeholder="Provide detailed description of the announcement"
              value={formData.description}
              onChange={handleChange}
              required
              className="form-textarea"
              rows="4"
            ></textarea>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="startDate">Start Date *</label>
              <input
                type="date"
                id="startDate"
                name="startDate"
                value={formData.startDate}
                onChange={handleChange}
                required
                className="form-input"
              />
            </div>

            <div className="form-group">
              <label htmlFor="endDate">End Date *</label>
              <input
                type="date"
                id="endDate"
                name="endDate"
                value={formData.endDate}
                onChange={handleChange}
                required
                className="form-input"
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="eligibility">Eligibility Criteria *</label>
            <input
              id="eligibility"
              name="eligibility"
              placeholder="Who is eligible for this opportunity?"
              value={formData.eligibility}
              onChange={handleChange}
              required
              className="form-input"
            />
          </div>

          <div className="form-group">
            <label htmlFor="contactInfo">Contact Information *</label>
            <input
              id="contactInfo"
              name="contactInfo"
              placeholder="Email, phone number, or contact details"
              value={formData.contactInfo}
              onChange={handleChange}
              required
              className="form-input"
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="venue">Venue</label>
              <input
                id="venue"
                name="venue"
                placeholder="Event location (if applicable)"
                value={formData.venue}
                onChange={handleChange}
                className="form-input"
              />
            </div>

            <div className="form-group">
              <label htmlFor="benefits">Benefits</label>
              <input
                id="benefits"
                name="benefits"
                placeholder="What benefits will recipients receive?"
                value={formData.benefits}
                onChange={handleChange}
                className="form-input"
              />
            </div>
          </div>

          <div className="form-actions">
            <button 
              type="submit" 
              className={`submit-btn ${isSubmitting ? 'submitting' : ''}`}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <span className="spinner"></span>
                  Creating...
                </>
              ) : (
                'Create Announcement'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default NGOCreateAnnouncement;
