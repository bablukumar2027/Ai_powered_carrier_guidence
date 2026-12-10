import React, { useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from "./AuthContext";
import './dashboard.css';

// Import all your components
import Add from './ScholarshipManagement/AddScholarshipandbank';
import BankAdminForm from './ScholarshipManagement/BankLoanform';
import BankSchemes from './ScholarshipManagement/govbank';
import Scholarship from './ScholarshipManagement/GovScholarship';
import ScholarshipForm from './ScholarshipManagement/ScholarshipForm';
import EbookManagement from './EbookManagement';
import StressManagement from './StressManagement';
// import QuizManagement from './QuizManagement';
import ExamUpdate from './Examupdate';
import WomenComplaintsManagement from './WomenComplaintsManagement';
import ResumeManagement from './ResumeManagement';
import GirlsSupport from '../GirlsSupport';

const GovernmentDashboard = () => {
  const navigate = useNavigate();
  const { token, logout } = useContext(AuthContext);
  const [activeComponent, setActiveComponent] = useState(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  const authToken = token || localStorage.getItem("governmentToken");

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
    if (!authToken) navigate("/government/login");
  }, [authToken, navigate]);

  // Close sidebar when component changes on mobile
  useEffect(() => {
    if (isMobile && activeComponent) {
      setIsSidebarOpen(false);
    }
  }, [activeComponent, isMobile]);

  if (!authToken) return null;

  // DASHBOARD CARDS - All components data
  const dashboardCards = [
    {
      id: 'ebook',
      title: 'Ebook Management',
      description: 'Upload and manage educational ebooks and materials',
      icon: '📚',
      color: '#6366f1',
      component: 'ebooks'
    },
    {
      id: 'scholarship',
      title: 'Scholarship Management',
      description: 'Post and manage scholarship opportunities',
      icon: '💰',
      color: '#10b981',
      component: 'scholarship'
    },
    // {
    //   id: 'stress',
    //   title: 'Stress Management',
    //   description: 'Add stress relief resources and mental health content',
    //   icon: '😌',
    //   color: '#f59e0b',
    //   component: 'stress'
    // },
   
    {
      id: 'girls-support',
      title: 'Girls Support Workshops',
      description: 'View workshops specifically for girls',
      icon: '👩',
      color: '#ff6b9d',
      component: 'girls-support'
    },
    {
      id: 'exam',
      title: 'Exam Update',
      description: 'Exam update and view All Running Exam',
      icon: '📝',
      color: '#8b5cf6',
      component: 'exam'
    },
   
  ];

  // Handle card click
  const handleCardClick = (component) => {
    setActiveComponent(component);
  };

  // Render active component based on selection
  const renderActiveComponent = () => {
    switch (activeComponent) {
      case 'scholarship':
        return <ScholarshipManagement />;
      case 'ebooks':
        return <EbookManagement />;
      case 'stress':
        return <StressManagement />;
      case 'women-complaints':
        return <WomenComplaintsManagement />;
      case 'girls-support':
        return <GirlsSupport />;
      case 'quiz':
        return <QuizManagement />;
      case 'analytics':
        return <AnalyticsDashboard />;
      case 'users':
        return <UserManagement />;
      case 'exam':
        return <ExamUpdate />;
      case 'resume':
        return <ResumeManagement />;
      default:
        return <DefaultHero />;
    }
  };

  // Toggle sidebar
  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  return (
    <div className="government-dashboard-layout">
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
            <h2>Government Dashboard</h2>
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
          <h2>Government Dashboard</h2>
          <p>Management Portal</p>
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
          <button onClick={logout} className="logout-btn">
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
const DefaultHero = () => {
  return (
    <div className="dashboard-hero">
      <div className="hero-header">
        <h1>Welcome to Government Dashboard</h1>
        <p>Manage educational resources and student engagement</p>
      </div>

      {/* TOP STATS */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-value">45</div>
          <div>Total Ebooks</div>
        </div>

        <div className="stat-card">
          <div className="stat-value">12</div>
          <div>Scholarships</div>
        </div>

        <div className="stat-card">
          <div className="stat-value">1.2K</div>
          <div>Quiz Participants</div>
        </div>

        <div className="stat-card">
          <div className="stat-value">67</div>
          <div>Resources</div>
        </div>
      </div>

      <div className="hero-instruction">
        <h3>Select a management option from the sidebar to get started</h3>
      </div>
    </div>
  );
};

// Scholarship Management Component with Sub-routes
const ScholarshipManagement = () => {
  const [scholarshipView, setScholarshipView] = useState('main');

  const renderScholarshipContent = () => {
    switch (scholarshipView) {
      case 'add':
        return <ScholarshipForm />;
      case 'bank-form':
        return <BankAdminForm onSuccess={() => setScholarshipView('main')} />;
      case 'view-scholarships':
        return <Scholarship />;
      case 'view-bank-schemes':
        return <BankSchemes />;
      default:
        return (
          <div className="scholarship-main-view">
            <Add onViewChange={setScholarshipView} />
          </div>
        );
    }
  };

  return (
    <div className="component-container">
      <div className="component-content">
        {scholarshipView !== 'main' && (
          <div className="component-header">
            <button 
              className="back-button"
              onClick={() => setScholarshipView('main')}
            >
              ← Back to Scholarship Management
            </button>
          </div>
        )}
        {renderScholarshipContent()}
      </div>
    </div>
  );
};

// Placeholder components for other sections
const QuizManagement = () => (
  <div className="component-container">
    <div className="component-content">
      <h2>Quiz Management</h2>
      <p>Manage quizzes and competitions here.</p>
    </div>
  </div>
);

const AnalyticsDashboard = () => (
  <div className="component-container">
    <div className="component-content">
      <h2>Analytics Dashboard</h2>
      <p>View platform analytics and statistics here.</p>
    </div>
  </div>
);

const UserManagement = () => (
  <div className="component-container">
    <div className="component-content">
      <h2>User Management</h2>
      <p>Manage student accounts and profiles here.</p>
    </div>
  </div>
);

export default GovernmentDashboard;