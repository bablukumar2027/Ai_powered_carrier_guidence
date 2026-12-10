import React, { useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "./AuthContext";
import "./GovernmentLogin.css";

const GovernmentLogin = () => {
  const navigate = useNavigate();
  const { loginGovernment } = useContext(AuthContext);

  const [loginData, setLoginData] = useState({
    employeeIdOrEmail: "",
    password: "",
  });

  const [error, setError] = useState("");

  const handleChange = (e) => {
    setLoginData({ ...loginData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const res = await fetch("https://carrier-1-9qft.onrender.com/api/government/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(loginData),
      });

      const result = await res.json();

      if (!result.success) {
        setError(result.message || "Invalid login details");
        return;
      }

      // Save token + user in localStorage
// Save token + user in localStorage
// Update Context (this will also store data in localStorage)
loginGovernment(result.user, result.token);

// Force Header to refresh
window.dispatchEvent(new Event("storage"));

alert("Login Successful!");
localStorage.setItem("role", "government");

navigate("/government/dashboard");


    } catch (err) {
      console.error("Login Error:", err);
      setError("Network error. Try again.");
    }
  };

  return (
    <div className="gov-login-container">
      <h2>Government Employee Login</h2>

      {error && <p className="error-box">❌ {error}</p>}

      <form onSubmit={handleSubmit}>
        <input
          type="text"
          name="employeeIdOrEmail"
          placeholder="Email or Employee ID"
          onChange={handleChange}
          required
        />

        <input
          type="password"
          name="password"
          placeholder="Password"
          onChange={handleChange}
          required
        />

        <button type="submit">Login to Government Portal</button>

        <div className="login-links">
          <a href="/government/forgot-password">Forgot Password?</a>
          <a href="/government/signup">Create Account</a>
        </div>
      </form>
    </div>
  );
};

export default GovernmentLogin;
