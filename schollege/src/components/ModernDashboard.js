import React from 'react';
import './ModernDashboard.css';

const ModernDashboard = ({ user, pendingRequestsCount = 0 }) => {
  const statsCards = [
    {
      title: 'Total Counsellors',
      value: user?.counsellors?.length || 0,
      icon: '🎓',
      change: '+2 this month',
      changeType: 'positive',
      color: 'primary'
    },
    {
      title: 'Pending Requests',
      value: pendingRequestsCount,
      icon: '✅',
      change: 'Active now',
      changeType: 'neutral',
      color: 'success'
    },
    {
      title: user?.institutionType === 'school' ? 'Active Classes' : 'Degree Programs',
      value: user?.institutionType === 'school' 
        ? (user.classes && typeof user.classes === 'object' 
          ? Object.entries(user.classes).filter(([key, value]) => value).length 
          : 0)
        : (user?.degrees?.length || 0),
      icon: '📚',
      change: 'Updated',
      changeType: 'positive',
      color: 'warning'
    },
    {
      title: 'Institution ID',
      value: user?.institutionId || 'N/A',
      icon: '🆔',
      change: 'System ID',
      changeType: 'neutral',
      color: 'info'
    }
  ];

  const infoCards = [
    {
      title: '👨‍🎓 Principal Information',
      items: [
        { label: 'Name', value: user?.principalName || 'Administrator' },
        { label: 'Contact', value: user?.principalContact || 'Not available' },
        { label: 'Email', value: user?.email || 'Not available' }
      ]
    },
    {
      title: '📍 Institution Address',
      items: [
        { label: 'Street', value: user?.address?.street || 'Street Address' },
        { label: 'City', value: `${user?.address?.city || 'City'}, ${user?.address?.state || 'State'} ${user?.address?.pincode || 'Pincode'}` },
        { label: 'Website', value: user?.website, isLink: true }
      ]
    }
  ];

  const getChangeColor = (type) => {
    switch (type) {
      case 'positive': return '#10b981';
      case 'negative': return '#ef4444';
      default: return '#6b7280';
    }
  };

  return (
    <div className="modern-dashboard">
      {/* Welcome Header */}
      <div className="dashboard-welcome">
        <div className="welcome-content">
          <h1 className="welcome-title">
            🏫 Welcome to {user?.institutionName || user?.name || 'Your Institution'}
          </h1>
          <p className="welcome-subtitle">
            {user?.institutionType === 'school' || user?.userType === 'school' 
              ? '🎒 School Management Portal' 
              : '🎓 College Management Portal'}
          </p>
        </div>
        <div className="welcome-actions">
          <button className="btn btn-primary">
            <span>📊</span>
            View Reports
          </button>
          <button className="btn btn-secondary">
            <span>⚙️</span>
            Settings
          </button>
        </div>
      </div>

      {/* Stats Cards Grid */}
      <div className="stats-grid">
        {statsCards.map((card, index) => (
          <div key={index} className={`stat-card stat-card-${card.color}`}>
            <div className="stat-icon">
              {card.icon}
            </div>
            <div className="stat-content">
              <div className="stat-value">{card.value}</div>
              <div className="stat-label">{card.title}</div>
              <div 
                className="stat-change"
                style={{ color: getChangeColor(card.changeType) }}
              >
                {card.change}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Info Cards Grid */}
      <div className="info-cards-grid">
        {infoCards.map((card, index) => (
          <div key={index} className="info-card">
            <div className="info-card-header">
              <h3 className="info-card-title">{card.title}</h3>
            </div>
            <div className="info-card-body">
              {card.items.map((item, itemIndex) => (
                <div key={itemIndex} className="info-item">
                  <span className="info-label">{item.label}:</span>
                  <span className="info-value">
                    {item.isLink ? (
                      <a href={item.value} target="_blank" rel="noopener noreferrer">
                        🌐 {item.value}
                      </a>
                    ) : (
                      item.value
                    )}
                  </span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ModernDashboard;