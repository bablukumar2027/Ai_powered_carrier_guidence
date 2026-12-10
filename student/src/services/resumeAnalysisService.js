import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000/api/resume';

class ResumeAnalysisService {
  // Upload and analyze resume
  async analyzeResume(file, targetRole = 'General', token) {
    try {
      const formData = new FormData();
      formData.append('resume', file);
      formData.append('targetRole', targetRole);

      const response = await axios.post(`${API_BASE_URL}/analyze`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          'Authorization': `Bearer ${token}`
        }
      });

      return response.data;
    } catch (error) {
      console.error('Resume analysis error:', error);
      throw error;
    }
  }

  // Get user's resume analysis history
  async getResumeHistory(token) {
    try {
      const response = await axios.get(`${API_BASE_URL}/history`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      return response.data;
    } catch (error) {
      console.error('Error fetching resume history:', error);
      throw error;
    }
  }

  // Get specific analysis by ID
  async getAnalysisById(analysisId, token) {
    try {
      const response = await axios.get(`${API_BASE_URL}/${analysisId}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      return response.data;
    } catch (error) {
      console.error('Error fetching analysis:', error);
      throw error;
    }
  }

  // Validate resume file before upload
  validateResumeFile(file) {
    const allowedTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ];

    const maxSize = 5 * 1024 * 1024; // 5MB

    if (!allowedTypes.includes(file.type)) {
      return {
        isValid: false,
        error: 'Invalid file type. Please upload PDF, DOC, or DOCX files only.'
      };
    }

    if (file.size > maxSize) {
      return {
        isValid: false,
        error: 'File size too large. Please upload files smaller than 5MB.'
      };
    }

    return { isValid: true };
  }

  // Get resume quality description
  getQualityDescription(quality) {
    const descriptions = {
      excellent: '🌟 Excellent - Your resume is well-structured and comprehensive',
      good: '✅ Good - Your resume has most essential elements',
      average: '📝 Average - Your resume needs some improvements',
      poor: '❌ Poor - Your resume needs significant improvements',
      empty: '⚠️ Empty - No content detected in the file'
    };

    return descriptions[quality] || 'Unknown quality level';
  }

  // Get score color based on percentage
  getScoreColor(score) {
    if (score >= 80) return '#10b981'; // green
    if (score >= 60) return '#3b82f6'; // blue
    if (score >= 40) return '#f59e0b'; // yellow
    return '#ef4444'; // red
  }

  // Format analysis results for display
  formatAnalysisResults(analysis) {
    return {
      ...analysis,
      qualityDescription: this.getQualityDescription(analysis.resumeQuality),
      scoreColor: this.getScoreColor(analysis.overallScore),
      hasCriticalIssues: analysis.resumeQuality === 'empty' || analysis.resumeQuality === 'poor',
      needsMajorImprovements: analysis.resumeQuality === 'poor' || analysis.resumeQuality === 'average'
    };
  }
}

export default new ResumeAnalysisService();