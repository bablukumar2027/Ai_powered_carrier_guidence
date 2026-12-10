import React, { useState, useEffect } from "react";
// Make sure these services exist or replace with your actual imports
import internshipService from "../services/internshipService"; 
import resumeAnalysisService from "../services/resumeAnalysisService";
import resumeService from "../services/resumeService";
import { useNavigate } from "react-router-dom"; // Added for Back Button
import "./AiResumeAnalyzer.css";

const AiResumeAnalyzer = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [targetRole, setTargetRole] = useState("");
  const [resumeFile, setResumeFile] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const [isLoadingSuggestions, setIsLoadingSuggestions] = useState(false);
  const [internships, setInternships] = useState([]);
  const [isLoadingInternships, setIsLoadingInternships] = useState(true);
  const [internshipError, setInternshipError] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [showSampleResumes, setShowSampleResumes] = useState(false);
  const [sampleResumes, setSampleResumes] = useState([]);
  const [isLoadingResumes, setIsLoadingResumes] = useState(false);

  const demoRoles = [
    "Software Developer",
    "Data Scientist",
    "Web Developer",
    "Product Manager",
    "UI/UX Designer",
  ];

  // Fetch real internships from API
  useEffect(() => {
    fetchInternships();
  }, []);

  const fetchInternships = async (query = "") => {
    setIsLoadingInternships(true);
    setInternshipError(null);

    try {
      // Always show AICTE internships as requested
      const aicteInternships = [
        {
          id: "aicte-1",
          title: "Website Development Intern",
          company: "MathTech Thinking Foundation",
          location: "Virtual",
          duration: "2 Months",
          stipend: "Unpaid",
          skills: ["Web Development", "HTML/CSS", "JavaScript"],
          deadline: "2025-12-30",
          applicationUrl: "https://internship.aicte-india.org/",
          type: "AICTE Certified",
          description: "Two-month online internship in website/mobile app development",
        },
        {
          id: "aicte-2",
          title: "Digital Marketing Intern",
          company: "Digital India Foundation",
          location: "Virtual",
          duration: "3 Months",
          stipend: "₹5,000/month",
          skills: ["Digital Marketing", "SEO", "Social Media"],
          deadline: "2025-12-25",
          applicationUrl: "https://internship.aicte-india.org/",
          type: "AICTE Certified",
          description: "Digital marketing internship with focus on SEO and social media",
        },
        {
          id: "aicte-3",
          title: "Python Developer",
          company: "EdTech Solutions",
          location: "Bangalore (Hybrid)",
          duration: "6 Months",
          stipend: "₹15,000/month",
          skills: ["Python", "Django", "SQL"],
          deadline: "2026-01-10",
          applicationUrl: "https://internship.aicte-india.org/",
          type: "AICTE Certified",
          description: "Backend development internship.",
        },
      ];

      setInternships(aicteInternships);
    } catch (error) {
      console.error("Error fetching internships:", error);
      setInternshipError("Failed to load internships.");
    } finally {
      setIsLoadingInternships(false);
    }
  };

  const handleRoleSelect = (role) => {
    try {
      setTargetRole(role);
      generateSuggestions(role);
      setStep(2);
    } catch (error) {
      console.error("Error in handleRoleSelect:", error);
      setTargetRole(role);
      setStep(2);
      setShowSuggestions(false);
    }
  };

  const generateSuggestions = (role) => {
    setIsLoadingSuggestions(true);
    setTimeout(() => {
      const roleSuggestions = {
        "Software Developer": [
          "Add programming languages section (Python, Java, JavaScript)",
          "Include GitHub profile with project links",
          "Highlight technical projects with descriptions",
          "Add software development tools and methodologies",
          "Include problem-solving examples and achievements",
        ],
        "General": [
          "Add professional summary at the top of your resume",
          "Include contact information (email, phone, LinkedIn)",
          "Add skills section with both technical and soft skills",
          "Highlight work experience with achievements and metrics",
          "Include education details with graduation year",
        ],
      };

      const suggestions = roleSuggestions[role] || roleSuggestions["General"];
      setSuggestions(suggestions);
      setShowSuggestions(true);
      setIsLoadingSuggestions(false);
    }, 500);
  };

  const handleSkip = () => {
    setTargetRole("General");
    generateSuggestions("General");
    setStep(2);
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Mock validation
      if (file.size > 5 * 1024 * 1024) {
        alert("File too large");
        return;
      }
      setResumeFile(file);
    }
  };

  const analyzeResume = async () => {
    setIsAnalyzing(true);
    try {
        // Mock Analysis Response
        setTimeout(() => {
            const mockAnalysis = {
                overallScore: 78,
                qualityDescription: "Good Start",
                missingSections: [
                "Add more specific achievements with metrics",
                "Include technical skills section",
                "Add project descriptions with outcomes",
                ],
                scoreColor: "#3b82f6",
            };
            setAnalysisResult(mockAnalysis);
            setStep(4);
            setIsAnalyzing(false);
        }, 1500);
    } catch (error) {
      console.error("Resume analysis error:", error);
      setIsAnalyzing(false);
    }
  };

  const handleInternshipApply = (url) => {
    window.open("https://internship.aicte-india.org/", "_blank", "noopener,noreferrer");
  };

  const fetchSampleResumes = async () => {
    setIsLoadingResumes(true);
    // Mock Data
    setTimeout(() => {
        setSampleResumes([
            {
              _id: "default-1",
              title: "Professional Resume Template",
              category: "General",
              description: "Clean and professional resume format suitable for all job applications",
              downloads: 245,
              rating: 4.8,
              originalFileName: "professional-resume.docx",
              fileSize: "1.2 MB"
            },
            {
              _id: "default-2",
              title: "Technical Resume Template",
              category: "Technical",
              description: "Optimized for technical and IT roles with skills section",
              downloads: 189,
              rating: 4.7,
              originalFileName: "technical-resume.docx",
              fileSize: "0.9 MB"
            },
            {
              _id: "default-3",
              title: "Creative Resume Template",
              category: "Design",
              description: "Modern layout for UI/UX and creative professionals",
              downloads: 310,
              rating: 4.9,
              originalFileName: "creative-resume.docx",
              fileSize: "2.5 MB"
            },
        ]);
        setIsLoadingResumes(false);
    }, 1000);
  };

  const handleDownloadResume = (resume) => {
      alert(`Downloading ${resume.title}...`);
  };

  const resetAnalyzer = () => {
    setStep(1);
    setTargetRole("");
    setResumeFile(null);
    setAnalysisResult(null);
    setShowSuggestions(false);
    setSuggestions([]);
  };

  return (
    <div className="ai-resume-analyzer">
      <div className="analyzer-header">
        {/* Back Button positioned absolutely in header */}
        <button className="back-btn" onClick={() => navigate(-1)}>
          ← Back
        </button>

        <h1>🤖 AI Resume Analyzer</h1>
        <p>Get personalized insights about your resume and career path</p>
      </div>

      {step === 1 && (
        <div className="step-container">
          <div className="step-header">
            <h2>What role are you looking for?</h2>
            <p>Select your target role to get personalized resume suggestions</p>
          </div>

          <div className="roles-grid">
            {demoRoles.map((role) => (
              <div key={role} className="role-card" onClick={() => handleRoleSelect(role)}>
                <h3>{role}</h3>
              </div>
            ))}
          </div>

          <div className="step-actions">
            <button className="skip-btn" onClick={handleSkip}>Skip →</button>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="suggestions-container">
          <div className="suggestions-header">
            <h2>📋 Resume Suggestions for {targetRole}</h2>
            <p>Here's what you should add to make your resume stand out:</p>
          </div>

          {isLoadingSuggestions ? (
            <div className="loading-suggestions">
              <div className="spinner"></div>
              <p>Generating personalized suggestions...</p>
            </div>
          ) : (
            <div className="suggestions-list">
              {suggestions.map((suggestion, index) => (
                <div key={index} className="suggestion-item">
                  <span className="suggestion-number">{index + 1}</span>
                  <span className="suggestion-text">{suggestion}</span>
                </div>
              ))}
            </div>
          )}

          <div className="suggestions-actions">
            <button className="upload-resume-btn" onClick={() => setStep(3)}>
              Upload Resume Now
            </button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="upload-container">
          <div className="upload-header">
            <h2>📤 Upload Your Resume</h2>
            <p>Upload your resume and get AI-powered analysis and suggestions</p>
          </div>

          <div className="upload-section">
            <div className="upload-area" onClick={() => document.getElementById("resume-upload").click()}>
              <input
                id="resume-upload"
                type="file"
                accept=".pdf,.doc,.docx"
                onChange={handleFileUpload}
                style={{ display: "none" }}
              />
              <div className="upload-icon">📄</div>
              <h3>Click to upload or drag and drop</h3>
              <p>PDF, DOC, DOCX (MAX. 5MB)</p>
            </div>

            {resumeFile && (
              <div className="file-details">
                <h4>📎 {resumeFile.name}</h4>
                <p>Size: {(resumeFile.size / 1024 / 1024).toFixed(2)} MB</p>
                <button className="analyze-btn" onClick={analyzeResume} disabled={isAnalyzing}>
                  {isAnalyzing ? "🔄 Analyzing..." : "🔍 Analyze Resume"}
                </button>
              </div>
            )}
          </div>
          <div className="upload-actions">
            <button className="back-btn" style={{position:'static'}} onClick={() => setStep(2)}>← Back to Suggestions</button>
          </div>
        </div>
      )}

      {step === 4 && analysisResult && (
        <div className="analysis-container">
          <div className="analysis-header">
            <h2>📊 Resume Analysis Results</h2>
            <p>AI-powered insights about your resume</p>
          </div>

          <div className="analysis-results">
            <div className="score-section">
              <div className="score-circle" style={{ borderColor: analysisResult.scoreColor }}>
                <span className="score-text" style={{ color: analysisResult.scoreColor }}>
                  {analysisResult.overallScore}%
                </span>
              </div>
              <div className="score-details">
                <h3>{analysisResult.qualityDescription}</h3>
                <p>Overall resume quality score</p>
              </div>
            </div>

            <div className="analysis-suggestions">
              <h3>🎯 Key Improvements Needed:</h3>
              <div className="improvements-list">
                {analysisResult.missingSections.map((item, index) => (
                  <div key={index} className="improvement-item">
                    <span className="improvement-icon">⚠️</span>
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="analysis-actions">
            <button className="back-btn" style={{position:'static'}} onClick={() => setStep(3)}>← Upload Another</button>
            <button className="restart-btn" onClick={resetAnalyzer}>🔄 Start Over</button>
          </div>
        </div>
      )}

      {/* --- Sample Resume Templates Section --- */}
      <div className="sample-resume-toggle">
        <button
          className="toggle-resume-btn"
          onClick={() => {
            setShowSampleResumes(!showSampleResumes);
            if (!showSampleResumes && sampleResumes.length === 0) fetchSampleResumes();
          }}
        >
          {showSampleResumes ? "📝 Hide Resume Templates" : "📄 Show Resume Templates"}
        </button>
      </div>

      {showSampleResumes && (
        <div className="sample-resumes-section">
          <div className="section-header">
            <h2>📄 Resume Templates</h2>
            <p>Download professional resume templates uploaded by government</p>
          </div>

          {isLoadingResumes ? (
            <div className="loading-state">
              <div className="spinner"></div>
              <p>Loading resume templates...</p>
            </div>
          ) : (
            <div className="resumes-grid">
              {sampleResumes.map((resume) => (
                <div key={resume._id || resume.id} className="resume-card">
                  <div className="resume-preview">
                    {/* Placeholder for preview image */}
                    <div style={{fontSize: '3rem', display:'flex', alignItems:'center', justifyContent:'center', height:'100%', background:'#eee'}}>📄</div>
                    <span className="category-badge">{resume.category}</span>
                  </div>
                  <div className="resume-info">
                    <h4>{resume.title}</h4>
                    <p>{resume.description}</p>
                    <div className="resume-stats">
                      <span className="downloads">⬇️ {resume.downloads}</span>
                      <span className="rating">⭐ {resume.rating}</span>
                      <span className="file-size">📁 {resume.fileSize}</span>
                    </div>
                  </div>
                  <div className="resume-actions">
                    <button className="download-btn" onClick={() => handleDownloadResume(resume)}>
                      ⬇️ Download
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* --- Internships Section --- */}
      <div className="internships-section">
        <div className="section-header">
          <h2>🚀 Active AICTE Internships</h2>
          <p>Apply for certified internship opportunities</p>
        </div>

        {isLoadingInternships ? (
          <div className="loading-state">
            <div className="spinner"></div>
            <p>Loading internship opportunities...</p>
          </div>
        ) : (
          <div className="internships-grid">
            {internships.map((internship) => (
              <div key={internship.id} className="internship-card">
                <div className="internship-header">
                  <h3>{internship.title}</h3>
                  <div className="company-info">
                    <span className="company">{internship.company}</span>
                    <span className="internship-type">{internship.type}</span>
                  </div>
                </div>

                <div className="internship-details">
                  <div className="detail-item"><span className="icon">📍</span> {internship.location}</div>
                  <div className="detail-item"><span className="icon">⏱️</span> {internship.duration}</div>
                  <div className="detail-item"><span className="icon">💵</span> {internship.stipend}</div>
                  <div className="detail-item"><span className="icon">📅</span> Deadline: {internship.deadline}</div>
                </div>

                <div className="skills-required">
                  <h4>Skills:</h4>
                  <div className="skills-list">
                    {internship.skills.map((skill, index) => (
                      <span key={index} className="skill-tag">{skill}</span>
                    ))}
                  </div>
                </div>

                <button className="apply-btn" onClick={() => handleInternshipApply(internship.applicationUrl)}>
                  Apply Now →
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AiResumeAnalyzer;