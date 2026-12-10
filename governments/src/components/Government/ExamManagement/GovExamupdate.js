import React, { useState, useMemo, useEffect } from 'react';
import './GovExamupdate.css';

const API_BASE_URL = 'https://carrier-1-9qft.onrender.com/api';

const getAuthHeaders = () => {
  const token = localStorage.getItem('governmentToken');
  return {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  };
};

const calculateDaysRemaining = (date) => {
  const today = new Date();
  const targetDate = new Date(date);
  const diffTime = targetDate - today;
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
};

const getUrgencyColor = (days) => {
  if (days < 0) return '#95a5a6';
  if (days <= 7) return '#e74c3c';
  if (days <= 30) return '#e67e22';
  if (days <= 90) return '#3498db';
  return '#27ae60';
};

const Exam = () => {
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [selectedRegion, setSelectedRegion] = useState('all');
  const [exams, setExams] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editingExam, setEditingExam] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);

  // Form state
  const [formData, setFormData] = useState({
    id: '',
    name: '',
    type: 'defence',
    category: 'government',
    examDate: '',
    lastRegistrationDate: '',
    syllabus: '',
    fees: '',
    website: '',
    description: '',
    region: 'all',
    priority: 'high',
    source: 'Indian Army'
  });

  const fetchExams = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(`${API_BASE_URL}/exams`, {
        headers: getAuthHeaders()
      });
      if (!response.ok) throw new Error(`HTTP error! Status: ${response.status}`);

      const data = await response.json();
      console.log("API Response => ", data);

      // Handle both array and object with data property
      const examsArray = Array.isArray(data) ? data : (data.data || []);
      
      if (!Array.isArray(examsArray)) {
        throw new Error("Unexpected API format");
      }

      setExams(examsArray);

    } catch (err) {
      console.error(err);
      setError('Failed to load exam data. Check backend.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchExams();
  }, []);

  const handleEdit = (exam) => {
    console.log("Editing exam:", exam);
    setEditingExam(exam);
    setFormData({
      id: exam.id || '',
      name: exam.name || '',
      type: exam.type || 'defence',
      category: exam.category || 'government',
      examDate: exam.examDate ? exam.examDate.split('T')[0] : '',
      lastRegistrationDate: exam.lastRegistrationDate ? exam.lastRegistrationDate.split('T')[0] : '',
      syllabus: exam.syllabus || '',
      fees: exam.fees || '',
      website: exam.website || '',
      description: exam.description || '',
      region: exam.region || 'all',
      priority: exam.priority || 'high',
      source: exam.source || 'Indian Army'
    });
    setShowModal(true);
  };

  const handleDelete = async (examId) => {
    if (!window.confirm('Are you sure you want to delete this exam?')) {
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/exams/${examId}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to delete exam');
      }

      // Remove from local state
      setExams(exams.filter(exam => exam.id !== examId));
      setMessage('Exam deleted successfully!');
      setIsSuccess(true);
      
      setTimeout(() => {
        setMessage('');
        setIsSuccess(false);
      }, 3000);
      
    } catch (err) {
      console.error('Delete error:', err);
      setMessage('Error deleting exam: ' + err.message);
      setIsSuccess(false);
      
      setTimeout(() => {
        setMessage('');
      }, 3000);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setMessage('');
    setIsSuccess(false);

    try {
      let url, method;
      
      if (editingExam) {
        // Use only id field consistently
        const examId = editingExam.id;
        if (!examId) {
          throw new Error('No exam ID found for editing');
        }
        url = `${API_BASE_URL}/exams/${examId}`;
        method = 'PUT';
      } else {
        url = `${API_BASE_URL}/exams`;
        method = 'POST';
      }

      // Prepare data for API
      const submitData = {
        id: formData.id,
        name: formData.name,
        type: formData.type,
        category: formData.category,
        examDate: formData.examDate ? new Date(formData.examDate).toISOString() : '',
        lastRegistrationDate: formData.lastRegistrationDate ? new Date(formData.lastRegistrationDate).toISOString() : '',
        syllabus: formData.syllabus,
        fees: formData.fees,
        website: formData.website,
        description: formData.description,
        region: formData.region,
        priority: formData.priority,
        source: formData.source
      };

      console.log("Submitting data:", submitData);
      console.log("URL:", url, "Method:", method);

      const response = await fetch(url, {
        method: method,
        headers: getAuthHeaders(),
        body: JSON.stringify(submitData),
      });

      const result = await response.json();
      console.log("Server response:", result);

      if (!response.ok) {
        throw new Error(result.message || `Failed to ${editingExam ? 'update' : 'create'} exam`);
      }

      if (editingExam) {
        // Update existing exam in state using only id
        setExams(exams.map(exam => 
          exam.id === editingExam.id ? result.data : exam
        ));
        setMessage('Exam updated successfully!');
      } else {
        // Add new exam to state
        setExams([...exams, result.data]);
        setMessage('Exam added successfully!');
      }

      setIsSuccess(true);
      setShowModal(false);
      resetForm();
      
      setTimeout(() => {
        setMessage('');
        setIsSuccess(false);
      }, 3000);

    } catch (err) {
      console.error('Submit error:', err);
      setMessage('Error saving exam: ' + err.message);
      setIsSuccess(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setFormData({
      id: '',
      name: '',
      type: 'defence',
      category: 'government',
      examDate: '',
      lastRegistrationDate: '',
      syllabus: '',
      fees: '',
      website: '',
      description: '',
      region: 'all',
      priority: 'high',
      source: 'Indian Army'
    });
    setEditingExam(null);
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const filteredAndSortedExams = useMemo(() => {
    let filtered = exams.filter(exam => {
      const typeMatch = selectedFilter === 'all' || exam.type === selectedFilter || exam.category === selectedFilter;
      const regionMatch = selectedRegion === 'all' || exam.region === selectedRegion;
      return typeMatch && regionMatch;
    });

    return filtered.sort(
      (a, b) => new Date(a.lastRegistrationDate) - new Date(b.lastRegistrationDate)
    );
  }, [exams, selectedFilter, selectedRegion]);

  const handleCardClick = (website) => {
    if (website) window.open(website, '_blank');
  };

  const filterOptions = [
    { value: 'all', label: '🎯 All Exams' },
    { value: 'government', label: '🏛️ Government' },
    { value: 'admission', label: '🎓 Admission' },
    { value: 'engineering', label: '⚙️ Engineering' },
    { value: 'medical', label: '⚕️ Medical' },
    { value: 'banking', label: '💰 Banking' },
    { value: 'defence', label: '🎖️ Defence' },
    { value: 'teaching', label: '📚 Teaching' },
    { value: 'police', label: '👮 Police' },
    { value: 'railway', label: '🚂 Railway' }
  ];

  const regionOptions = [
    { value: 'all', label: '🌍 All India' },
    { value: 'Jammu&kashmir', label: '🏔️ Jammu & Kashmir' },
  ];

  const typeOptions = [
    { value: 'defence', label: '🎖️ Defence' },
    { value: 'engineering', label: '⚙️ Engineering' },
    { value: 'medical', label: '⚕️ Medical' },
    { value: 'banking', label: '💰 Banking' },
    { value: 'teaching', label: '📚 Teaching' },
    { value: 'police', label: '👮 Police' },
    { value: 'railway', label: '🚂 Railway' },
    { value: 'admission', label: '🎓 Admission' }
  ];

  const categoryOptions = [
    { value: 'government', label: '🏛️ Government' },
    { value: 'private', label: '🏢 Private' },
    { value: 'state', label: '📍 State' }
  ];

  const priorityOptions = [
    { value: 'high', label: '🔴 High' },
    { value: 'medium', label: '🟡 Medium' },
    { value: 'low', label: '🟢 Low' }
  ];

  if (isLoading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <h2 className="loading-text">Loading Exams...</h2>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-container">
        <div className="error-icon">⚠️</div>
        <h2 className="error-title">Oops! Something went wrong</h2>
        <p className="error-message">{error}</p>
        <button className="reload-button" onClick={fetchExams}>
          🔄 Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="exam-container">
      {/* Header Section with Gradient */}
      <div className="header-section">
        <div className="title-container">
          <h1 className="main-title">📚 Exam Dashboard</h1>
          <p className="subtitle">Your gateway to career opportunities</p>
        </div>

        {/* Message Alert */}
        {message && (
          <div className={`message-alert ${isSuccess ? 'success' : 'error'}`}>
            {message}
          </div>
        )}

        {/* Add Exam Button */}
        <button 
          className="add-exam-btn"
          onClick={() => setShowModal(true)}
        >
          ➕ Add New Exam
        </button>

        {/* Filter Section */}
        <div className="filter-section">
          <div className="filter-group">
            <label htmlFor="category-filter" className="filter-label">
              📊 Filter by Category
            </label>
            <select
              id="category-filter"
              value={selectedFilter}
              onChange={(e) => setSelectedFilter(e.target.value)}
              className="filter-dropdown category-dropdown"
            >
              {filterOptions.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <label htmlFor="region-filter" className="filter-label">
              🌎 Filter by Region
            </label>
            <select
              id="region-filter"
              value={selectedRegion}
              onChange={(e) => setSelectedRegion(e.target.value)}
              className="filter-dropdown region-dropdown"
            >
              {regionOptions.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Stats Bar */}
      <div className="stats-bar">
        <div className="stat-item">
          <span className="stat-number">{filteredAndSortedExams.length}</span>
          <span className="stat-label">Total Exams</span>
        </div>
        <div className="stat-item">
          <span className="stat-number">
            {filteredAndSortedExams.filter(exam => calculateDaysRemaining(exam.lastRegistrationDate) <= 7).length}
          </span>
          <span className="stat-label">Urgent</span>
        </div>
        <div className="stat-item">
          <span className="stat-number">
            {filteredAndSortedExams.filter(exam => calculateDaysRemaining(exam.lastRegistrationDate) > 7 && calculateDaysRemaining(exam.lastRegistrationDate) <= 30).length}
          </span>
          <span className="stat-label">This Month</span>
        </div>
      </div>

      {/* Cards Grid */}
      <div className="exams-grid">
        {filteredAndSortedExams.length > 0 ? (
          filteredAndSortedExams.map(exam => {
            const daysRemaining = calculateDaysRemaining(exam.lastRegistrationDate);
            const urgencyColor = getUrgencyColor(daysRemaining);
            const isUrgent = daysRemaining <= 7;
            const isThisMonth = daysRemaining > 7 && daysRemaining <= 30;

            return (
              <div
                key={exam.id}
                className={`exam-card ${isUrgent ? 'urgent' : ''} ${isThisMonth ? 'this-month' : ''}`}
              >
                <div className="card-header">
                  <h3 className="exam-name">{exam.name}</h3>
                  <span 
                    className="days-remaining" 
                    style={{ 
                      backgroundColor: urgencyColor,
                      boxShadow: `0 2px 8px ${urgencyColor}40`
                    }}
                  >
                    {daysRemaining > 0 ? `${daysRemaining}d` : "Closed"}
                  </span>
                </div>

                <div className="card-body">
                  <div className="exam-meta">
                    <span className="exam-type">{exam.type}</span>
                    <span className="exam-category">{exam.category}</span>
                  </div>

                  <div className="exam-details">
                    <div className="detail-item">
                      <span className="detail-icon">📅</span>
                      <span className="detail-value">
                        {exam.examDate ? new Date(exam.examDate).toLocaleDateString() : 'TBA'}
                      </span>
                    </div>
                    <div className="detail-item">
                      <span className="detail-icon">⏰</span>
                      <span className="detail-value">
                        {exam.lastRegistrationDate ? new Date(exam.lastRegistrationDate).toLocaleDateString() : 'TBA'}
                      </span>
                    </div>
                  </div>

                  <div className="fees-section">
                    <span className="exam-fees">
                      {exam.fees ? `Fees: ${exam.fees}` : "Free"}
                    </span>
                  </div>
                </div>

                <div className="card-footer">
                  <div className="card-actions">
                    <button 
                      className="action-btn edit-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleEdit(exam);
                      }}
                    >
                      ✏️
                    </button>
                    <button 
                      className="action-btn delete-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDelete(exam.id);
                      }}
                    >
                      🗑️
                    </button>
                    <button 
                      className="action-btn apply-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleCardClick(exam.website);
                      }}
                    >
                      🌐
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        ) : (
          <div className="no-exams">
            <div className="no-exams-icon">🔍</div>
            <h3>No exams found</h3>
            <p>Try changing your filters to see more results</p>
          </div>
        )}
      </div>

      {/* Modal for Add/Edit Exam */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h2>{editingExam ? 'Edit Exam' : 'Add New Exam'}</h2>
              <button 
                className="close-btn"
                onClick={() => {
                  setShowModal(false);
                  resetForm();
                }}
              >
                ✕
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="exam-form">
              <div className="form-grid">
                <div className="form-group">
                  <label>ID</label>
                  <input
                    type="text"
                    name="id"
                    required
                    placeholder="Ex: govjob_5"
                    value={formData.id}
                    onChange={handleChange}
                    disabled={editingExam}
                  />
                </div>

                <div className="form-group">
                  <label>Exam Name</label>
                  <input
                    type="text"
                    name="name"
                    required
                    placeholder="Exam Name"
                    value={formData.name}
                    onChange={handleChange}
                  />
                </div>

                <div className="form-group">
                  <label>Type</label>
                  <select
                    name="type"
                    value={formData.type}
                    onChange={handleChange}
                  >
                    {typeOptions.map(option => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>Category *</label>
                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                  >
                    {categoryOptions.map(option => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>Exam Date</label>
                  <input
                    type="date"
                    name="examDate"
                    required
                    value={formData.examDate}
                    onChange={handleChange}
                  />
                </div>

                <div className="form-group">
                  <label>Last Registration Date *</label>
                  <input
                    type="date"
                    name="lastRegistrationDate"
                    required
                    value={formData.lastRegistrationDate}
                    onChange={handleChange}
                  />
                </div>

                <div className="form-group">
                  <label>Fees *</label>
                  <input
                    type="text"
                    name="fees"
                    required
                    placeholder="₹250"
                    value={formData.fees}
                    onChange={handleChange}
                  />
                </div>

                <div className="form-group">
                  <label>Region </label>
                  <select
                    name="region"
                    value={formData.region}
                    onChange={handleChange}
                  >
                    {regionOptions.map(option => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>Priority</label>
                  <select
                    name="priority"
                    value={formData.priority}
                    onChange={handleChange}
                  >
                    {priorityOptions.map(option => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group full-width">
                  <label>Website</label>
                  <input
                    type="url"
                    name="website"
                    required
                    placeholder="Official Website"
                    value={formData.website}
                    onChange={handleChange}
                  />
                </div>

                <div className="form-group full-width">
                  <label>Source</label>
                  <input
                    type="text"
                    name="source"
                    placeholder="Indian Army"
                    value={formData.source}
                    onChange={handleChange}
                  />
                </div>

                <div className="form-group full-width">
                  <label>Syllabus</label>
                  <textarea
                    name="syllabus"
                    rows="3"
                    required
                    placeholder="Syllabus"
                    value={formData.syllabus}
                    onChange={handleChange}
                  ></textarea>
                </div>

                <div className="form-group full-width">
                  <label>Description</label>
                  <textarea
                    name="description"
                    rows="3"
                    placeholder="Description"
                    value={formData.description}
                    onChange={handleChange}
                  ></textarea>
                </div>
              </div>

              <div className="form-actions">
                <button
                  type="button"
                  className="cancel-btn"
                  onClick={() => {
                    setShowModal(false);
                    resetForm();
                  }}
                  disabled={isSubmitting}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="submit-btn"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? 'Saving...' : (editingExam ? 'Update Exam' : 'Add Exam')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Exam;