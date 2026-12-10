import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import "./NGODashboard.css";

// Import your components (you'll need to create these or adjust paths)
import StudentAnnouncements from './NGOAnnouncementsCreate';
import AnnouncementsManage from './NGOAnnouncementsview';
import Workshops from './AddEvent';
import StudentHelpdesk from './requestdashboard';
import ViewRegistration from './viewRegistration';
import VolunteerRequests from './VolunteerRequest';
import WorkshopList from '../WorkshopList';

const NGODashboard = () => {
  const navigate = useNavigate();
  const [activeComponent, setActiveComponent] = useState(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  // Get token from localStorage
  const authToken = localStorage.getItem("ngoToken");

  // Check if mobile on component mount and resize
  useEffect(() => {
    const checkIfMobile = () => {
      setIsMobile(window.innerWidth <= 768);
    };

    checkIfMobile();
    window.addEventListener('resize', checkIfMobile);

    return () => {
      window.removeEventListener('resize', checkIfMobile);
    };
  }, []);

  // Redirect if no token
  useEffect(() => {
    if (!authToken) navigate("/ngo/login");
  }, [authToken, navigate]);

  // Close sidebar when component changes on mobile
  useEffect(() => {
    if (isMobile && activeComponent) {
      setIsSidebarOpen(false);
    }
  }, [activeComponent, isMobile]);

  // Logout function
  const handleLogout = () => {
    localStorage.removeItem("ngoToken");
    navigate("/ngo/login");
  };

  if (!authToken) return null;

  // DASHBOARD CARDS - All components data
  const dashboardCards = [
    {
      id: 'announcements',
      title: 'Student Announcements',
      description: 'Share official updates & notifications',
      icon: '📣',
      color: '#0ea5e9',
      component: 'announcements'
    },
    {
      id: 'announcements-manage',
      title: 'Manage Announcements',
      description: 'Edit and manage existing announcements',
      icon: '⚙️',
      color: '#0ea5e9',
      component: 'announcements-manage'
    },
{
      id: 'workshops',
      title: 'Create Workshops',
      description: 'Create training events & workshops',
      icon: '🛠️',
      color: '#ef4444',
      component: 'workshops'
    },
    {
      id: 'view-workshops',
      title: 'View Workshops',
      description: 'View and filter all workshops',
      icon: '👁️',
      color: '#8b5cf6',
      component: 'view-workshops'
    },
    {
      id: 'helpdesk',
      title: 'Student Helpdesk',
      description: 'Manage scholarship, counselling & support requests',
      icon: '📨',
      color: '#3b82f6',
      component: 'helpdesk'
    },
    {
      id: 'view-registration',
      title: 'View Workshop Registrations',
      description: 'See all student registrations for workshops & events',
      icon: '📋',
      color: '#06b6d4',
      component: 'view-registration'
    },
    {
      id: 'volunteer-requests',
      title: 'Volunteer Requests',
      description: 'Manage all student volunteer requests',
      icon: '🤝',
      color: '#10b981',
      component: 'volunteer-requests'
    }
  ];

  // Stats data
  const stats = [
    { label: "Active Projects", value: "12", change: "+2" },
    { label: "Volunteers", value: "350", change: "+20" },
    { label: "Events Completed", value: "48", change: "+6" },
    { label: "Funds Raised", value: "₹8.4L", change: "+₹70K" },
  ];

  // Handle card click
  const handleCardClick = (component) => {
    setActiveComponent(component);
  };

  // Render active component based on selection
  const renderActiveComponent = () => {
    switch (activeComponent) {
      case 'announcements':
        return <StudentAnnouncements />;
      case 'announcements-manage':
        return <AnnouncementsManage />;
case 'workshops':
        return <Workshops />;
      case 'view-workshops':
        return <WorkshopList />;
      case 'helpdesk':
        return <StudentHelpdesk />;
      case 'view-registration':
        return <ViewRegistration />;
      case 'volunteer-requests':
        return <VolunteerRequests />;
      default:
        return <DefaultHero stats={stats} />;
    }
  };

  // Toggle sidebar
  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  return (
    <div className="ngo-dashboard-layout">
      {/* MOBILE HEADER */}
      {isMobile && (
        <div className="mobile-header">
          <button 
            className="mobile-menu-btn"
            onClick={toggleSidebar}
            aria-label="Toggle menu"
          >
            <span></span>
            <span></span>
            <span></span>
          </button>
          <div className="mobile-header-title">
            <h2>NGO Dashboard</h2>
          </div>
        </div>
      )}

      {/* SIDEBAR OVERLAY */}
      {isMobile && isSidebarOpen && (
        <div 
          className="sidebar-overlay"
          onClick={() => setIsSidebarOpen(false)}
        ></div>
      )}

      {/* SIDEBAR */}
      <div className={`dashboard-sidebar ${isSidebarOpen ? 'sidebar-open' : ''}`}>
        <div className="sidebar-header">
          <h2>NGO Dashboard</h2>
          <p>Student Support Portal</p>
        </div>

        <div className="sidebar-cards">
          {dashboardCards.map((card) => (
            <div
              key={card.id}
              className={`sidebar-card ${activeComponent === card.component ? 'active' : ''}`}
              onClick={() => handleCardClick(card.component)}
              style={{ '--card-color': card.color }}
            >
              <div className="sidebar-card-icon">{card.icon}</div>
              <div className="sidebar-card-content">
                <h4>{card.title}</h4>
                <p>{card.description}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="sidebar-footer">
          <button onClick={handleLogout} className="logout-btn">
            Logout
          </button>
        </div>
      </div>

      {/* MAIN CONTENT AREA */}
      <div className="dashboard-main">
        {renderActiveComponent()}
      </div>
    </div>
  );
};

// Default Hero Component
const DefaultHero = ({ stats }) => {
  return (
    <div className="dashboard-hero">
      <div className="hero-header">
        <h1>Welcome to NGO Dashboard</h1>
        <p>Tools to support students: guidance, counselling, scholarships & more</p>
      </div>

      {/* HERO IMAGE */}
      <div className="ngo-hero">
        <img
          src={"/mnt/data/Screenshot 2025-11-22 121205.png"}
          alt="NGO Dashboard Hero"
          className="hero-image"
          onError={(e) => {
            e.target.style.display = "none";
          }}
        />
      </div>

      {/* TOP STATS */}
      <div className="stats-grid">
        {stats.map((stat, index) => (
          <div key={index} className="stat-card">
            <div className="stat-value">{stat.value}</div>
            <div className="stat-label">{stat.label}</div>
            <div className="stat-change">{stat.change}</div>
          </div>
        ))}
      </div>

      <div className="hero-instruction">
        <h3>Select a management option from the sidebar to get started</h3>
      </div>
    </div>
  );
};

export default NGODashboard;