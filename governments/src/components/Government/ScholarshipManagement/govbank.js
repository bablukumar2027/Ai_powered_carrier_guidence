import React, { useState, useEffect } from 'react';
import './govbank.css';

const BankSchemes = () => {
  const [bankSchemes, setBankSchemes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editingScheme, setEditingScheme] = useState(null);
  const [showEditForm, setShowEditForm] = useState(false);

  // Fetch bank schemes from backend
  useEffect(() => {
    fetchBankSchemes();
  }, []);

  const fetchBankSchemes = async () => {
    try {
      setLoading(true);
      const res = await fetch("http://localhost:8000/api/bank-schemes");
      
      if (!res.ok) throw new Error("Failed to fetch bank schemes");
      
      const data = await res.json();
      setBankSchemes(data);
      setError(null);
    } catch (error) {
      console.error("Error loading bank schemes:", error);
      setError("Failed to load bank schemes");
      setBankSchemes([]);
    } finally {
      setLoading(false);
    }
  };

  // Delete bank scheme
  const handleDelete = async (schemeId) => {
    if (!window.confirm("Are you sure you want to delete this bank scheme?")) {
      return;
    }

    try {
      const res = await fetch(`http://localhost:8000/api/bank-schemes/${schemeId}`, {
        method: 'DELETE',
      });

      if (!res.ok) throw new Error("Failed to delete bank scheme");

      // Remove from local state
      setBankSchemes(prev => prev.filter(scheme => scheme._id !== schemeId));
      alert("Bank scheme deleted successfully!");
    } catch (error) {
      console.error("Error deleting bank scheme:", error);
      alert("Failed to delete bank scheme");
    }
  };

  // Edit bank scheme
  const handleEdit = (scheme) => {
    setEditingScheme(scheme);
    setShowEditForm(true);
  };

  // Update bank scheme
  const handleUpdate = async (updatedScheme) => {
    try {
      const res = await fetch(`http://localhost:8000/api/bank-schemes/${updatedScheme._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updatedScheme),
      });

      if (!res.ok) throw new Error("Failed to update bank scheme");

      const updatedData = await res.json();
      
      // Update local state
      setBankSchemes(prev => 
        prev.map(scheme => 
          scheme._id === updatedData._id ? updatedData : scheme
        )
      );
      
      setShowEditForm(false);
      setEditingScheme(null);
      alert("Bank scheme updated successfully!");
    } catch (error) {
      console.error("Error updating bank scheme:", error);
      alert("Failed to update bank scheme");
    }
  };

  // Cancel edit
  const handleCancelEdit = () => {
    setShowEditForm(false);
    setEditingScheme(null);
  };

  if (loading) {
    return (
      <div className="bank-schemes-container">
        <div className="loading-container">
          <div className="loading-spinner">🔄</div>
          <p>Loading bank schemes...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bank-schemes-container">
      <div className="bank-schemes-header">
        <h1 className="main-title">🏦 Bank Education Schemes Management</h1>
        <p className="subtitle">Manage all bank loan schemes for students</p>
        
        <div className="header-actions">
          <button className="refresh-btn" onClick={fetchBankSchemes}>
            🔄 Refresh
          </button>
          <div className="total-count">
            Total Schemes: <span className="count-badge">{bankSchemes.length}</span>
          </div>
        </div>
      </div>

      {error && (
        <div className="error-message">
          ⚠️ {error}
        </div>
      )}

      {/* Edit Form Modal */}
      {showEditForm && editingScheme && (
        <EditBankSchemeForm
          scheme={editingScheme}
          onUpdate={handleUpdate}
          onCancel={handleCancelEdit}
        />
      )}

      {/* Bank Schemes Grid */}
      <div className="bank-schemes-grid">
        {bankSchemes.length > 0 ? (
          bankSchemes.map((scheme, index) => (
            <BankSchemeCard
              key={scheme._id}
              scheme={scheme}
              onEdit={handleEdit}
              onDelete={handleDelete}
              index={index}
            />
          ))
        ) : (
          <div className="no-schemes">
            <p>📭 No bank schemes found</p>
            <p>Add new bank schemes through the admin panel</p>
          </div>
        )}
      </div>
    </div>
  );
};

// Bank Scheme Card Component
const BankSchemeCard = ({ scheme, onEdit, onDelete, index }) => {
  return (
    <div 
      className="bank-scheme-card"
      style={{ animationDelay: `${index * 0.1}s` }}
    >
      <div className="card-header">
        <div className="bank-logo">{scheme.logo || '🏦'}</div>
        <div className="card-actions">
          <button 
            className="edit-btn"
            onClick={() => onEdit(scheme)}
            title="Edit scheme"
          >
            ✏️
          </button>
          <button 
            className="delete-btn"
            onClick={() => onDelete(scheme._id)}
            title="Delete scheme"
          >
            🗑️
          </button>
        </div>
      </div>

      <div className="card-body">
        <h3 className="bank-name">{scheme.bankName}</h3>
        <p className="scheme-name">{scheme.schemeName}</p>

        <div className="scheme-details">
          <div className="detail-item">
            <span className="label">Interest Rate:</span>
            <span className="value interest-rate">{scheme.interestRate}</span>
          </div>
          <div className="detail-item">
            <span className="label">Max Amount:</span>
            <span className="value max-amount">{scheme.maxAmount}</span>
          </div>
        </div>
      </div>

      <div className="card-footer">
        <button 
          className="visit-website-btn"
          onClick={() => window.open(scheme.website, '_blank')}
        >
          🌐 Visit Website
        </button>
        <div className="card-timestamp">
          Updated: {new Date(scheme.updatedAt).toLocaleDateString()}
        </div>
      </div>
    </div>
  );
};

// Edit Bank Scheme Form Component
const EditBankSchemeForm = ({ scheme, onUpdate, onCancel }) => {
  const [formData, setFormData] = useState({
    bankName: scheme.bankName || '',
    schemeName: scheme.schemeName || '',
    interestRate: scheme.interestRate || '',
    maxAmount: scheme.maxAmount || '',
    website: scheme.website || '',
    logo: scheme.logo || '🏦'
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Basic validation
    if (!formData.bankName.trim() || !formData.schemeName.trim() || 
        !formData.interestRate.trim() || !formData.maxAmount.trim() || 
        !formData.website.trim()) {
      alert('Please fill in all required fields');
      return;
    }

    onUpdate({
      ...scheme,
      ...formData
    });
  };

  return (
    <div className="edit-form-overlay">
      <div className="edit-form-container">
        <div className="edit-form-header">
          <h2>✏️ Edit Bank Scheme</h2>
          <button className="close-btn" onClick={onCancel}>×</button>
        </div>

        <form onSubmit={handleSubmit} className="edit-form">
          <div className="form-row">
            <div className="form-group">
              <label>Bank Name *</label>
              <input
                type="text"
                name="bankName"
                value={formData.bankName}
                onChange={handleChange}
                required
                placeholder="Enter bank name"
              />
            </div>
            <div className="form-group">
              <label>Scheme Name *</label>
              <input
                type="text"
                name="schemeName"
                value={formData.schemeName}
                onChange={handleChange}
                required
                placeholder="Enter scheme name"
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Interest Rate *</label>
              <input
                type="text"
                name="interestRate"
                value={formData.interestRate}
                onChange={handleChange}
                placeholder="e.g., 8.5%"
                required
              />
            </div>
            <div className="form-group">
              <label>Max Amount *</label>
              <input
                type="text"
                name="maxAmount"
                value={formData.maxAmount}
                onChange={handleChange}
                placeholder="e.g., ₹50 Lakhs"
                required
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group full-width">
              <label>Website URL *</label>
              <input
                type="url"
                name="website"
                value={formData.website}
                onChange={handleChange}
                required
                placeholder="https://example.com"
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Logo Emoji</label>
              <input
                type="text"
                name="logo"
                value={formData.logo}
                onChange={handleChange}
                placeholder="e.g., 🏦"
                maxLength="10"
              />
              <small className="help-text">Enter a single emoji</small>
            </div>
          </div>

          <div className="form-actions">
            <button type="button" className="cancel-btn" onClick={onCancel}>
              Cancel
            </button>
            <button type="submit" className="update-btn">
              Update Scheme
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default BankSchemes;