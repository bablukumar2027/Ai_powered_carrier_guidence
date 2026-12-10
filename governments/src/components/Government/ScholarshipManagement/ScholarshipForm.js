import React, { useState } from "react";
import axios from "axios";
import "./ScholarshipForm.css";

export default function ScholarshipForm() {
  const [form, setForm] = useState({
    name: "",
    eligibility: "",
    category: [],
    expiryDate: "",
    website: "",
    description: "",
    amount: "",
    priority: "medium"
  });

  const [showDropdown, setShowDropdown] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  // Toggle checkbox selection
  const toggleCategory = (value) => {
    setForm((prev) => {
      const alreadySelected = prev.category.includes(value);
      return {
        ...prev,
        category: alreadySelected
          ? prev.category.filter((c) => c !== value)
          : [...prev.category, value]
      };
    });
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const submitForm = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      await axios.post("http://localhost:8000/api/scholarships/add", {
        ...form,
        eligibility: form.eligibility.split(",").map(i => i.trim()),
        category: form.category
      });
      
      setSuccessMessage("Scholarship Added Successfully ✔");
      setForm({
        name: "",
        eligibility: "",
        category: [],
        expiryDate: "",
        website: "",
        description: "",
        amount: "",
        priority: "medium"
      });
      setShowDropdown(false);
      
      setTimeout(() => setSuccessMessage(""), 3000);
    } catch (err) {
      alert("Error adding scholarship");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="form-container">
      <div className="form-card">
        <div className="form-header">
          <h2 className="form-title">Add New Scholarship</h2>
          <div className="title-underline"></div>
        </div>

        {successMessage && (
          <div className="success-message">
            {successMessage}
          </div>
        )}

        <form onSubmit={submitForm} className="animated-form">
          {/* Scholarship Name */}
          <div className="form-group">
            <div className="input-container">
              <input 
                name="name" 
                placeholder="Scholarship Name"
                value={form.name} 
                onChange={handleChange} 
                required 
                className="form-input"
              />
              <span className="input-icon">🎓</span>
            </div>
          </div>

          {/* Eligibility */}
          <div className="form-group">
            <div className="input-container">
              <input 
                name="eligibility" 
                placeholder="Eligibility (comma separated)"
                value={form.eligibility} 
                onChange={handleChange} 
                required 
                className="form-input"
              />
              <span className="input-icon">✅</span>
            </div>
          </div>

          {/* Category Dropdown */}
          <div className="form-group">
            <div className="checkbox-dropdown-container">
              <div
                className={`dropdown-header ${showDropdown ? 'active' : ''}`}
                onClick={() => setShowDropdown(!showDropdown)}
              >
                <span className="dropdown-text">
                  {form.category.length > 0
                    ? form.category.join(", ").toUpperCase()
                    : "Select Categories"}
                </span>
                <span className={`dropdown-arrow ${showDropdown ? 'rotate' : ''}`}>▼</span>
              </div>

              {showDropdown && (
                <div className="dropdown-list">
                  {["general", "girls", "sc","st","ebc" ,"obc"].map((cat) => (
                    <label key={cat} className="dropdown-item">
                      <input
                        type="checkbox"
                        value={cat}
                        checked={form.category.includes(cat)}
                        onChange={() => toggleCategory(cat)}
                        className="checkbox-input"
                      />
                      <span className="checkmark"></span>
                      <span className="category-text">{cat.toUpperCase()}</span>
                    </label>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Expiry Date */}
          <div className="form-group">
            <div className="input-container">
              <input 
           
                type="date" 
                name="expiryDate"
                value={form.expiryDate} 
                onChange={handleChange} 
                required 
                className="form-input"
              />
              <span className="input-icon">📅</span>
            </div>
          </div>

          {/* Website */}
          <div className="form-group">
            <div className="input-container">
              <input 
                name="website" 
                placeholder="Website URL"
                value={form.website} 
                onChange={handleChange} 
                required 
                className="form-input"
              />
              <span className="input-icon">🌐</span>
            </div>
          </div>

          {/* Description */}
          <div className="form-group">
            <div className="input-container">
              <textarea 
                name="description" 
                placeholder="Description"
                value={form.description} 
                onChange={handleChange} 
                required 
                className="form-textarea"
                rows="4"
              />
              <span className="textarea-icon">📝</span>
            </div>
          </div>

          {/* Amount */}
          <div className="form-group">
            <div className="input-container">
              <input 
                name="amount" 
                placeholder="Amount"
                value={form.amount} 
                onChange={handleChange} 
                required 
                className="form-input"
              />
              <span className="input-icon">💰</span>
            </div>
          </div>

          {/* Priority */}
          <div className="form-group">
            <div className="input-container">
              <select 
                name="priority" 
                value={form.priority} 
                onChange={handleChange} 
                className="form-select"
              >
                <option value="high">High Priority</option>
                <option value="medium">Medium Priority</option>
              </select>
              <span className="select-icon">⚡</span>
            </div>
          </div>

          {/* Submit Button */}
          <button 
            type="submit" 
            className={`submit-btn ${isSubmitting ? 'submitting' : ''}`}
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <>
                <div className="spinner"></div>
                Adding Scholarship...
              </>
            ) : (
              <>
                <span className="btn-icon">➕</span>
                Add Scholarship
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}