// components/government/EbookManagement.js
import React, { useState, useEffect } from "react";
import "./EbookManagement.css";

const EbookManagement = () => {
  const [activeSection, setActiveSection] = useState("upload");
  const [formData, setFormData] = useState({
    className: "class-10",
    subjectName: "",
    chapterName: "",
    pdfFile: null,
  });

  const [uploadedMaterials, setUploadedMaterials] = useState([]);
  const [loading, setLoading] = useState(false);

  // ========= FETCH ALL EBOOK MATERIAL =========
  const fetchUploadedMaterials = async () => {
    setLoading(true);
    try {
      const response = await fetch("https://carrier-1-9qft.onrender.com/api/ebooks/");
      const result = await response.json();

      if (response.ok) {
        setUploadedMaterials(result.data || []);
      }
    } catch (error) {
      console.error("Error fetching materials:", error);
    }
    setLoading(false);
  };

  // Load materials when activeSection = "show"
  useEffect(() => {
    if (activeSection === "show") {
      fetchUploadedMaterials();
    }
  }, [activeSection]);

  // ========= HANDLE CHANGE =========
  const handleChange = (e) => {
    const { name, value, files } = e.target;

    if (name === "pdfFile") {
      setFormData({ ...formData, pdfFile: files[0] });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  // ========= UPLOAD EBOOK =========
  const handleSubmit = async (e) => {
    e.preventDefault();

    const governmentToken = localStorage.getItem("governmentToken");
    const formDataToSend = new FormData();

    formDataToSend.append("className", formData.className);
    formDataToSend.append("subjectName", formData.subjectName);
    formDataToSend.append("chapterName", formData.chapterName);
    formDataToSend.append("pdf", formData.pdfFile);

    try {
      const response = await fetch("https://carrier-1-9qft.onrender.com/api/ebooks/upload", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${governmentToken}`,
        },
        body: formDataToSend,
      });

      const result = await response.json();

      if (response.ok) {
        alert("📚 Ebook uploaded successfully!");

        // Reset form
        setFormData({
          className: "class-10",
          subjectName: "",
          chapterName: "",
          pdfFile: null,
        });

        fetchUploadedMaterials();
      } else {
        alert("Upload failed: " + result.message);
      }
    } catch (err) {
      alert("Upload failed");
      console.error(err);
    }
  };

  // ========= DELETE MATERIAL =========
  const handleDeleteMaterial = async (materialId) => {
    if (!window.confirm("Are you sure you want to delete this material?")) return;

    try {
      const governmentToken = localStorage.getItem("governmentToken");

      const response = await fetch(
        `https://carrier-1-9qft.onrender.com/api/ebooks/delete/${materialId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${governmentToken}`,
          },
        }
      );

      const result = await response.json();

      if (response.ok) {
        alert("Material deleted successfully!");
        fetchUploadedMaterials();
      } else {
        alert("Delete failed: " + result.message);
      }
    } catch (error) {
      console.error("Delete error:", error);
      alert("Delete failed");
    }
  };

  return (
    <div className="page-container">
      <h1>📚 Ebook Management</h1>
      <p>Manage educational materials for students</p>

      {/* SECTION BUTTONS */}
      <div className="navigation-buttons">
        <button
          onClick={() => setActiveSection("upload")}
          className={activeSection === "upload" ? "btn-active blue" : "btn"}
        >
          📤 Upload Ebook
        </button>

        <button
          onClick={() => setActiveSection("show")}
          className={activeSection === "show" ? "btn-active green" : "btn"}
        >
          📚 Show Ebook Material
        </button>
      </div>

      {/* ========== UPLOAD SECTION ========== */}
      {activeSection === "upload" && (
        <div className="upload-form">
          <h3>Upload New Ebook</h3>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Class</label>
              <select name="className" value={formData.className} onChange={handleChange}>
                <option value="class-10">Class 10</option>
                <option value="class-9">Class 9</option>
                <option value="class-11">Class 11</option>
                <option value="class-12">Class 12</option>
              </select>
            </div>

            <div className="form-group">
              <label>Subject</label>
              <input
                type="text"
                name="subjectName"
                value={formData.subjectName}
                placeholder="Eg: Science"
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Chapter Name</label>
              <input
                type="text"
                name="chapterName"
                value={formData.chapterName}
                placeholder="Eg: Chemical Reactions"
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>PDF File</label>
              <input type="file" name="pdfFile" accept=".pdf" onChange={handleChange} required />
            </div>

            <button type="submit" className="submit-btn">
              Upload Ebook
            </button>
          </form>
        </div>
      )}

      {/* ========== SHOW SECTION ========== */}
      {activeSection === "show" && (
        <div className="show-section">
          <h3>All Uploaded Materials</h3>

          {loading ? (
            <p>Loading...</p>
          ) : uploadedMaterials.length === 0 ? (
            <p>No materials uploaded.</p>
          ) : (
            <div className="materials-grid">
              {uploadedMaterials.map((material) => (
                <div key={material._id} className="material-card">
                  <h4>{material.chapterName}</h4>

                  <span className="badge">{material.className}</span>
                  <span className="subject">{material.subjectName}</span>

                  <div className="actions">
                    <a
                      href={`http://localhost:8000/api/ebooks/download/${material._id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="view-btn"
                    >
                      📥 View PDF
                    </a>

                    <button
                      onClick={() => handleDeleteMaterial(material._id)}
                      className="delete-btn"
                    >
                      🗑 Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default EbookManagement;