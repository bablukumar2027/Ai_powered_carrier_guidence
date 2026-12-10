import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./GovernmentSignup.css";

const GovernmentSignup = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    fullName: "",
    gender: "",
   
    mobile: "",
    email: "",
    employeeId: "",

    governmentRole: "",
    postingDistrict: "",

    regionCovered: [],
 

    accessLevel: "",
    password: "",
    confirmPassword: "",
    agreement: false,
  });

  const [files, setFiles] = useState({
    govtIdCard: null,
   
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleMultiSelect = (e) => {
    const selected = [...e.target.selectedOptions].map((opt) => opt.value);
    setFormData((prev) => ({ ...prev, regionCovered: selected }));
  };

  const handleFileChange = (e) => {
    const { name, files: selectedFiles } = e.target;
    setFiles((prev) => ({ ...prev, [name]: selectedFiles[0] }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const submitData = new FormData();

    // All text fields
    Object.keys(formData).forEach((key) => {
      if (key === "regionCovered") {
        submitData.append(key, JSON.stringify(formData[key])); // FIXED
      } else {
        submitData.append(key, formData[key]);
      }
    });

    // All files
    Object.keys(files).forEach((key) => {
      if (files[key]) submitData.append(key, files[key]);
    });

    try {
      const response = await fetch(
        "https://carrier-1-9qft.onrender.com/api/government/signup",
        {
          method: "POST",
          body: submitData,
        }
      );

      const result = await response.json();

      if (!result.success) {
        alert(result.message || "Signup failed");
        return;
      }

      // Save token + user in localStorage
      localStorage.setItem("governmentToken", result.token);
      localStorage.setItem("governmentUser", JSON.stringify(result.user));

      // Force refresh header (storage event)
      window.dispatchEvent(new Event("storage"));

      alert("Signup Successful!");
      localStorage.setItem("role", "government");

      navigate("/government/dashboard");
    } catch (error) {
      console.error("Signup Error:", error);
      alert("Error connecting to server");
    }
  };

  return (
    <div className="gov-signup-container">
      <h2>Government Employee Signup</h2>

      <form onSubmit={handleSubmit}>
        <h3>Personal Details</h3>

        <input
          type="text"
          name="fullName"
          placeholder="Full Name"
          onChange={handleChange}
        />

        <select name="gender" onChange={handleChange}>
          <option value="">Select Gender</option>
          <option>Male</option>
          <option>Female</option>
          <option>Other</option>
        </select>

        

        <input
          type="text"
          name="mobile"
          placeholder="Mobile Number"
          maxLength="10"
          onChange={handleChange}
          pattern="\d{10}"
          required
        />

        <input
          type="email"
          name="email"
          placeholder="Email Address"
          onChange={handleChange}
        />

        <input
          type="text"
          name="employeeId"
          placeholder="Employee ID (10 digits)"
          maxLength="10"
          onChange={handleChange}
          pattern="\d{10}"
          required
        />

        <h3>Official Government Details</h3>

        <select name="governmentRole" onChange={handleChange}>
          <option value="">Select Role</option>
          <option>State Officer</option>
          <option>District Officer</option>
          <option>Block Officer</option>
        </select>

        <input
          type="text"
          name="postingDistrict"
          placeholder="Posting District"
          onChange={handleChange}
        />

        <h3>Verification Documents</h3>

        <label>Govt ID Card</label>
        <input type="file" name="govtIdCard" onChange={handleFileChange} />

    

      

        <h3>Work Information</h3>

        <label>Region Covered</label>
        <select multiple onChange={handleMultiSelect}>
          <option>Bhopal</option>
          <option>Indore</option>
          <option>Ujjain</option>
          <option>Gwalior</option>
        </select>

        <input
          type="number"
          name="experience"
          placeholder="Years of Experience"
          onChange={handleChange}
        />

        <h3>Access Level</h3>

        <select name="accessLevel" onChange={handleChange}>
          <option value="">Select Access Level</option>
          <option>State Level</option>
          <option>District Level</option>
          <option>Block Level</option>
          <option>School Level</option>
        </select>

        <h3>Account Security</h3>

        <input
          type="password"
          name="password"
          placeholder="Password"
          onChange={handleChange}
        />

        <input
          type="password"
          name="confirmPassword"
          placeholder="Confirm Password"
          onChange={handleChange}
        />

        <label>
          <input type="checkbox" name="agreement" onChange={handleChange} />I
          confirm that the information provided is correct
        </label>

        <button type="submit">Register</button>

        <div className="login-redirect-box" style={{ marginTop: "20px" }}>
          <p>Already have an account?</p>
          <button
            type="button"
            onClick={() => navigate("/government/login")}
            style={{
              padding: "10px 18px",
              background: "#007bff",
              color: "white",
              border: "none",
              borderRadius: "5px",
              cursor: "pointer",
            }}
          >
            Go to Login
          </button>
        </div>
      </form>
    </div>
  );
};

export default GovernmentSignup;
