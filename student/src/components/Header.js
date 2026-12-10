// components/Header.js
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { GraduationCap, User, LogOut, ChevronDown, Loader, Edit } from "lucide-react";
import API_BASE_URL from "../api/config.js";
import "./Header.css";

const Header = () => {
  const [user, setUser] = useState(null);
  const [showProfile, setShowProfile] = useState(false);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const logoPath = process.env.PUBLIC_URL + "/logooo.svg";


  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const urlParams = new URLSearchParams(window.location.search);
        const urlToken = urlParams.get("token");

        let token = urlToken || localStorage.getItem("token");

        // token from URL → save & keep current URL
        if (urlToken) {
          localStorage.setItem("token", urlToken);
          window.history.replaceState({}, "", window.location.pathname);
        }

        if (!token) {
          setLoading(false);
          return;
        }

        const response = await fetch(`${API_BASE_URL}/api/auth/me`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });

        if (response.ok) {
          const userData = await response.json();
          setUser(userData.user);
          localStorage.setItem("user", JSON.stringify(userData.user));
        } else {
          // INVALID TOKEN → बस साफ करो (ProtectedRoute संभालेगा redirect)
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          setUser(null);
        }
      } catch (error) {
        console.error("Error fetching user data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, []);

  const handleLogout = async () => {
    try {
      const token = localStorage.getItem("token");
      if (token) {
        await fetch(`${API_BASE_URL}/api/auth/logout`, {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
        });
      }
    } catch (e) {
      console.log("Logout error:", e);
    } finally {
      localStorage.removeItem("token");
      localStorage.removeItem("user");

      // logout → हमेशा 3000/login
      window.location.href = "https://carrier-student.vercel.app";
    }
  };

  const navigateToProfile = () => {
    setShowProfile(false);
    navigate("/profile");
  };

  const handleImageError = (e) => {
    e.target.style.display = "none";
    const fallback = e.target.nextSibling;
    if (fallback) fallback.style.display = "flex";
  };

  if (loading) {
    return (
      <header className="header">
        <div className="header-container">
          <div className="logo">
            <div className="logo-icon-wrapper">
              <img
                src={logoPath}
                alt="MargDarshak Logo"
                className="logo-img"
                onError={handleImageError}
              />
            </div>
            <h1 className="logo-title">MargDarshak</h1>
          </div>
          <div className="loading-spinner">
            <Loader size={20} className="spinner" />
          </div>
        </div>
      </header>
    );
  }

  return (
    <header className="header">
      <div className="header-container">
        
        {/* Logo */}
        <div className="logo">
          <div className="logo-icon-wrapper">
            <img
              src="/logooo.svg"
              alt="MargDarshak Logo"
              className="logo-img"
              onError={handleImageError}
            />
            
          </div>
          <h1 className="logo-title">MargDarshak</h1>
        </div>

        {/* Profile */}
        {user && (
          <div className="profile-section">
            <div className="profile-avatar-wrapper">
              <button
                className="profile-avatar-btn"
                onClick={() => setShowProfile(!showProfile)}
              >
                <div className="profile-avatar">
                  {user.email
                    ? user.email.charAt(0).toUpperCase()
                    : user.name
                    ? user.name.charAt(0).toUpperCase()
                    : <User size={16} />}
                </div>
              </button>

              {showProfile && (
                <div className="profile-dropdown">
                  <button className="profile-menu-item" onClick={navigateToProfile}>
                    <Edit size={16} /> Edit Profile
                  </button>
                  <button className="profile-menu-item logout" onClick={handleLogout}>
                    <LogOut size={16} /> Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {showProfile && (
        <div
          className="dropdown-overlay"
          onClick={() => setShowProfile(false)}
        />
      )}
    </header>
  );
};

export default Header;
