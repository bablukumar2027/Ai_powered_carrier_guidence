import React, { useState } from 'react';
import './AddEvent.css'; // We'll create this CSS file

const AddEvent = () => {
const [form, setForm] = useState({
    title: '',
    type: '',
    description: '',
    date: '',
    time: '',
    mode: '',
    venue: '',
    skills: '',
    government: '',
    ngo: '',
    targetAudience: 'All'
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      const response = await fetch('https://carrier-1-9qft.onrender.com/api/events/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          skills: form.skills.split(',').map(skill => skill.trim()).filter(skill => skill)
        })
      });

      const data = await response.json();

      if (data.success) {
        setMessage({ type: 'success', text: 'Event added successfully!' });
setForm({
          title: '',
          type: '',
          description: '',
          date: '',
          time: '',
          mode: '',
          venue: '',
          skills: '',
          government: '',
          ngo: '',
          targetAudience: 'All'
        });
      } else {
        setMessage({ type: 'error', text: data.error });
      }
    } catch (err) {
      setMessage({ type: 'error', text: 'Error adding event' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="add-event-container">
      <div className="event-form-wrapper">
        <div className="form-header">
          <div className="header-icon">
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M17 12h-5v5h5v-5zM16 1v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2h-1V1h-2zm3 18H5V8h14v11z"/>
            </svg>
          </div>
          <h1>Create New Event</h1>
          <p>Fill in the details below to add a new event to the calendar</p>
        </div>

        {message.text && (
          <div className={`message-alert ${message.type}`}>
            <span className="alert-icon">
              {message.type === 'success' ? '✓' : '⚠'}
            </span>
            {message.text}
          </div>
        )}

        <form onSubmit={handleSubmit} className="event-form">
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">
                Event Title *
                <input
                  type="text"
                  name="title"
                  className="form-input"
                  value={form.title}
                  onChange={handleChange}
                  placeholder="Enter event title"
                  required
                />
              </label>
            </div>

            <div className="form-group">
              <label className="form-label">
                Event Type *
                <select
                  name="type"
                  className="form-select"
                  value={form.type}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select Type</option>
                  <option value="Workshop">Workshop</option>
                  <option value="Seminar">Seminar</option>
                  <option value="Skill Session">Skill Session</option>
                </select>
              </label>
            </div>

            <div className="form-group full-width">
              <label className="form-label">
                Description *
                <textarea
                  name="description"
                  className="form-textarea"
                  rows="4"
                  value={form.description}
                  onChange={handleChange}
                  placeholder="Describe your event..."
                  required
                />
              </label>
            </div>

<div className="form-group full-width">
              <label className="form-label">
                Skills
                <div className="input-hint">Separate multiple skills with commas</div>
                <input
                  type="text"
                  name="skills"
                  className="form-input"
                  placeholder="e.g., JavaScript, React, Node.js"
                  value={form.skills}
                  onChange={handleChange}
                />
              </label>
            </div>

            <div className="form-group">
              <label className="form-label">
                Government
                <input
                  type="text"
                  name="government"
                  className="form-input"
                  value={form.government}
                  onChange={handleChange}
                  placeholder="Enter government name"
                />
              </label>
            </div>

            <div className="form-group">
              <label className="form-label">
                NGO
                <input
                  type="text"
                  name="ngo"
                  className="form-input"
                  value={form.ngo}
                  onChange={handleChange}
                  placeholder="Enter NGO name"
                />
              </label>
            </div>

            <div className="form-group">
              <label className="form-label">
                Target Audience *
                <select
                  name="targetAudience"
                  className="form-select"
                  value={form.targetAudience}
                  onChange={handleChange}
                  required
                >
                  <option value="All">All Students</option>
                  <option value="Girls Only">Girls Only</option>
                </select>
              </label>
            </div>

            <div className="form-group">
              <label className="form-label">
                Date *
                <input
                  type="date"
                  name="date"
                  className="form-input"
                  value={form.date}
                  onChange={handleChange}
                  required
                />
              </label>
            </div>

            <div className="form-group">
              <label className="form-label">
                Time *
                <input
                  type="time"
                  name="time"
                  className="form-input"
                  value={form.time}
                  onChange={handleChange}
                  required
                />
              </label>
            </div>

            <div className="form-group">
              <label className="form-label">
                Mode *
                <select
                  name="mode"
                  className="form-select"
                  value={form.mode}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select Mode</option>
                  <option value="Online">Online</option>
                  <option value="Offline">Offline</option>
                </select>
              </label>
            </div>

            {form.mode === 'Offline' && (
              <div className="form-group full-width">
                <label className="form-label">
                  Venue *
                  <input
                    type="text"
                    name="venue"
                    className="form-input"
                    value={form.venue}
                    onChange={handleChange}
                    placeholder="Enter venue address"
                    required={form.mode === 'Offline'}
                  />
                </label>
              </div>
            )}
          </div>

          <button 
            type="submit" 
            className={`submit-btn ${loading ? 'loading' : ''}`}
            disabled={loading}
          >
            {loading ? (
              <>
                <div className="spinner"></div>
                Adding Event...
              </>
            ) : (
              <>
                <svg className="btn-icon" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/>
                </svg>
                Add Event
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AddEvent;