import React, { useState } from "react";
import "./NGOLogin.css";

const NGOWorkerLogin = () => {
  const [loginData, setLoginData] = useState({
    emailOrMobile: "",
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
      const response = await fetch("https://carrier-1-9qft.onrender.com/api/ngo/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(loginData),
      });

      const result = await response.json();
      console.log("Login Result:", result);

      if (response.ok && result.success) {
        // 🟢 Save token + user
        localStorage.setItem("ngoToken", result.token);
        localStorage.setItem("ngoUser", JSON.stringify(result.user));

        // 🔥 Force Header refresh
        window.dispatchEvent(new Event("storage"));
       localStorage.setItem("role", "ngo");

        alert("NGO Login Successful!");

        // Redirect
        window.location.href = "/ngo/dashboard";
      } else {
        setError(result.message || "Invalid email/mobile or password");
      }
    } catch (err) {
      console.error("Login Error:", err);
      setError("Network error, please try again.");
    }
  };

  return (
    <div className="ngo-login-container">
      <h2>NGO Worker Login</h2>

      {error && (
        <div style={{ color: "red", marginBottom: "10px" }}>❌ {error}</div>
      )}

      <form onSubmit={handleSubmit}>
        <input
          type="text"
          name="emailOrMobile"
          placeholder="Email or Mobile Number"
          value={loginData.emailOrMobile}
          onChange={handleChange}
          required
        />

        <input
          type="password"
          name="password"
          placeholder="Password"
          value={loginData.password}
          onChange={handleChange}
          required
        />

        <button type="submit">Login</button>

        <div className="ngo-auth-switch">
          <p>Don't have an account?</p>
          <button
            type="button"
            className="ngo-login-btn"
            onClick={() => (window.location.href = "/ngo/signup")}
          >
            Create an Account
          </button>
        </div>
      </form>
    </div>
  );
};

export default NGOWorkerLogin;
