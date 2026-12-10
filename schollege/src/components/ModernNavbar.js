import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import './ModernNavbar.css';

const ModernNavbar = ({ user, onLogout, onProfileClick, pendingRequestsCount = 0 }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  const navLinks = [
    { name: 'Dashboard', path: '/home', icon: '🏠' },
    { name: 'Students', path: '/student-requests', icon: '👥' },
    { name: 'Attendance', path: '/update-attendance', icon: '📊' },
    { name: 'Counsellors', path: '/counsellor-management', icon: '👨‍🏫' },
    { name: 'Transfer Requests', path: '/school-change-requests', icon: '🔄' },
    { name: 'TC Management', path: '/tc-management', icon: '📄' },
    { name: 'Sessions', path: '/session-management', icon: '📅' },
  ];

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsProfileDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleNavClick = (path) => {
    navigate(path);
    setIsMobileMenuOpen(false);
  };

  const getInitialLetter = (email) => {
    return email ? email.charAt(0).toUpperCase() : "U";
  };

  return (
    <>
      <nav className="modern-navbar">
        <div className="navbar-container">
          {/* Logo Section */}
          <div className="navbar-brand">
            <button 
              className="mobile-menu-toggle"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              aria-label="Toggle menu"
            >
              <span className={`hamburger-line ${isMobileMenuOpen ? 'open' : ''}`}></span>
              <span className={`hamburger-line ${isMobileMenuOpen ? 'open' : ''}`}></span>
              <span className={`hamburger-line ${isMobileMenuOpen ? 'open' : ''}`}></span>
            </button>
            <div className="brand-logo">
              <span className="brand-icon">🏫</span>
              <span className="brand-text">Margdarshak</span>
            </div>
          </div>

          {/* Desktop Navigation Links */}
          <div className="navbar-nav">
            {navLinks.map((link) => (
              <button
                key={link.path}
                className="nav-link"
                onClick={() => handleNavClick(link.path)}
              >
                <span className="nav-icon">{link.icon}</span>
                <span className="nav-text">{link.name}</span>
              </button>
            ))}
          </div>

          {/* Right Section */}
          <div className="navbar-actions">
            {/* Notifications */}
            <button 
              className="notification-btn"
              onClick={() => handleNavClick('/school-change-requests')}
              aria-label="Notifications"
            >
              <span className="notification-icon">🔔</span>
              {pendingRequestsCount > 0 && (
                <span className="notification-badge">{pendingRequestsCount}</span>
              )}
            </button>

            {/* Profile Dropdown */}
            <div className="profile-dropdown" ref={dropdownRef}>
              <button 
                className="profile-btn"
                onClick={() => setIsProfileDropdownOpen(!isProfileDropdownOpen)}
                aria-label="Profile menu"
              >
                <span className="profile-avatar">{getInitialLetter(user?.email)}</span>
              </button>

              {isProfileDropdownOpen && (
                <div className="dropdown-menu">
                  <div className="dropdown-header">
                    <div className="profile-info">
                      <div className="profile-name">{user?.institutionName || user?.name || 'User'}</div>
                      <div className="profile-email">{user?.email}</div>
                    </div>
                  </div>
                  
                  <div className="dropdown-divider"></div>
                  
                  <button 
                    className="dropdown-item"
                    onClick={() => {
                      onProfileClick();
                      setIsProfileDropdownOpen(false);
                    }}
                  >
                    <span className="item-icon">👤</span>
                    Edit Profile
                  </button>
                  
                  <button className="dropdown-item">
                    <span className="item-icon">⚙️</span>
                    Settings
                  </button>
                  
                  <button className="dropdown-item">
                    <span className="item-icon">❓</span>
                    Help & Support
                  </button>
                  
                  <div className="dropdown-divider"></div>
                  
                  <button 
                    className="dropdown-item logout-item"
                    onClick={onLogout}
                  >
                    <span className="item-icon">🚪</span>
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        <div className={`mobile-menu ${isMobileMenuOpen ? 'open' : ''}`}>
          <div className="mobile-menu-content">
            {navLinks.map((link) => (
              <button
                key={link.path}
                className="mobile-nav-link"
                onClick={() => handleNavClick(link.path)}
              >
                <span className="mobile-nav-icon">{link.icon}</span>
                <span className="mobile-nav-text">{link.name}</span>
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div 
          className="mobile-menu-overlay"
          onClick={() => setIsMobileMenuOpen(false)}
        ></div>
      )}
    </>
  );
};

export default ModernNavbar;