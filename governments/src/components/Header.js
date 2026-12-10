// components/Header.js
import React, { useState, useEffect, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronDown, LogOut } from "lucide-react";
import { AuthContext } from "./Government/AuthContext"; 
import "./Header.css";

const Header = () => {
  const navigate = useNavigate();
  const { user: ctxUser } = useContext(AuthContext);

  const [showProfile, setShowProfile] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [role, setRole] = useState(null);

  // 🔥 UPDATE WHENEVER CONTEXT OR LOCALSTORAGE CHANGES
  useEffect(() => {
    const loadUser = () => {
      const govUser = localStorage.getItem("governmentUser");
      const ngoUser = localStorage.getItem("ngoUser");

      // PRIORITY: Context → LocalStorage
      if (ctxUser) {
        setCurrentUser(ctxUser);
        setRole(ctxUser.employeeId ? "government" : "ngo");
        return;
      }

      if (govUser) {
        setCurrentUser(JSON.parse(govUser));
        setRole("government");
        return;
      }

      if (ngoUser) {
        setCurrentUser(JSON.parse(ngoUser));
        setRole("ngo");
        return;
      }

      setCurrentUser(null);
      setRole(null);
    };

    loadUser();

    window.addEventListener("storage", loadUser);

    return () => window.removeEventListener("storage", loadUser);
  }, [ctxUser]);

  const handleLogout = () => {
    localStorage.removeItem("governmentUser");
    localStorage.removeItem("governmentToken");

    localStorage.removeItem("ngoUser");
    localStorage.removeItem("ngoToken");

    localStorage.removeItem("role");


    window.location.href = "/";
  };

  const navigateToProfile = () => {
    setShowProfile(false);
    if (role === "government") navigate("/government/profile");
    if (role === "ngo") navigate("/ngo/profile");
  };

  const getDisplayName = () => {
    if (!currentUser) return "";
    return (
      currentUser.fullName ||
      currentUser.name ||
      currentUser.employeeId ||
      currentUser.workerId ||
      "User"
    );
  };

  return (
    <header className="header">
      <div className="header-container">
        <div className="logo" onClick={() => navigate("/")}>
          <img src="/logoo.jpg" alt="logo" className="logo-img" />
          <h1 className="logo-title">MargDarshak</h1>
        </div>

        <div className="right-section">
          {!currentUser && (
            <button
              className="header-login-btn"
              onClick={() => navigate("/select-role")}
            >
              Login
            </button>
          )}

          {currentUser && (
            <div className="profile-section">
              <div className="profile-info">
                <button className="profile-main-btn" onClick={navigateToProfile}>
                  <div className="profile-avatar">
                    {getDisplayName().charAt(0).toUpperCase()}
                  </div>

                  <span className="profile-name">{getDisplayName()}</span>
                  <span className="profile-tag">
                    {role === "government" ? "Government" : "NGO"}
                  </span>
                </button>

                <button
                  className="dropdown-toggle"
                  onClick={() => setShowProfile((s) => !s)}
                >
                  <ChevronDown
                    size={16}
                    className={`dropdown-arrow ${showProfile ? "rotated" : ""}`}
                  />
                </button>

                {showProfile && (
                  <div className="profile-dropdown">
                    <button className="logout-button" onClick={handleLogout}>
                      <LogOut size={16} /> Logout
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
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
