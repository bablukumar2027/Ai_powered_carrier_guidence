import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import './Sidebar.css';

const Sidebar = ({ isOpen, onClose }) => {
    const navigate = useNavigate();
    const location = useLocation();
    const [pendingRequestsCount, setPendingRequestsCount] = useState(0);
    const [isCollapsed, setIsCollapsed] = useState(false);
    const [userData, setUserData] = useState(null);

    useEffect(() => {
        fetchPendingRequestsCount();
        loadUserData();
        
        // Check screen size for collapsed state
        const handleResize = () => {
            if (window.innerWidth >= 1024) {
                setIsCollapsed(window.innerWidth < 1200);
            }
        };
        
        handleResize();
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    const fetchPendingRequestsCount = async () => {
        try {
            const token = localStorage.getItem('token');
            
            // Fetch both outgoing (current school) and incoming (new school) requests
            const [currentResponse, newResponse] = await Promise.all([
                fetch('https://carrier-1-9qft.onrender.com/api/student-requests/school-change/pending-current', {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                    },
                }),
                fetch('https://carrier-1-9qft.onrender.com/api/student-requests/school-change/pending-new', {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                    },
                })
            ]);

            let totalCount = 0;
            
            if (currentResponse.ok) {
                const currentData = await currentResponse.json();
                totalCount += currentData.requests?.length || 0;
            }
            
            if (newResponse.ok) {
                const newData = await newResponse.json();
                totalCount += newData.requests?.length || 0;
            }
            
            setPendingRequestsCount(totalCount);
        } catch (error) {
            console.error('Error fetching pending requests count:', error);
        }
    };

    const loadUserData = () => {
        const user = localStorage.getItem('user');
        if (user) {
            setUserData(JSON.parse(user));
        }
    };

    const menuItems = [
        { 
            id: 'dashboard', 
            label: 'Dashboard', 
            icon: '📊',
            description: 'Overview & Stats'
        },
        { 
            id: 'student-requests', 
            label: 'Student Requests', 
            icon: '📋',
            description: 'Pending Approvals'
        },
        { 
            id: 'school-change-requests', 
            label: 'School Change Requests', 
            icon: '🔄',
            description: 'Transfer Requests',
            hasNotification: true
        },
        { 
            id: 'approved-students', 
            label: 'Approved Students', 
            icon: '✅',
            description: 'Student Database'
        },
        { 
            id: 'update-attendance', 
            label: 'Update Attendance', 
            icon: '📊',
            description: 'Bulk Upload'
        },
        { 
            id: 'tc-management', 
            label: 'TC Management', 
            icon: '📜',
            description: 'Transfer Certificates'
        },
        { 
            id: 'session-management', 
            label: 'Session Management', 
            icon: '🎓',
            description: 'Academic Years'
        },
        { 
            id: 'register-counsellor', 
            label: 'Register Counsellor', 
            icon: '👨‍🏫',
            description: 'Add Staff'
        },
        { 
            id: 'counsellor-management', 
            label: 'Counsellor Management', 
            icon: '👥',
            description: 'Staff Directory'
        }
    ];

    const handleMenuClick = (item) => {
        switch(item.id) {
            case 'dashboard':
                navigate('/dashboard');
                break;
            case 'student-requests':
                navigate('/student-requests');
                break;
            case 'school-change-requests':
                navigate('/school-change-requests');
                break;
            case 'approved-students':
                navigate('/approved-students');
                break;
            case 'update-attendance':
                navigate('/update-attendance');
                break;
            case 'tc-management':
                navigate('/tc-management');
                break;
            case 'session-management':
                navigate('/session-management');
                break;
            case 'register-counsellor':
                navigate('/register-counsellor');
                break;
            case 'counsellor-management':
                navigate('/counsellor-management');
                break;
            default:
                navigate('/home');
        }
        if (window.innerWidth < 1024) {
            onClose();
        }
    };

    const toggleCollapse = () => {
        setIsCollapsed(!isCollapsed);
    };

    const getInitialLetter = (email) => {
        return email ? email.charAt(0).toUpperCase() : "U";
    };

    const isActiveRoute = (item) => {
        const currentPath = location.pathname;
        switch(item.id) {
            case 'dashboard':
                return currentPath === '/dashboard';
            case 'student-requests':
                return currentPath === '/student-requests';
            case 'school-change-requests':
                return currentPath === '/school-change-requests';
            case 'approved-students':
                return currentPath === '/approved-students';
            case 'update-attendance':
                return currentPath === '/update-attendance';
            case 'tc-management':
                return currentPath === '/tc-management';
            case 'session-management':
                return currentPath === '/session-management';
            case 'register-counsellor':
                return currentPath === '/register-counsellor';
            case 'counsellor-management':
                return currentPath === '/counsellor-management';
            default:
                return currentPath === '/home';
        }
    };

    return (
        <>
            {isOpen && <div className="sidebar-overlay" onClick={onClose}></div>}

            <div className={`sidebar ${isOpen ? 'open' : ''} ${isCollapsed ? 'collapsed' : ''}`}>
                <div className="sidebar-header">
                    <button className="sidebar-collapse-toggle" onClick={toggleCollapse}>
                        {isCollapsed ? '→' : '←'}
                    </button>
                    <h3>{isCollapsed ? '' : 'Navigation'}</h3>
                    <button className="sidebar-close" onClick={onClose}>✕</button>
                </div>

                <nav className="sidebar-nav">
                    <ul className="sidebar-menu">
                        {menuItems.map(item => (
                            <li key={item.id} className={`sidebar-item ${isActiveRoute(item) ? 'active' : ''}`}>
                                <button 
                                    className="sidebar-button"
                                    onClick={() => handleMenuClick(item)}
                                    title={isCollapsed ? item.label : ''}
                                >
                                    <span className="sidebar-icon">{item.icon}</span>
                                    <span className="sidebar-label">{item.label}</span>
                                    {item.hasNotification && pendingRequestsCount > 0 && (
                                        <span className="notification-badge">{pendingRequestsCount}</span>
                                    )}
                                </button>
                            </li>
                        ))}
                    </ul>
                </nav>

                {!isCollapsed && userData && (
                    <div className="sidebar-footer">
                        <div className="sidebar-user-info">
                            <div className="sidebar-user-avatar">
                                {getInitialLetter(userData.email)}
                            </div>
                            <div className="sidebar-user-details">
                                <div className="sidebar-user-name">
                                    {userData.institutionName || userData.name || 'User'}
                                </div>
                                <div className="sidebar-user-role">
                                    {userData.institutionType === 'school' ? 'School Admin' : 'College Admin'}
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </>
    );
};

export default Sidebar;