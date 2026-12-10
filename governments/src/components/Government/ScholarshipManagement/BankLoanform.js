import React, { useState } from "react";
import "./BankLoanform.css";

export default function BankAdminForm({ onSuccess }) {
  const [form, setForm] = useState({
    bankName: "",
    schemeName: "",
    interestRate: "",
    maxAmount: "",
    website: "",
    logo: "🏦"
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const res = await fetch("http://localhost:8000/api/bank-schemes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form)
      });

      if (res.ok) {
        alert("New Loan Scheme Added!");
        onSuccess && onSuccess();
        setForm({
          bankName: "",
          schemeName: "",
          interestRate: "",
          maxAmount: "",
          website: "",
          logo: "🏦"
        });
      }
    } catch (error) {
      console.error("Error submitting form:", error);
      alert("Error adding scheme. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bank-admin-form-container">
      <div className="bank-admin-form-card">
        <div className="form-header">
          <div className="header-icon">💼</div>
          <h3>Add New Bank Loan Scheme</h3>
          <p>Fill in the details below to create a new loan scheme</p>
        </div>

        <form onSubmit={handleSubmit} className="bank-form">
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="bankName">Bank Name</label>
              <input 
                type="text" 
                id="bankName"
                name="bankName" 
                placeholder="Enter bank name"
                value={form.bankName} 
                onChange={handleChange} 
                required 
              />
            </div>

            <div className="form-group">
              <label htmlFor="schemeName">Scheme Name</label>
              <input 
                type="text" 
                id="schemeName"
                name="schemeName" 
                placeholder="Enter scheme name"
                value={form.schemeName} 
                onChange={handleChange} 
                required 
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="interestRate">Interest Rate (%)</label>
              <input 
                type="text" 
                id="interestRate"
                name="interestRate" 
                placeholder="e.g., 8.5"
                value={form.interestRate} 
                onChange={handleChange} 
                required 
              />
            </div>

            <div className="form-group">
              <label htmlFor="maxAmount">Max Amount</label>
              <input 
                type="text" 
                id="maxAmount"
                name="maxAmount" 
                placeholder="e.g., 50,00,000"
                value={form.maxAmount} 
                onChange={handleChange} 
                required 
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="website">Website URL</label>
            <input 
              type="text" 
              id="website"
              name="website" 
              placeholder="https://example.com"
              value={form.website} 
              onChange={handleChange} 
              required 
            />
          </div>

          <div className="form-group">
            <label htmlFor="logo">Logo Emoji</label>
            <div className="emoji-input-container">
              <input 
                type="text" 
                id="logo"
                name="logo" 
                placeholder="Choose an emoji"
                value={form.logo} 
                onChange={handleChange} 
                maxLength="2"
              />
              <span className="emoji-preview">{form.logo}</span>
            </div>
            <small className="helper-text">Enter a single emoji to represent the bank</small>
          </div>

          <button 
            type="submit" 
            className={`submit-btn ${isSubmitting ? 'submitting' : ''}`}
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <>
                <div className="spinner"></div>
                Adding Scheme...
              </>
            ) : (
              "Save Loan Scheme"
            )}
          </button>
        </form>
      </div>
    </div>
  );
}