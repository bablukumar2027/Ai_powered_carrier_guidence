import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from './contexts/AuthContext';
import './RegisterCounsellor.css';

const RegisterCounsellor = () => {
    const { user, token, handleAuthError } = useAuth();
    const [formData, setFormData] = useState({
        name: "",
        phoneNumber: "",
        email: "",
        password: ""
    });

    const [existingCounsellors, setExistingCounsellors] = useState([]);
    const [editingCounsellorId, setEditingCounsellorId] = useState(null);
    const [message, setMessage] = useState("");
    const [isError, setIsError] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const navigate = useNavigate();

    useEffect(() => {
        console.log("🔍 RegisterCounsellor - User from AuthContext:", user);
        console.log("🔍 RegisterCounsellor - Token from AuthContext:", token ? "Token exists" : "No token");
        
        if (!token || !user) {
            setMessage("Please login to access this page.");
            setIsError(true);
            return;
        }

        // Check if user has proper permissions (institution admin or counsellor)
        if (user.userType !== 'institution' && user.userType !== 'counsellor') {
            setMessage("You don't have permission to access this page.");
            setIsError(true);
            return;
        }

        fetchExistingCounsellors();
    }, [user, token]);

    const fetchExistingCounsellors = async () => {
        console.log("🔍 Fetching counsellors with token:", token ? "Token exists" : "No token");

        try {
            const response = await fetch("http://localhost:8000/api/counsellor", {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            console.log("📡 Response status:", response.status);
            
            if (response.ok) {
                const data = await response.json();
                setExistingCounsellors(data);
            } else {
                const errorData = await response.json();
                console.error("❌ Error fetching counsellors:", errorData);
                if (response.status === 401) {
                    handleAuthError(response.status);
                    setMessage("Authentication failed. Please login again.");
                    setIsError(true);
                }
            }
        } catch (err) {
            console.error("Error loading counsellors", err);
            setMessage("Network error. Please check your connection.");
            setIsError(true);
        }
    };

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage("");
        setIsError(false);
        setIsLoading(true);

        try {
            let url, method;

            if (editingCounsellorId) {
                url = `http://localhost:8000/api/counsellor/${editingCounsellorId}`;
                method = "PUT";
            } else {
                if (existingCounsellors.length >= 2) {
                    setIsError(true);
                    setMessage("Maximum 2 counsellors allowed per institution.");
                    setIsLoading(false);
                    return;
                }

                url = "http://localhost:8000/api/counsellor/register";
                method = "POST";
            }

            console.log("🚀 Making request to:", url);
            console.log("🔍 Using token:", token ? "Token exists" : "No token");
            console.log("📤 Sending data:", formData);

            const response = await fetch(url, {
                method,
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify(formData)
            });

            console.log("📡 Response status:", response.status);
            console.log("📡 Response ok:", response.ok);

            const data = await response.json();
            console.log("📨 Response data:", data);

            if (response.ok) {
                setMessage(editingCounsellorId ? "Counsellor updated successfully!" : "Counsellor registered successfully!");
                setIsError(false);

                setEditingCounsellorId(null);
                setFormData({ name: "", phoneNumber: "", email: "", password: "" });

                fetchExistingCounsellors();
            } else {
                if (response.status === 401) {
                    handleAuthError(response.status);
                    setMessage("Authentication failed. Please login again.");
                } else {
                    setIsError(true);
                    setMessage(data.message || "Failed to process request.");
                }
            }
        } catch (err) {
            setIsError(true);
            setMessage("Server error. Try again later.");
        } finally {
            setIsLoading(false);
        }
    };

    const handleEditCounsellor = (c) => {
        setEditingCounsellorId(c._id);
        setFormData({
            name: c.name,
            phoneNumber: c.phoneNumber,
            email: c.email,
            password: ""
        });

        setMessage("Edit mode enabled. Update details and submit.");
    };

    const handleBack = () => navigate("/home");

    return (
        <div className="registerCounsellorContainer">
            <div className="registerCounsellorCard">

                <button className="backBtn" onClick={handleBack}>← Back</button>

                <h2 className="registerCounsellorTitle">
                    {editingCounsellorId ? "Update Counsellor" : "Register Counsellor"}
                </h2>

                {/* Existing Counsellors */}
                {existingCounsellors.length > 0 && (
                    <div className="existingCounsellors">
                        <h3>Registered Counsellors ({existingCounsellors.length}/2)</h3>

                        <div className="counsellorList">
                            {existingCounsellors.map((c) => (
                                <div className="counsellorCard" key={c._id}>
                                    <div>
                                        <h4>{c.name}</h4>
                                        <p>📧 {c.email}</p>
                                        <p>📱 {c.phoneNumber}</p>
                                    </div>
                                    <button className="editBtn" onClick={() => handleEditCounsellor(c)}>Edit</button>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Form */}
                {existingCounsellors.length < 2 || editingCounsellorId ? (
                    <form onSubmit={handleSubmit} className="registerCounsellorForm">

                        <div className="formGroup">
                            <label>Name</label>
                            <input type="text" name="name" value={formData.name} onChange={handleChange} required />
                        </div>

                        <div className="formGroup">
                            <label>Phone Number</label>
                            <input type="text" name="phoneNumber" value={formData.phoneNumber} onChange={handleChange} required />
                        </div>

                        <div className="formGroup">
                            <label>Email</label>
                            <input type="email" name="email" value={formData.email} onChange={handleChange} required />
                        </div>

                        <div className="formGroup">
                            <label>Password</label>
                            <input type="password" name="password" value={formData.password} onChange={handleChange} required={!editingCounsellorId} />
                        </div>

                        <button className="registerCounsellorBtn" disabled={isLoading}>
                            {isLoading ? "Processing..." : editingCounsellorId ? "Update Counsellor" : "Register Counsellor"}
                        </button>
                    </form>
                ) : (
                    <p className="limitReached">You have reached the maximum limit of 2 counsellors.</p>
                )}

                {message && <div className={isError ? "errorMessage" : "successMessage"}>{message}</div>}
            </div>
        </div>
    );
};

export default RegisterCounsellor;