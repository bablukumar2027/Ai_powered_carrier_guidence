// components/Government/GovernmentProfile.js
import React, { useContext } from "react";
import { AuthContext } from "./AuthContext";

const GovernmentProfile = () => {
  const { user, logout } = useContext(AuthContext);

  const handleLogout = () => {
    logout();
    window.location.href = "/government/login";
  };

  if (!user) {
    return (
      <div style={{ padding: "2rem", textAlign: "center" }}>
        <h2>Please Login First</h2>
        <button onClick={() => window.location.href = "/government/login"}>
          Go to Login
        </button>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: "900px", margin: "0 auto", padding: "2rem" }}>
      <h1>Government Employee Profile</h1>

      <button
        onClick={handleLogout}
        style={{
          background: "#dc3545",
          color: "white",
          padding: "0.5rem 1rem",
          border: "none",
          borderRadius: "4px",
          float: "right",
          cursor: "pointer",
        }}
      >
        Logout
      </button>

      <div
        style={{
          background: "#f8f9fa",
          padding: "20px",
          borderRadius: "12px",
          marginTop: "20px",
        }}
      >
        {/* PERSONAL DETAILS */}
        <h2>Personal Details</h2>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
          <p><strong>Full Name:</strong> {user.fullName}</p>
          <p><strong>Gender:</strong> {user.gender}</p>
          <p><strong>Date of Birth:</strong> {user.dob}</p>
          <p><strong>Mobile:</strong> {user.mobile}</p>
          <p><strong>Email:</strong> {user.email}</p>
          <p><strong>Aadhar Number:</strong> {user.aadhar}</p>
          <p><strong>Employee ID:</strong> {user.employeeId}</p>
        </div>

        {/* GOVERNMENT DETAILS */}
        <h2 style={{ marginTop: "25px" }}>Government Details</h2>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
          <p><strong>Role:</strong> {user.governmentRole}</p>
          <p><strong>Posting District:</strong> {user.postingDistrict}</p>
        </div>

        {/* WORK INFO */}
        <h2 style={{ marginTop: "25px" }}>Work Information</h2>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
          <p><strong>Regions Covered:</strong> {user.regionCovered?.join(", ")}</p>
          <p><strong>Experience:</strong> {user.experience} years</p>
          <p><strong>Access Level:</strong> {user.accessLevel}</p>
        </div>

        {/* DOCUMENTS */}
        <h2 style={{ marginTop: "25px" }}>Verification Documents</h2>
        <div>
          <p>
            <strong>Govt ID Card:</strong>{" "}
            {user.govtIdCard ? (
              <a href={`http://localhost:8000/${user.govtIdCard}`} target="_blank" rel="noopener noreferrer">View</a>
            ) : "Not Uploaded"}
          </p>

          <p>
            <strong>Appointment Letter:</strong>{" "}
            {user.appointmentLetter ? (
              <a href={`http://localhost:8000/${user.appointmentLetter}`} target="_blank" rel="noopener noreferrer">View</a>
            ) : "Not Uploaded"}
          </p>

          <p>
            <strong>Office Stamp:</strong>{" "}
            {user.officeStamp ? (
              <a href={`http://localhost:8000/${user.officeStamp}`} target="_blank" rel="noopener noreferrer">View</a>
            ) : "Not Uploaded"}
          </p>

          <p>
            <strong>Profile Photo:</strong>{" "}
            {user.profilePhoto ? (
              <img
                src={`http://localhost:8000/${user.profilePhoto}`}
                alt="Profile"
                width="120"
                style={{ borderRadius: "10px", marginTop: "10px" }}
              />
            ) : "Not Uploaded"}
          </p>
        </div>
      </div>
    </div>
  );
};

export default GovernmentProfile;