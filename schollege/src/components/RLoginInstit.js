import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "./contexts/AuthContext";
import { API_ENDPOINTS } from "../utils/apiConfig";
import '../styles/universal-form.css';

const RLoginInstit = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const validate = () => {
    const newErrors = {};

    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Invalid email format";
    }

    if (!formData.password) {
      newErrors.password = "Password is required";
    } else if (formData.password.length < 6) {
      newErrors.password = "Password must be at least 6 characters";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validate()) {
      return;
    }

    setIsLoading(true);
    setErrors({});

try {
      const response = await fetch(
        API_ENDPOINTS.INSTITUTION_LOGIN,
        {
          method: "POST",
          headers: { 
            "Content-Type": "application/json",
            "Accept": "application/json"
          },
          credentials: "include",
          body: JSON.stringify(formData),
        }
      );

      const data = await response.json();

      if (response.ok && data.success) {
        // Use AuthContext login method
        login(data.user, data.token);
        
        setErrors({ success: "Login successful! Redirecting..." });
        
        setTimeout(() => {
          navigate("/home");
        }, 1000);
      } else {
        setErrors({ submit: data.message || "Login failed" });
      }
    } catch (error) {
      console.error("Login error:", error);
      setErrors({ submit: "Server error. Please try again." });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="form-container">
      <div className="form-card">
        <h1 className="form-title">Institution Login</h1>
        <p className="form-subtitle">
          Access your school or college management dashboard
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
            <label>Email Address</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="admin@institution.edu"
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

          <div className="form-actions">
            <button type="submit" className="btn btn-primary" disabled={isLoading}>
              {isLoading ? (
                <span className="loading-spinner"></span>
              ) : 'Login'}
            </button>

            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                setFormData({ email: "", password: "" });
                setErrors({});
              }}
              disabled={isLoading}
            >
              Clear
            </button>
          </div>
        </form>

        <div className="auth-switch">
          <p>Don't have an account? 
            <button 
              type="button" 
              className="link"
              onClick={() => navigate("/institution/signup")}
              disabled={isLoading}
            >
              Register here
            </button>
          </p>
          
          <p>
            <button 
              type="button" 
              className="link"
              onClick={() => navigate("/counsellor-login")}
              disabled={isLoading}
            >
              Counsellor Login
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default RLoginInstit;