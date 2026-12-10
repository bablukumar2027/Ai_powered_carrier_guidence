import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from './AuthContext';
import './StudentEvents.css';

const StudentEvents = () => {
  const { user, token } = useAuth();
  const currentStudentId = user?.id || user?._id || user?.userId;
  const currentStudentEmail = user?.email || '';
  
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [viewMode, setViewMode] = useState('all'); // 'all' or 'accepted'

  const [formData, setFormData] = useState({
    studentName: user?.name || '',
    studentEmail: user?.email || ''
  });

  const [registeredEvents, setRegisteredEvents] = useState([]);
  const [acceptedRegistrations, setAcceptedRegistrations] = useState([]);

  const navigate = useNavigate();

  // ============================
  // LOAD EVENTS + REGISTRATIONS
  // ============================
  useEffect(() => {
    fetchEvents();
    if (currentStudentId) {
      loadRegistrations();
    }
  }, [currentStudentId]);

  // ============================
  // LOAD REGISTRATIONS
  // ============================
  const loadRegistrations = async () => {
    if (!currentStudentId) return;

    try {
      const backendData = await fetchBackendRegistrations();
      
      // Load from localStorage as fallback
      const savedLocal = JSON.parse(localStorage.getItem('studentRegisteredEvents') || '{}');
      const email = currentStudentEmail.toLowerCase();
      
      let localRegs = [];
      if (email && savedLocal[email]) {
        localRegs = savedLocal[email];
      }

      // Combine both sources
      const allRegisteredEvents = [...backendData.registrations, ...localRegs];
      setRegisteredEvents(allRegisteredEvents);
      setAcceptedRegistrations(backendData.acceptedRegistrations || []);

    } catch (err) {
      console.error("Error loading registrations:", err);
    }
  };

  // ============================
  // FETCH EVENTS
  // ============================
  const fetchEvents = async () => {
    try {
      setLoading(true);
      const response = await fetch('https://carrier-1-9qft.onrender.com/api/events');
      const data = await response.json();

      if (data.success) {
        // console.log("Fetched events:", data.events); // Debug log
        setEvents(data.events);
      } else {
        setError("Failed to fetch events");
        // Fallback to sample data if API fails
        setEvents(getSampleEvents());
      }

    } catch (err) {
      console.error("Error fetching events:", err);
      setError("Error connecting to server");
      // Fallback to sample data if API fails
      setEvents(getSampleEvents());
    } finally {
      setLoading(false);
    }
  };

  // ============================
  // FETCH BACKEND REGISTRATIONS
  // ============================
  const fetchBackendRegistrations = async () => {
    if (!currentStudentId) {
      return { registrations: [], acceptedRegistrations: [] };
    }

    try {
      const headers = {
        'Content-Type': 'application/json',
      };
      
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const res = await fetch(
        `https://carrier-1-9qft.onrender.com/api/registrations/student/${currentStudentId}`,
        { headers }
      );
      
      if (res.ok) {
        const data = await res.json();
        return {
          registrations: data.registrations?.map(reg => reg.eventId) || [],
          acceptedRegistrations: data.acceptedRegistrations || []
        };
      }
      return { registrations: [], acceptedRegistrations: [] };

    } catch (err) {
      console.error("Error fetching registrations:", err);
      return { registrations: [], acceptedRegistrations: [] };
    }
  };

  // ============================
  // CHECK REGISTRATION STATUS
  // ============================
  const isRegistered = (eventId) => {
    return registeredEvents.includes(eventId);
  };

  const isAccepted = (eventId) => {
    return acceptedRegistrations.some(reg => reg.eventId === eventId && reg.status === 'accepted');
  };

  const getAcceptedRegistration = (eventId) => {
    return acceptedRegistrations.find(reg => reg.eventId === eventId && reg.status === 'accepted');
  };

  // ============================
  // GET EVENT MODE DISPLAY - FIXED
  // ============================
  const getEventModeDisplay = (event) => {
    
    if (event.mode === 'Online') {
      return '🌐 Online Event';
    } else if (event.mode === 'offline') {
      return event.venue ? `📍 ${event.venue}` : '📍 Venue to be announced';
    } else {
      // Fallback for events without mode field
      return event.venue ? `📍 ${event.venue}` : '📍 Venue to be announced';
    }
  };

  // ============================
  // GET VENUE/MODE DISPLAY FOR CARD
  // ============================
  const getVenueDisplay = (event) => {
    if (event.mode === 'Online') {
      return '🌐 Online';
    } else {
      return event.venue ? `📍 ${event.venue}` : '📍 Venue TBA';
    }
  };

  // ============================
  // FILTER EVENTS BASED ON VIEW MODE
  // ============================
  const getFilteredEvents = () => {
    if (viewMode === 'accepted') {
      return events.filter(event => isAccepted(event._id));
    }
    return events; // Show all events
  };

  // ============================
  // REGISTRATION MODAL
  // ============================
  const openRegistrationModal = (event) => {
    if (!currentStudentId) {
      setError("Please log in to register for events");
      setTimeout(() => setError(""), 2500);
      return;
    }

    if (isRegistered(event._id)) {
      setError("You have already registered for this event");
      setTimeout(() => setError(""), 2500);
      return;
    }

    setSelectedEvent(event);
    setFormData({ 
      studentName: user?.name || '', 
      studentEmail: user?.email || '' 
    });
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedEvent(null);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // ============================
  // REGISTER FOR EVENT
  // ============================
  const registerEvent = async (e) => {
    e.preventDefault();

    if (!currentStudentId) {
      setError("Please log in to register for events");
      setTimeout(() => setError(""), 3000);
      return;
    }

    if (!formData.studentName || !formData.studentEmail) {
      setError("Name and Email required");
      setTimeout(() => setError(''), 3000);
      return;
    }

    const email = formData.studentEmail.trim().toLowerCase();

    try {
      const headers = {
        'Content-Type': 'application/json',
      };
      
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const response = await fetch(
        "https://carrier-1-9qft.onrender.com/api/registrations/register",
        {
          method: "POST",
          headers: headers,
          body: JSON.stringify({
            studentId: currentStudentId,
            studentName: formData.studentName,
            studentEmail: email,
            eventId: selectedEvent._id,
            status: 'pending'
          }),
        }
      );

      const data = await response.json();

      if (!data.success) {
        setError(data.error || "Registration failed");
        setTimeout(() => setError(""), 2500);
        return;
      }

      // Update registered events state
      setRegisteredEvents(prev => [...prev, selectedEvent._id]);

      // Update localStorage
      const savedLocal = JSON.parse(localStorage.getItem('studentRegisteredEvents') || '{}');
      const updatedLocal = { ...savedLocal };
      if (!updatedLocal[email]) updatedLocal[email] = [];
      if (!updatedLocal[email].includes(selectedEvent._id)) {
        updatedLocal[email].push(selectedEvent._id);
      }
      localStorage.setItem('studentRegisteredEvents', JSON.stringify(updatedLocal));

      setSuccess(`Successfully registered for "${selectedEvent.title}"`);
      setTimeout(() => setSuccess(""), 3000);

      closeModal();

    } catch (err) {
      console.error(err);
      setError("Registration error - saved locally");
      
      // Save locally as fallback
      setRegisteredEvents(prev => [...prev, selectedEvent._id]);
      const savedLocal = JSON.parse(localStorage.getItem('studentRegisteredEvents') || '{}');
      const updatedLocal = { ...savedLocal };
      if (!updatedLocal[email]) updatedLocal[email] = [];
      updatedLocal[email].push(selectedEvent._id);
      localStorage.setItem('studentRegisteredEvents', JSON.stringify(updatedLocal));
      
      setTimeout(() => setError(""), 2500);
      closeModal();
    }
  };

  // ============================
  // SAMPLE DATA FALLBACK WITH MODE FIELD
  // ============================
  const getSampleEvents = () => {
    return [
      {
        _id: '1',
        title: 'Community Cleanup Drive',
        description: 'Join us for a community cleanup event to make our city cleaner and greener.',
        type: 'Workshop',
        date: '2024-02-15',
        time: '10:00 AM - 2:00 PM',
        venue: 'Central Park',
        mode: 'offline'
      },
      {
        _id: '2',
        title: 'Blood Donation Camp',
        description: 'Donate blood and save lives. Your contribution can make a difference.',
        type: 'Camp',
        date: '2024-02-20',
        time: '9:00 AM - 5:00 PM',
        venue: 'City Hospital',
        mode: 'offline'
      },
      {
        _id: '3',
        title: 'Educational Webinar',
        description: 'Learn about new educational opportunities and career guidance in this online webinar.',
        type: 'Seminar',
        date: '2024-02-25',
        time: '2:00 PM - 4:00 PM',
        venue: '',
        mode: 'online'
      },
      {
        _id: '4',
        title: 'Online Coding Workshop',
        description: 'Join our interactive coding workshop to learn web development basics.',
        type: 'Workshop',
        date: '2024-03-01',
        time: '6:00 PM - 8:00 PM',
        venue: '',
        mode: 'online'
      },
      {
        _id: '5',
        title: 'Career Guidance Session',
        description: 'Get personalized career guidance and mentorship from industry experts.',
        type: 'Seminar',
        date: '2024-03-05',
        time: '3:00 PM - 5:00 PM',
        venue: 'College Auditorium',
        mode: 'offline'
      }
    ];
  };

  // ============================
  // LOADING STATE
  // ============================
  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading events...</p>
      </div>
    );
  }

  const filteredEvents = getFilteredEvents();

  // ============================
  // MAIN UI
  // ============================
  return (
    <div className="student-events-container">

      {/* User Info Banner */}
      {currentStudentId && (
        <div className="user-info-banner">
          <div className="user-info-content">
            <span className="user-icon">👤</span>
            <span className="user-welcome">
              Welcome, {user?.name || 'Student'}! 
              {acceptedRegistrations.length > 0 && ` You have ${acceptedRegistrations.length} accepted events`}
            </span>
            <span className="user-id">User ID: {currentStudentId}</span>
          </div>
        </div>
      )}

      <div className="events-header">
        <h1 className="events-title">
          {currentStudentId ? 'Available Events' : 'Upcoming Events'}
        </h1>
        <p className="events-subtitle">
          {currentStudentId 
            ? 'Browse and register for upcoming events' 
            : 'Register for events based on your interest'
          }
        </p>
        
        {!currentStudentId && (
          <div className="login-warning">
            ⚠️ Please log in to register for events
          </div>
        )}

        {/* View Mode Toggle */}
        {currentStudentId && events.length > 0 && (
          <div className="view-mode-toggle">
            <button 
              className={`toggle-btn ${viewMode === 'all' ? 'active' : ''}`}
              onClick={() => setViewMode('all')}
            >
              All Events ({events.length})
            </button>
         
          </div>
        )}
      </div>

      {success && <div className="alert alert-success">{success}</div>}
      {error && <div className="alert alert-error">{error}</div>}

      <div className="events-grid">
        {!currentStudentId ? (
          <div className="empty-state">
            <div className="empty-icon">🔒</div>
            <h3>Authentication Required</h3>
            <p>Please log in to view and register for events</p>
          </div>
        ) : filteredEvents.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">
              {viewMode === 'accepted' ? '✅' : '📅'}
            </div>
            <h3>
              {viewMode === 'accepted' ? 'No Accepted Events Yet' : 'No Events Available'}
            </h3>
            <p>
              {viewMode === 'accepted' 
                ? "Your event registrations are pending approval. You'll see them here once accepted." 
                : "There are no events available at the moment. Please check back later."
              }
            </p>
            {viewMode === 'accepted' && (
              <button 
                className="primary-button"
                onClick={() => setViewMode('all')}
              >
                Browse All Events
              </button>
            )}
          </div>
        ) : (
          filteredEvents.map(event => {
            const registered = isRegistered(event._id);
            const accepted = isAccepted(event._id);
            const acceptedRegistration = getAcceptedRegistration(event._id);

            return (
              <div key={event._id} className={`event-card ${accepted ? 'accepted' : ''} ${registered ? 'registered' : ''}`}>

                {/* Status Badges */}
                {accepted && (
                  <div className="accepted-badge">
                    <span>🎉 Registration Accepted</span>
                  </div>
                )}
                {registered && !accepted && (
                  <div className="registered-badge">
                    <span>✅ Already Registered</span>
                  </div>
                )}

                {/* Acceptance Details */}
                {accepted && acceptedRegistration && (
                  <div className="acceptance-details">
                    <div className="acceptance-info">
                      <strong>Accepted on:</strong> 
                      {new Date(acceptedRegistration.acceptedAt || acceptedRegistration.updatedAt).toLocaleDateString()}
                    </div>
                    {acceptedRegistration.assignedRole && (
                      <div className="assigned-role">
                        <strong>Your Role:</strong> {acceptedRegistration.assignedRole}
                      </div>
                    )}
                  </div>
                )}

                <div className="event-header">
                  <h3 className="event-title">{event.title}</h3>
                  <span className={`event-type ${event.type?.toLowerCase()}`}>
                    {event.type}
                  </span>
                </div>

                <p className="event-description">{event.description}</p>

                <div className="event-meta">
                  <div className="meta-item">
                    <span className="meta-label">📅 Date:</span>
                    <span className="meta-value">
                      {new Date(event.date).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="meta-item">
                    <span className="meta-label">⏰ Time:</span>
                    <span className="meta-value">{event.time}</span>
                  </div>
                  <div className="meta-item">
                    <span className="meta-label">
                      {event.mode === 'online' ? '🌐 Mode:' : '📍 Venue:'}
                    </span>
                    <span className="meta-value">
                      {getVenueDisplay(event)}
                    </span>
                  </div>
                </div>

                <div className="event-footer">
                  {accepted ? (
                    <div className="accepted-actions">
                      <button 
                        className="view-details-btn" 
                        onClick={() => navigate(`/event-details/${event._id}`)}
                      >
                        View Event Details
                      </button>
                      <button 
                        className="download-pass-btn"
                        onClick={() => alert('Event pass download feature coming soon!')}
                      >
                        Download Event Pass
                      </button>
                    </div>
                  ) : registered ? (
                    <div className="already-registered">
                      <span className="registered-text">
                        ✅ You have already registered for this event
                      </span>
                      <button className="view-details-btn" onClick={() => navigate(`/event-details/${event._id}`)}>
                        View Details
                      </button>
                    </div>
                  ) : (
                    <button
                      className="register-btn"
                      onClick={() => openRegistrationModal(event)}
                    >
                      Register Now
                    </button>
                  )}
                </div>

              </div>
            );
          })
        )}
      </div>

      {/* Registration Modal */}
      {showModal && selectedEvent && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>

            <div className="modal-header">
              <h2>Register for {selectedEvent.title}</h2>
              <button className="close-btn" onClick={closeModal}>×</button>
            </div>

            <div className="event-info-modal">
              <div className="modal-event-details">
                <p><strong>Date:</strong> {new Date(selectedEvent.date).toLocaleDateString()}</p>
                <p><strong>Time:</strong> {selectedEvent.time}</p>
                <p><strong>Mode:</strong> {getEventModeDisplay(selectedEvent)}</p>
                {selectedEvent.mode === 'offline' && selectedEvent.venue && (
                  <p><strong>Venue:</strong> {selectedEvent.venue}</p>
                )}
              </div>
            </div>

            <form onSubmit={registerEvent} className="registration-form">

              <div className="form-group">
                <label htmlFor="studentName">Full Name *</label>
                <input
                  type="text"
                  id="studentName"
                  name="studentName"
                  value={formData.studentName}
                  onChange={handleInputChange}
                  placeholder="Enter your full name"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="studentEmail">Email *</label>
                <input
                  type="email"
                  id="studentEmail"
                  name="studentEmail"
                  value={formData.studentEmail}
                  onChange={handleInputChange}
                  placeholder="Enter your email"
                  required
                />
              </div>

              <div className="form-actions">
                <button type="button" className="btn-cancel" onClick={closeModal}>
                  Cancel
                </button>
                <button type="submit" className="btn-submit">
                  Confirm Registration
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default StudentEvents;
