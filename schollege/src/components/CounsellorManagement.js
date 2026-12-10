import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./CounsellorManagement.css";

const CounsellorManagement = () => {
  const [counsellors, setCounsellors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editingCounsellor, setEditingCounsellor] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    phoneNumber: "",
    email: "",
    password: "",
  });
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetchCounsellors();
  }, []);

  const fetchCounsellors = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch("https://carrier-1-9qft.onrender.com/api/counsellor", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setCounsellors(data);
      } else {
        setError("Failed to fetch counsellors");
      }
    } catch (error) {
      setError("Server error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (counsellor) => {
    setEditingCounsellor(counsellor);
    setFormData({
      name: counsellor.name,
      phoneNumber: counsellor.phoneNumber,
      email: counsellor.email,
      password: "",
    });
    setMessage("");
    setIsError(false);
  };

  const handleDelete = async (counsellorId) => {
    if (!window.confirm("Are you sure you want to delete this counsellor?")) {
      return;
    }

    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        `http://localhost:8000/api/counsellor/${counsellorId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.ok) {
        setMessage("Counsellor deleted successfully!");
        setIsError(false);
        await fetchCounsellors();
      } else {
        const data = await response.json();
        setMessage(data.message || "Failed to delete counsellor");
        setIsError(true);
      }
    } catch (error) {
      setMessage("Server error. Please try again.");
      setIsError(true);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setIsError(false);

    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        `http://localhost:8000/api/counsellor/${editingCounsellor._id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(formData),
        }
      );

      const data = await response.json();

      if (response.ok) {
        setMessage("Counsellor updated successfully!");
        setIsError(false);
        setEditingCounsellor(null);
        setFormData({
          name: "",
          phoneNumber: "",
          email: "",
          password: "",
        });
        await fetchCounsellors();
      } else {
        setMessage(data.message || "Failed to update counsellor");
        setIsError(true);
      }
    } catch (error) {
      setMessage("Server error. Please try again.");
      setIsError(true);
    }
  };

  const handleCancel = () => {
    setEditingCounsellor(null);
    setFormData({
      name: "",
      phoneNumber: "",
      email: "",
      password: "",
    });
    setMessage("");
  };

  const handleBack = () => {
    navigate("/home");
  };

  if (loading) {
    return (
      <div className="counsellorManagementContainer">
        <div className="loading">Loading counsellors...</div>
      </div>
    );
  }

  return (
    <div className="counsellorManagementContainer">
      <div className="counsellorManagementCard">
        <button className="backBtn" onClick={handleBack}>
          ← Back to Home
        </button>

        <h2 className="pageTitle">Counsellor Management</h2>
        <p className="pageSubtitle">
          Total Counsellors: {counsellors.length}/2
        </p>

        {error && <div className="errorMessage">{error}</div>}

        <div className="counsellorsList">
          {counsellors.length === 0 ? (
            <div className="noCounsellors">
              <p>No counsellors registered yet.</p>
              <button
                className="addFirstBtn"
                onClick={() => navigate("/register-counsellor")}
              >
                Add First Counsellor
              </button>
            </div>
          ) : (
            counsellors.map((counsellor) => (
              <div key={counsellor._id} className="counsellorCard">
                <div className="counsellorInfo">
                  <div className="counsellorHeader">
                    <h3>{counsellor.name}</h3>
                    <span className="counsellorBadge">Counsellor</span>
                  </div>
                  <div className="counsellorDetails">
                    <p>
                      <span className="icon">📧</span> {counsellor.email}
                    </p>
                    <p>
                      <span className="icon">📱</span> {counsellor.phoneNumber}
                    </p>
                    <p>
                      <span className="icon">📅</span> Joined:{" "}
                      {new Date(counsellor.date).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <div className="counsellorActions">
                  <button
                    className="editBtn"
                    onClick={() => handleEdit(counsellor)}
                  >
                    ✏️ Edit
                  </button>
                  <button
                    className="deleteBtn"
                    onClick={() => handleDelete(counsellor._id)}
                  >
                    🗑️ Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {editingCounsellor && (
          <div className="editModal">
            <div className="editModalContent">
              <h3>Edit Counsellor: {editingCounsellor.name}</h3>
              <form onSubmit={handleSubmit} className="editForm">
                <div className="formGroup">
                  <label>Full Name</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="formGroup">
                  <label>Phone Number</label>
                  <input
                    type="tel"
                    value={formData.phoneNumber}
                    onChange={(e) =>
                      setFormData({ ...formData, phoneNumber: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="formGroup">
                  <label>Email</label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) =>
                      setFormData({ ...formData, email: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="formGroup">
                  <label>New Password (leave blank to keep current)</label>
                  <input
                    type="password"
                    value={formData.password}
                    onChange={(e) =>
                      setFormData({ ...formData, password: e.target.value })
                    }
                    placeholder="Enter new password to change"
                  />
                </div>
                <div className="formActions">
                  <button type="submit" className="updateBtn">
                    💾 Update Counsellor
                  </button>
                  <button
                    type="button"
                    className="cancelBtn"
                    onClick={handleCancel}
                  >
                    ❌ Cancel
                  </button>
                </div>
                {message && (
                  <div className={isError ? "errorMessage" : "successMessage"}>
                    {message}
                  </div>
                )}
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CounsellorManagement;
