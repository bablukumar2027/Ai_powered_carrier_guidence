import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './ResumeManagement.css';

const ResumeManagement = () => {
  const [resumeView, setResumeView] = useState('main');
  const [uploadedTemplates, setUploadedTemplates] = useState([]);
  const [loading, setLoading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState('');
  const [fetchLoading, setFetchLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const token = localStorage.getItem('governmentToken');

  useEffect(() => {
    fetchUploadedTemplates();
  }, [currentPage, selectedCategory, searchQuery]);

  const fetchUploadedTemplates = async () => {
    setFetchLoading(true);
    try {
      const response = await axios.get('http://localhost:8000/api/resume-template/all', {
        headers: {
          'Authorization': `Bearer ${token}`
        },
        params: {
          page: currentPage,
          limit: 10,
          category: selectedCategory !== 'all' ? selectedCategory : undefined,
          search: searchQuery || undefined
        }
      });

      if (response.data.success) {
        setUploadedTemplates(response.data.data);
        setTotalPages(response.data.pagination.pages);
      }
    } catch (error) {
      console.error('Error fetching templates:', error);
      setUploadStatus('Failed to fetch templates');
    } finally {
      setFetchLoading(false);
    }
  };

  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    setLoading(true);
    setUploadStatus('');

    try {
      const formData = new FormData();
      formData.append('resumeTemplate', file);
      formData.append('title', file.name.replace(/\.[^/.]+$/, ""));
      formData.append('description', `Resume template uploaded from ${file.name}`);
      formData.append('category', 'General');

      const response = await axios.post('http://localhost:8000/api/resume-template/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.data.success) {
        setUploadStatus('Resume template uploaded successfully!');
        fetchUploadedTemplates(); // Refresh the list
        event.target.value = '';
      } else {
        setUploadStatus('Failed to upload resume template');
      }
    } catch (error) {
      console.error('Upload error:', error);
      setUploadStatus(error.response?.data?.message || 'Failed to upload resume template');
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async (template) => {
    try {
      const response = await axios.get(`http://localhost:8000/api/resume-template/download/${template._id}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        },
        responseType: 'blob'
      });

      // Create download link
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.download = template.originalFileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      // Refresh to update download count
      fetchUploadedTemplates();
    } catch (error) {
      console.error('Download error:', error);
      alert('Failed to download template');
    }
  };

  const handleDelete = async (templateId) => {
    if (!window.confirm('Are you sure you want to delete this template?')) {
      return;
    }

    try {
      const response = await axios.delete(`http://localhost:8000/api/resume-template/delete/${templateId}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.data.success) {
        fetchUploadedTemplates(); // Refresh the list
      }
    } catch (error) {
      console.error('Delete error:', error);
      alert('Failed to delete template');
    }
  };

  const handleToggleActive = async (template) => {
    try {
      const response = await axios.put(`http://localhost:8000/api/resume-template/update/${template._id}`, {
        isActive: !template.isActive
      }, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.data.success) {
        fetchUploadedTemplates(); // Refresh the list
      }
    } catch (error) {
      console.error('Toggle active error:', error);
    }
  };

  const renderMainView = () => (
    <div className="resume-management-main">
      <div className="resume-header">
        <h2>📄 Resume Management</h2>
        <p>Provide students with professional resume templates and formats</p>
      </div>

      <div className="resume-actions">
        <div className="action-card upload-card">
          <div className="action-icon">📤</div>
          <h3>Upload Resume Template</h3>
          <p>Add new resume templates for students</p>
          <div className="upload-section">
            <input
              type="file"
              id="resume-upload"
              accept=".doc,.docx,.pdf"
              onChange={handleFileUpload}
              style={{ display: 'none' }}
            />
            <label htmlFor="resume-upload" className="upload-btn">
              {loading ? 'Uploading...' : 'Choose File'}
            </label>
            {uploadStatus && (
              <div className={`upload-status ${uploadStatus.includes('success') ? 'success' : 'error'}`}>
                {uploadStatus}
              </div>
            )}
          </div>
        </div>

        <div className="action-card stats-card">
          <div className="action-icon">📊</div>
          <h3>Template Statistics</h3>
          <div className="stats">
            <div className="stat-item">
              <span className="stat-number">{uploadedTemplates.length}</span>
              <span className="stat-label">Total Templates</span>
            </div>
            <div className="stat-item">
              <span className="stat-number">
                {uploadedTemplates.reduce((sum, r) => sum + r.downloads, 0)}
              </span>
              <span className="stat-label">Total Downloads</span>
            </div>
            <div className="stat-item">
              <span className="stat-number">
                {uploadedTemplates.length > 0 ? (uploadedTemplates.reduce((sum, r) => sum + r.rating, 0) / uploadedTemplates.length).toFixed(1) : '0.0'}
              </span>
              <span className="stat-label">Avg Rating</span>
            </div>
          </div>
        </div>
      </div>

      <div className="search-filter-section">
        <div className="search-bar">
          <input
            type="text"
            placeholder="Search templates..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="search-input"
          />
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="category-filter"
          >
            <option value="all">All Categories</option>
            <option value="General">General</option>
            <option value="Technical">Technical</option>
            <option value="Fresher">Fresher</option>
            <option value="Experienced">Experienced</option>
            <option value="Management">Management</option>
            <option value="Custom">Custom</option>
          </select>
        </div>
      </div>

      <div className="uploaded-templates-section">
        <h3>📋 Your Uploaded Resume Templates</h3>
        {fetchLoading ? (
          <div className="loading-state">
            <div className="spinner"></div>
            <p>Loading your templates...</p>
          </div>
        ) : uploadedTemplates.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📄</div>
            <h4>No templates uploaded yet</h4>
            <p>Upload your first resume template to get started</p>
          </div>
        ) : (
          <>
            <div className="resumes-grid">
              {uploadedTemplates.map((template) => (
                <div key={template._id} className={`resume-card ${!template.isActive ? 'inactive' : ''}`}>
                  <div className="resume-preview">
                    <div className="preview-icon">📄</div>
                    <span className={`category-badge ${template.isActive ? 'active' : 'inactive'}`}>
                      {template.category}
                    </span>
                    {!template.isActive && <span className="inactive-badge">Inactive</span>}
                  </div>
                  <div className="resume-info">
                    <h4>{template.title}</h4>
                    <p>{template.description}</p>
                    <div className="resume-stats">
                      <span className="downloads">⬇️ {template.downloads} downloads</span>
                      <span className="rating">⭐ {template.rating?.toFixed(1) || '0.0'}</span>
                      <span className="file-size">📁 {(template.fileSize / 1024 / 1024).toFixed(2)} MB</span>
                    </div>
                    {template.tags && template.tags.length > 0 && (
                      <div className="tags">
                        {template.tags.map((tag, index) => (
                          <span key={index} className="tag">{tag}</span>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="resume-actions">
                    <button 
                      className="download-btn"
                      onClick={() => handleDownload(template)}
                    >
                      ⬇️ Download
                    </button>
                    <button 
                      className={`toggle-btn ${template.isActive ? 'deactivate' : 'activate'}`}
                      onClick={() => handleToggleActive(template)}
                    >
                      {template.isActive ? '🔒 Deactivate' : '✅ Activate'}
                    </button>
                    <button 
                      className="delete-btn"
                      onClick={() => handleDelete(template._id)}
                    >
                      🗑️ Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
            
            {/* Pagination */}
            {totalPages > 1 && (
              <div className="pagination">
                <button 
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  disabled={currentPage === 1}
                  className="pagination-btn"
                >
                  ← Previous
                </button>
                <span className="page-info">
                  Page {currentPage} of {totalPages}
                </span>
                <button 
                  onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                  disabled={currentPage === totalPages}
                  className="pagination-btn"
                >
                  Next →
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );

  const renderUploadView = () => (
    <div className="upload-view">
      <h3>Upload New Resume Template</h3>
      <div className="upload-form">
        <div className="form-group">
          <label>Template Title</label>
          <input type="text" placeholder="Enter template title" />
        </div>
        <div className="form-group">
          <label>Category</label>
          <select>
            <option>General</option>
            <option>Technical</option>
            <option>Fresher</option>
            <option>Experienced</option>
            <option>Management</option>
          </select>
        </div>
        <div className="form-group">
          <label>Description</label>
          <textarea placeholder="Describe who this template is for"></textarea>
        </div>
        <div className="form-group">
          <label>Template File</label>
          <input type="file" accept=".doc,.docx,.pdf" />
        </div>
        <div className="form-actions">
          <button className="submit-btn">Upload Template</button>
          <button 
            className="cancel-btn"
            onClick={() => setResumeView('main')}
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="resume-management-container">
      {resumeView !== 'main' && (
        <div className="component-header">
          <button 
            className="back-button"
            onClick={() => setResumeView('main')}
          >
            ← Back to Resume Management
          </button>
        </div>
      )}
      
      <div className="component-content">
        {resumeView === 'main' && renderMainView()}
        {resumeView === 'upload' && renderUploadView()}
      </div>
    </div>
  );
};

export default ResumeManagement;