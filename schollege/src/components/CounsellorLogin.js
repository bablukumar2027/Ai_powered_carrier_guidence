import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "./contexts/AuthContext";
import '../styles/universal-form.css';

const CounsellorLogin = () => {
  const { login } = useAuth();         
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const validate = () => {
    const errs = {};

    if (!formData.email.trim()) {
      errs.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errs.email = "Invalid email format";
    }

    if (!formData.password) {
      errs.password = "Password is required";
    } else if (formData.password.length < 6) {
      errs.password = "Password must be at least 6 characters";
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validate()) {
      return;
    }

    setErrors({});
    setIsLoading(true);

    try {
      console.log("🔍 Attempting login with:", formData.email);
      
      const response = await fetch(
        "https://carrier-1-9qft.onrender.com/api/institution/counsellor/login",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(formData),
        }
      );

      console.log("📡 Response status:", response.status);
      console.log("📡 Response ok:", response.ok);

      const data = await response.json();
      console.log("📨 Response data:", data);

      if (response.ok) {
        console.log("Login successful, user data:", data.user);
        console.log("UserType from backend:", data.user.userType);
        
        // Ensure user has correct userType
        const userData = {
          ...data.user,
          userType: "counsellor" // Force set to counsellor
        };
        
        // Store data first
        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(userData));
        
        // Then call login function
        login(userData, data.token);   
        setErrors({ success: "Login successful! Redirecting..." });

        // Navigate immediately
        console.log("🚀 About to navigate to /counsellor-home");
        navigate("/counsellor-home");
        console.log("✅ Navigation command sent");
      } else {
        setErrors({ submit: data.message || "Login failed" });
      }
    } catch (error) {
      console.error("Login error:", error);
      console.error("Error details:", error.message);
      setErrors({ submit: "Server error. Please try again." });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="form-container">
      <div className="form-card">
        <h1 className="form-title">Counsellor Login</h1>
        <p className="form-subtitle">
          Access your counsellor dashboard to guide students
        </p>

        {errors.success && (
          <div className="message message-success">
            ✅ {errors.success}
          </div>
        )}

        {errors.submit && (
          <div className="message message-error">
            ❌ {errors.submit}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="counsellor@institution.edu"
              className={errors.email ? 'error' : ''}
              disabled={isLoading}
            />
            {errors.email && <div className="error-text">{errors.email}</div>}
          </div>

          <div className="form-group">
            <label>Password</label>
            <div className="input-with-toggle">
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Enter your password"
                className={errors.password ? 'error' : ''}
                disabled={isLoading}
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                disabled={isLoading}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
            {errors.password && <div className="error-text">{errors.password}</div>}
          </div>

          <button type="submit" className="btn btn-primary" disabled={isLoading}>
            {isLoading ? 'Logging in...' : 'Login'}
          </button>
        </form>

        <div className="auth-switch">
          <p>
            Back to{" "}
            <button 
              type="button" 
              className="link"
              onClick={() => navigate("/login")}
            >
              School/College Login
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default CounsellorLogin;