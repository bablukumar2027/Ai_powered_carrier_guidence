import React, { useState } from "react";
import "./NGOSignup.css";

const NGOSignup = () => {
  const [formData, setFormData] = useState({
    fullName: "",
    gender: "",
    dob: "",
    mobile: "",
    email: "",
    workerRole: "",
    experience: "",

    ngoName: "",
    ngoRegNumber: "",
    ngoType: "",
    ngoEmail: "",
    ngoAddress: "",
    ngoDistrict: "",
    ngoState: "",
    ngoWebsite: "",

    areaOfWork: [],
    languages: [],
    skills: [],
    maxStudents: "",
    preferredDistricts: [],

    password: "",
    confirmPassword: "",
  });

  const [files, setFiles] = useState({
    regCertificate: null,
    authorizationLetter: null,
    profilePhoto: null,
  });

// -----------------------------
  // Input Handler (with validations)
  // -----------------------------
  const handleChange = (e) => {
    const { name, value } = e.target;

    // 👉 Mobile 10 digits only
    if (name === "mobile") {
      const clean = value.replace(/\D/g, "").slice(0, 10);
      return setFormData((prev) => ({ ...prev, mobile: clean }));
    }

    // 👉 NGO Registration Number 5 digits only
    if (name === "ngoRegNumber") {
      const clean = value.replace(/\D/g, "").slice(0, 5);
      return setFormData((prev) => ({ ...prev, ngoRegNumber: clean }));
    }

    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // Email validation
  const validateEmail = (email) => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  };

  // Multi-select handler
  const handleMultiSelect = (e, fieldName) => {
    const values = [...e.target.selectedOptions].map((o) => o.value);
    setFormData((prev) => ({ ...prev, [fieldName]: values }));
  };

// File handler
  const handleFileChange = (e) => {
    const { name, files: selected } = e.target;
    if (selected && selected[0]) {
      console.log(`File selected for ${name}:`, selected[0].name);
      setFiles((prev) => ({ ...prev, [name]: selected[0] }));
    }
  };

// -----------------------------
  // Submit API
  // -----------------------------
  const handleSubmit = async (e) => {
    e.preventDefault();
    console.log("Form data submitted:", formData);
    console.log("Files:", files);

    // Basic validation
    if (!formData.fullName || !formData.email || !formData.mobile || !formData.password) {
      alert("⚠️ Please fill all required fields marked with *");
      return;
    }

    // Email validation
    if (!validateEmail(formData.email)) {
      alert("⚠️ Please enter a valid email address");
      return;
    }

    // NGO specific validations
    if (!formData.ngoName || !formData.ngoRegNumber || !formData.ngoType) {
      alert("⚠️ Please fill all NGO details");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      alert("⚠️ Passwords do not match");
      return;
    }

    if (formData.password.length < 6) {
      alert("⚠️ Password must be at least 6 characters long");
      return;
    }

    try {
      const fd = new FormData();

      // append all text fields (handle arrays properly)
      for (let key in formData) {
        if (Array.isArray(formData[key])) {
          fd.append(key, JSON.stringify(formData[key]));
        } else {
          fd.append(key, formData[key]);
        }
      }

      // append all files
      for (let key in files) {
        if (files[key]) {
          fd.append(key, files[key]);
        }
      }

      console.log("Sending FormData to server...");

      const response = await fetch("https://carrier-1-9qft.onrender.com/api/ngo/register", {
        method: "POST",
        body: fd,
      });

      const result = await response.json();
      console.log("Signup Result:", result);

      if (response.ok && result.success) {
        // Save token + user
        localStorage.setItem("ngoToken", result.token);
        localStorage.setItem("ngoUser", JSON.stringify(result.user));

        // ⭐️ Save ROLE
        localStorage.setItem("role", "ngo");

        alert("🎉 NGO Signup Successful!");

        // Redirect
        window.location.href = "/ngo/dashboard";
      } else {
        // Handle specific error messages
        if (result.message && result.message.includes("already registered")) {
          alert("⚠️ " + result.message + "\n\nIf you already have an account, please login instead.");
        } else if (result.message && result.message.includes("duplicate")) {
          alert("⚠️ " + result.message);
        } else {
          alert("❌ " + (result.message || "Signup Failed. Please try again."));
        }
      }
    } catch (err) {
      console.error("Signup Error:", err);
      alert("Network error, please try again.");
    }
  };

  return (
    <div className="ngo-signup-container">
      <h2>NGO Worker Signup</h2>

      <form onSubmit={handleSubmit}>
        {/* SECTION A – PERSONAL DETAILS */}
        <h3>Personal Details</h3>

<input
          type="text"
          name="fullName"
          placeholder="Full Name *"
          value={formData.fullName}
          onChange={handleChange}
          required
        />

<select name="gender" value={formData.gender} onChange={handleChange} required>
          <option value="">Select Gender *</option>
          <option value="Male">Male</option>
          <option value="Female">Female</option>
          <option value="Other">Other</option>
        </select>

        <input type="date" name="dob" value={formData.dob} onChange={handleChange} required />

        <input
          type="text"
          name="mobile"
          placeholder="Mobile Number (10 digits)"
          maxLength={10}
          value={formData.mobile}
          onChange={handleChange}
        />

<input
          type="email"
          name="email"
          placeholder="Email Address *"
          value={formData.email}
          onChange={handleChange}
          required
        />

        {/* Aadhar removed */}

<select name="workerRole" value={formData.workerRole} onChange={handleChange} required>
          <option value="">Select Worker Role *</option>
          <option value="Volunteer">Volunteer</option>
          <option value="Counselor">Counselor</option>
          <option value="Field Officer">Field Officer</option>
        </select>

        <input
          type="number"
          name="experience"
          placeholder="Experience (in years)"
          onChange={handleChange}
        />

        {/* SECTION B – NGO DETAILS */}
        <h3>NGO Details</h3>

<input
          type="text"
          name="ngoName"
          placeholder="NGO Name *"
          value={formData.ngoName}
          onChange={handleChange}
          required
        />

        <input
          type="text"
          name="ngoRegNumber"
          placeholder="NGO Registration Number (5 digits)"
          value={formData.ngoRegNumber}
          maxLength={5}
          onChange={handleChange}
        />

<select name="ngoType" value={formData.ngoType} onChange={handleChange} required>
          <option value="">Select NGO Type *</option>
          <option value="Mental Health NGO">Mental Health NGO</option>
          <option value="Career Guidance NGO">Career Guidance NGO</option>
          <option value="Child & Family Support NGO">Child & Family Support NGO</option> 
          <option value="General Support / Welfare NGO">General Support / Welfare NGO</option> 
          <option value="Female Ngo">Female Ngo</option> 
        </select>

<input
          type="email"
          name="ngoEmail"
          placeholder="NGO Email *"
          value={formData.ngoEmail}
          onChange={handleChange}
          required
        />

<textarea
          name="ngoAddress"
          placeholder="NGO Address *"
          value={formData.ngoAddress}
          onChange={handleChange}
          required
        />

<input
          type="text"
          name="ngoDistrict"
          placeholder="District *"
          value={formData.ngoDistrict}
          onChange={handleChange}
          required
        />

<input
          type="text"
          name="ngoState"
          placeholder="State *"
          value={formData.ngoState}
          onChange={handleChange}
          required
        />

        <input
          type="text"
          name="ngoWebsite"
          placeholder="NGO Website (Optional)"
          onChange={handleChange}
        />

        {/* SECTION C – VERIFICATION DOCUMENTS */}
        <h3>Verification Documents</h3>

<label>NGO Registration Certificate *</label>
        <input type="file" name="regCertificate" onChange={handleFileChange} required />

        <label>Worker ID / Authorization Letter *</label>
        <input
          type="file"
          name="authorizationLetter"
          onChange={handleFileChange}
          required
        />

        <label>Profile Photo *</label>
        <input type="file" name="profilePhoto" onChange={handleFileChange} required />

        {/* SECTION D – SKILLS & WORK AREA */}
        <h3>Skills & Work Area</h3>

        <label>Area of Work</label>
        <select multiple onChange={(e) => handleMultiSelect(e, "areaOfWork")}>
          <option>Education</option>
          <option>Women Empowerment</option>
          <option>Youth Skill</option>
          <option>Mental Health</option>
          <option>Govt Schemes</option>
        </select>

        <label>Languages Known</label>
        <select multiple onChange={(e) => handleMultiSelect(e, "languages")}>
          <option>Hindi</option>
          <option>English</option>
          
          <option>Marathi</option>
          <option>Gujarati</option>
        </select>

        <label>Career Guidance Skills</label>
        <select multiple onChange={(e) => handleMultiSelect(e, "skills")}>
          <option>Counselling</option>
          <option>Resume Making</option>
          <option>Career Roadmap</option>
          <option>Scholarship Help</option>
        </select>

        <input
          type="number"
          name="maxStudents"
          placeholder="Maximum students you can guide"
          onChange={handleChange}
        />

        <label>Preferred District(s)</label>
        <select
          multiple
          onChange={(e) => handleMultiSelect(e, "preferredDistricts")}
        >
          <option>Bhopal</option>
          <option>Indore</option>
          <option>Gwalior</option>
          <option>Ujjain</option>
        </select>

        {/* SECURITY */}
        <h3>Account Security</h3>

<input
          type="password"
          name="password"
          placeholder="Password *"
          value={formData.password}
          onChange={handleChange}
          required
        />

        <input
          type="password"
          name="confirmPassword"
          placeholder="Confirm Password *"
          value={formData.confirmPassword}
          onChange={handleChange}
          required
        />

        <button type="submit">Register</button>

<div className="ngo-auth-switch">
          <p>🔐 Already have an NGO account?</p>
          <button
            type="button"
            className="ngo-login-btn"
            onClick={() => (window.location.href = "/ngo/login")}
          >
            Login Here
          </button>
        </div>
      </form>
    </div>
  );
};

export default NGOSignup;
