import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import './viewRegistration.css';

const NGODashboard = () => {
  const [events, setEvents] = useState([]);
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [hoveredCard, setHoveredCard] = useState(null);
  const [eventFilter, setEventFilter] = useState('all');
  const [registrationFilter, setRegistrationFilter] = useState('all');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [eventsResponse, registrationsResponse] = await Promise.all([
        fetch('https://carrier-1-9qft.onrender.com/api/events'),
        fetch('https://carrier-1-9qft.onrender.com/api/registrations')
      ]);

      const eventsData = await eventsResponse.json();
      const registrationsData = await registrationsResponse.json();

      if (eventsData.success) setEvents(eventsData.events);
      if (registrationsData.success) setRegistrations(registrationsData.registrations);
    } catch (err) {
      console.error('Error fetching data:', err);
    } finally {
      setLoading(false);
    }
  };

  const deleteEvent = async (eventId) => {
    if (!window.confirm('Are you sure you want to delete this event?')) return;

    try {
      const response = await fetch(`https://carrier-1-9qft.onrender.com/api/events/${eventId}`, {
        method: 'DELETE'
      });

      const data = await response.json();

      if (data.success) {
        setEvents(events.filter(event => event._id !== eventId));
        alert('Event deleted successfully');
      } else {
        alert('Error deleting event');
      }
    } catch (err) {
      alert('Error deleting event');
    }
  };

  // Filter events based on selected filter
  const filteredEvents = events.filter(event => {
    if (eventFilter === 'all') return true;
    return event.type.toLowerCase() === eventFilter.toLowerCase();
  });

  // Filter registrations based on selected filter
  const filteredRegistrations = registrations.filter(reg => {
    if (registrationFilter === 'all') return true;
    return reg.eventId?.type?.toLowerCase() === registrationFilter.toLowerCase();
  });

  // Get unique event types for filter options
  const eventTypes = ['all', 'workshop', 'seminar', 'skill session'];
  const registrationEventTypes = ['all', ...new Set(registrations.map(reg => reg.eventId?.type?.toLowerCase()).filter(Boolean))];

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading dashboard...</p>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      {/* Header Section */}
      <div className="dashboard-header">
        <h1 className="dashboard-title">NGO Dashboard</h1>
        <p className="dashboard-subtitle">Manage your events and view registrations</p>
      </div>

      {/* Stats Cards */}
      <div className="stats-grid">
        <div 
          className="stat-card"
          onMouseEnter={() => setHoveredCard('events')}
          onMouseLeave={() => setHoveredCard(null)}
        >
          <div className={`stat-icon ${hoveredCard === 'events' ? 'hovered' : ''}`}>
            <i className="fas fa-calendar-alt"></i>
          </div>
          <h3>Total Events</h3>
          <p className="stat-number">{events.length}</p>
        </div>

        <div 
          className="stat-card"
          onMouseEnter={() => setHoveredCard('registrations')}
          onMouseLeave={() => setHoveredCard(null)}
        >
          <div className={`stat-icon ${hoveredCard === 'registrations' ? 'hovered' : ''}`}>
            <i className="fas fa-users"></i>
          </div>
          <h3>Total Registrations</h3>
          <p className="stat-number">{registrations.length}</p>
        </div>

        <div 
          className="stat-card"
          onMouseEnter={() => setHoveredCard('actions')}
          onMouseLeave={() => setHoveredCard(null)}
        >
          <div className={`stat-icon ${hoveredCard === 'actions' ? 'hovered' : ''}`}>
            <i className="fas fa-plus"></i>
          </div>
          <h3>Quick Actions</h3>
          <Link to="/ngo/workshops" className="btn btn-primary">
            Add New Event
          </Link>
        </div>
      </div>

      {/* Events Section */}
      <div className="section-card">
        <div className="section-header">
          <div className="section-title-with-filter">
            <h2>Your Events</h2>
            <div className="filter-container">
              <label htmlFor="event-filter">Filter by type:</label>
              <select 
                id="event-filter"
                value={eventFilter} 
                onChange={(e) => setEventFilter(e.target.value)}
                className="filter-select"
              >
                {eventTypes.map(type => (
                  <option key={type} value={type}>
                    {type === 'all' ? 'All Events' : type.charAt(0).toUpperCase() + type.slice(1)}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <Link to="/ngo/workshops" className="btn btn-primary">
            <i className="fas fa-plus"></i>
            Add New Event
          </Link>
        </div>

        {filteredEvents.length === 0 ? (
          <div className="empty-state">
            <i className="fas fa-calendar-plus empty-icon"></i>
            <p>
              {eventFilter === 'all' 
                ? 'No events created yet.' 
                : `No ${eventFilter} events found.`
              }
            </p>
            <Link to="/ngo/workshops" className="btn btn-primary">
              Create Your First Event
            </Link>
          </div>
        ) : (
          <>
            <div className="filter-info">
              Showing {filteredEvents.length} of {events.length} events
              {eventFilter !== 'all' && ` (filtered by ${eventFilter})`}
            </div>
            <div className="events-grid">
              {filteredEvents.map(event => (
                <div 
                  key={event._id} 
                  className="event-card"
                  onMouseEnter={() => setHoveredCard(`event-${event._id}`)}
                  onMouseLeave={() => setHoveredCard(null)}
                >
                  <div className="event-header">
                    <h3>{event.title}</h3>
                    <span className={`event-type ${event.type.toLowerCase()}`}>
                      {event.type}
                    </span>
                  </div>
                  
                  <div className="event-details">
                    <div className="detail-item">
                      <i className="fas fa-calendar"></i>
                      <span>{event.date}</span>
                    </div>
                    <div className="detail-item">
                      <i className="fas fa-clock"></i>
                      <span>{event.time}</span>
                    </div>
                    <div className="detail-item">
                      <i className="fas fa-map-marker-alt"></i>
                      <span>{event.mode}</span>
                    </div>
                  </div>

                  <div className="event-actions">
                    <button 
                      className="btn btn-danger"
                      onClick={() => deleteEvent(event._id)}
                    >
                      <i className="fas fa-trash"></i>
                      Delete
                    </button>
                  </div>

                  <div className={`card-hover-effect ${hoveredCard === `event-${event._id}` ? 'active' : ''}`}></div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Recent Registrations Section */}
      <div className="section-card">
        <div className="section-header">
          <div className="section-title-with-filter">
            <h2>Recent Registrations</h2>
            <div className="filter-container">
              <label htmlFor="registration-filter">Filter by event type:</label>
              <select 
                id="registration-filter"
                value={registrationFilter} 
                onChange={(e) => setRegistrationFilter(e.target.value)}
                className="filter-select"
              >
                {registrationEventTypes.map(type => (
                  <option key={type} value={type}>
                    {type === 'all' ? 'All Types' : type.charAt(0).toUpperCase() + type.slice(1)}
                  </option>
                ))}
              </select>
            </div>
          </div>
          {registrations.length > 4 && (
            <Link to="/ngo/registrations" className="btn btn-outline">
              View All
            </Link>
          )}
        </div>

        {filteredRegistrations.length === 0 ? (
          <div className="empty-state">
            <i className="fas fa-user-plus empty-icon"></i>
            <p>
              {registrationFilter === 'all' 
                ? 'No registrations yet.' 
                : `No registrations for ${registrationFilter} events.`
              }
            </p>
          </div>
        ) : (
          <>
            <div className="filter-info">
              Showing {filteredRegistrations.slice(0, 4).length} of {filteredRegistrations.length} registrations
              {registrationFilter !== 'all' && ` (filtered by ${registrationFilter})`}
            </div>
            <div className="registrations-grid">
              {filteredRegistrations.slice(0, 4).map(reg => (
                <div 
                  key={reg._id} 
                  className="registration-card"
                  onMouseEnter={() => setHoveredCard(`reg-${reg._id}`)}
                  onMouseLeave={() => setHoveredCard(null)}
                >
                  <div className="registration-avatar">
                    {reg.studentName.charAt(0).toUpperCase()}
                  </div>

                  <div className="registration-info">
                    <h4>{reg.studentName}</h4>
                    <p className="registration-email">{reg.studentEmail}</p>

                    {/* Event Title */}
                    <p className="registration-event">
                      {reg.eventId?.title}
                    </p>

                    {/* Event Type Badge */}
                    <span className={`event-type-badge ${reg.eventId?.type?.toLowerCase()}`}>
                      {reg.eventId?.type}
                    </span>

                    <p className="registration-date">
                      {new Date(reg.createdAt).toLocaleDateString()}
                    </p>
                  </div>

                  <div className={`card-hover-effect ${hoveredCard === `reg-${reg._id}` ? 'active' : ''}`}></div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default NGODashboard; 