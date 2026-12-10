import React from "react";
import { useNavigate } from "react-router-dom";
import "./RoleSelection.css";

const RoleSelection = () => {
  const navigate = useNavigate();

  return (
    <div className="role-container">
      <h2>Select Your Role</h2>

      <div className="role-options">

        <div className="role-card" onClick={() => navigate("/government/signup")}>
          <h3>Government Employee</h3>
          <p>Register using your official government details.</p>
        </div>

        <div className="role-card" onClick={() => navigate("/ngo/signup")}>
          <h3>NGO Worker</h3>
          <p>Register as an NGO volunteer/field officer.</p>
        </div>

      </div>
    </div>
  );
};

export default RoleSelection;
