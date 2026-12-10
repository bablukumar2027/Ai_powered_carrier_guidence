// components/student/EbookMaterials.js
import React, { useState, useEffect } from "react";
import "./EbookMaterials.css";

const EbookMaterials = () => {
  const [classes, setClasses] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [chapters, setChapters] = useState([]);
  const [materials, setMaterials] = useState([]);
  const [allMaterials, setAllMaterials] = useState([]); // ✅ NEW: All materials
  const [selectedClass, setSelectedClass] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("");
  const [selectedChapter, setSelectedChapter] = useState("");
  const [loading, setLoading] = useState(false);
  const [viewMode, setViewMode] = useState("browse"); // ✅ NEW: 'browse' or 'all'
  const [viewingMaterial, setViewingMaterial] = useState(null);

  // Fetch all classes and all materials on component mount
  useEffect(() => {
    fetchClasses();
    fetchAllMaterials(); // ✅ NEW: Fetch all materials initially
  }, []);

  // Fetch subjects when class is selected
  useEffect(() => {
    if (selectedClass) {
      fetchSubjects(selectedClass);
      setSelectedSubject("");
      setSelectedChapter("");
      setMaterials([]);
    }
  }, [selectedClass]);

  // Fetch chapters when subject is selected
  useEffect(() => {
    if (selectedClass && selectedSubject) {
      fetchChapters(selectedClass, selectedSubject);
      setSelectedChapter("");
      setMaterials([]);
    }
  }, [selectedClass, selectedSubject]);

  // Fetch materials when chapter is selected
  useEffect(() => {
    if (selectedClass && selectedSubject && selectedChapter) {
      fetchMaterials(selectedClass, selectedSubject, selectedChapter); // ✅ Correct variable names
    }
  }, [selectedClass, selectedSubject, selectedChapter]);

  const fetchClasses = async () => {
    try {
      const response = await fetch("https://carrier-1-9qft.onrender.com/api/ebooks/classes");
      const result = await response.json();

      if (response.ok) {
        setClasses(result.data);
      }
    } catch (error) {
      console.error("Error fetching classes:", error);
    }
  };

  // ✅ NEW: Fetch ALL materials
  const fetchAllMaterials = async () => {
    try {
      const response = await fetch("https://carrier-1-9qft.onrender.com/api/ebooks/");
      const result = await response.json();

      console.log("All materials response:", result);

      if (response.ok && result.success) {
        setAllMaterials(result.data || []);
      }
    } catch (error) {
      console.error("Error fetching all materials:", error);
    }
  };

  const fetchSubjects = async (classId) => {
    try {
const response = await fetch(
        `https://carrier-1-9qft.onrender.com/api/ebooks/subjects/${classId}`
      );
      const result = await response.json();

      if (response.ok) {
        setSubjects(result.data);
      }
    } catch (error) {
      console.error("Error fetching subjects:", error);
    }
  };

  const fetchChapters = async (classId, subjectId) => {
    try {
const response = await fetch(
        `https://carrier-1-9qft.onrender.com/api/ebooks/chapters/${classId}/${subjectId}`
      );
      const result = await response.json();

      if (response.ok) {
        setChapters(result.data);
      }
    } catch (error) {
      console.error("Error fetching chapters:", error);
    }
  };

  const fetchMaterials = async (classId, subjectId, chapterId) => {
    setLoading(true);
    try {
const response = await fetch(
        `https://carrier-1-9qft.onrender.com/api/ebooks/materials/${classId}/${subjectId}/${chapterId}`
      );
      const result = await response.json();

      if (response.ok) {
        setMaterials(result.data);
      }
    } catch (error) {
      console.error("Error fetching materials:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async (materialId, chapterName) => {
    try {
const response = await fetch(
        `https://carrier-1-9qft.onrender.com/api/ebooks/download/${materialId}`
      );

      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.style.display = "none";
        a.href = url;
        a.download = `${chapterName}.pdf`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      } else {
        alert("Download failed");
      }
    } catch (error) {
      console.error("Download error:", error);
      alert("Download failed");
    }
  };

  // ✅ OPEN/VIEW FUNCTION
  const handleOpen = async (materialId, materialName) => {
    try {
const response = await fetch(
        `https://carrier-1-9qft.onrender.com/api/ebooks/download/${materialId}`
      );

      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);

        // ✅ New tab mein PDF open karo
        window.open(url, "_blank");

        setTimeout(() => {
          window.URL.revokeObjectURL(url);
        }, 1000);
      } else {
        alert("Unable to open file");
      }
    } catch (error) {
      console.error("Open error:", error);
      alert("Unable to open file");
    }
  };

// ✅ Get current materials based on view mode
  const getCurrentMaterials = () => {
    if (viewMode === "all") {
      // ✅ Convert backend data to frontend format
      return allMaterials.map((material) => ({
        id: material._id,
        name: material.chapterName,
        className: material.className,
        subjectName: material.subjectName,
        chapterName: material.chapterName,
        pdfUrl: material.pdfUrl,
        fileExists: material.fileExists !== false, // Default to true if not specified
      }));
    } else {
      return materials.map((material) => ({
        ...material,
        fileExists: material.fileExists !== false, // Default to true if not specified
      }));
    }
  };

  const currentMaterials = getCurrentMaterials();

  return (
    <div className="page-container">
      <div className="back-btn-container">
        <button className="back-btn" onClick={() => window.history.back()}>
          ⬅ Back
        </button>
      </div>
      <h1>📚 E-Book Materials</h1>
      <p>Access educational materials uploaded by government</p>

      {/* ✅ VIEW MODE SELECTOR */}
      <div
        className="view-mode-selector"
        style={{
          display: "flex",
          gap: "15px",
          marginBottom: "30px",
          flexWrap: "wrap",
        }}
      >
        <button
          onClick={() => setViewMode("browse")}
          style={{
            padding: "12px 24px",
            backgroundColor: viewMode === "browse" ? "#007bff" : "#f8f9fa",
            color: viewMode === "browse" ? "white" : "#333",
            border: "2px solid #007bff",
            borderRadius: "8px",
            cursor: "pointer",
            fontSize: "16px",
            fontWeight: "bold",
            transition: "all 0.3s ease",
            flex: "1",
            minWidth: "200px",
          }}
        >
          🔍 Browse by Category
        </button>
        <button
          onClick={() => setViewMode("all")}
          style={{
            padding: "12px 24px",
            backgroundColor: viewMode === "all" ? "#28a745" : "#f8f9fa",
            color: viewMode === "all" ? "white" : "#333",
            border: "2px solid #28a745",
            borderRadius: "8px",
            cursor: "pointer",
            fontSize: "16px",
            fontWeight: "bold",
            transition: "all 0.3s ease",
            flex: "1",
            minWidth: "200px",
          }}
        >
          📚 View All Materials ({allMaterials.length})
        </button>
      </div>

      {/* Navigation Filters - Only show in browse mode */}
      {viewMode === "browse" && (
        <div className="filters">
          <div className="filter-group">
            <label>Class:</label>
            <select
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
            >
              <option value="">Select Class</option>
              {classes.map((cls) => (
                <option key={cls.id} value={cls.id}>
                  {cls.name}
                </option>
              ))}
            </select>
          </div>

          {selectedClass && (
            <div className="filter-group">
              <label>Subject:</label>
              <select
                value={selectedSubject}
                onChange={(e) => setSelectedSubject(e.target.value)}
              >
                <option value="">Select Subject</option>
                {subjects.map((subject) => (
                  <option key={subject.id} value={subject.id}>
                    {subject.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          {selectedSubject && (
            <div className="filter-group">
              <label>Chapter:</label>
              <select
                value={selectedChapter}
                onChange={(e) => setSelectedChapter(e.target.value)}
              >
                <option value="">Select Chapter</option>
                {chapters.map((chapter) => (
                  <option key={chapter.id} value={chapter.id}>
                    {chapter.name}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      )}

      {/* Materials Grid */}
      <div className="materials-section">
        {viewMode === "browse" && loading ? (
          <p>Loading materials...</p>
        ) : currentMaterials.length === 0 ? (
          <div className="empty-state">
            <p>
              {viewMode === "all"
                ? "No materials available yet"
                : !selectedClass
                ? "Please select a class to view materials"
                : !selectedSubject
                ? "Please select a subject"
                : !selectedChapter
                ? "Please select a chapter"
                : "No materials available for selected chapter"}
            </p>
          </div>
        ) : (
          <div className="materials-grid">
            {currentMaterials.map((material) => (
              <div key={material.id} className="material-card">
                <div className="material-info">
                  <h3>{material.name}</h3>
                  <div className="material-meta">
                    <span className="class-badge">{material.className}</span>
                    <span className="subject-badge">
                      {material.subjectName}
                    </span>
                    {viewMode === "all" && (
                      <span className="chapter-badge">
                        {material.chapterName}
                      </span>
                    )}
                  </div>

{/* ✅ ACTION BUTTONS */}
                  <div className="action-buttons">
                    {material.fileExists ? (
                      <>
                        <button
                          onClick={() => handleOpen(material.id, material.name)}
                          className="open-btn"
                        >
                          👁 Open
                        </button>
                        <button
                          onClick={() => handleDownload(material.id, material.name)}
                          className="download-btn"
                        >
                          📥 Download
                        </button>
                      </>
                    ) : (
                      <div className="file-missing">
                        <span className="missing-indicator">❌ File Missing</span>
                        <small className="missing-text">Contact administrator</small>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ✅ PDF VIEWER MODAL */}
      {viewingMaterial && (
        <div className="modal-overlay" onClick={() => setViewingMaterial(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{viewingMaterial.name}</h3>
              <button
                className="close-btn"
                onClick={() => setViewingMaterial(null)}
              >
                ✕
              </button>
            </div>
            <div className="pdf-viewer">
              <iframe
                src={viewingMaterial.url}
                width="100%"
                height="600px"
                title={viewingMaterial.name}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EbookMaterials;