// StressApp.jsx
import React, { useEffect, useState, useRef } from "react";
import "./StressManagement.css";

const API_BASE = process.env.REACT_APP_API_BASE || "https://carrier-1-9qft.onrender.com/api/stress";
const BASE_URL = API_BASE.replace("/api/stress", ""); // http://localhost:5000

function Modal({ visible, title, children, onClose }) {
  if (!visible) return null;
  return (
    <div className="sa-modal-backdrop" onMouseDown={onClose}>
      <div className="sa-modal" onMouseDown={(e) => e.stopPropagation()}>
        <div className="sa-modal-header">
          <h3>{title}</h3>
          <button className="sa-close-btn" onClick={onClose}>×</button>
        </div>
        <div className="sa-modal-body">{children}</div>
      </div>
    </div>
  );
}

function cleanImage(url) {
  if (!url) return null;
  return url.startsWith("http") ? url : `${BASE_URL}${url}`;
}

export default function StressApp() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState("add");
  const [modalSection, setModalSection] = useState("");
  const [editingItem, setEditingItem] = useState(null);

  const [form, setForm] = useState({});
  const [imagePreviewUrl, setImagePreviewUrl] = useState(null);
  const imageFileRef = useRef(null);

  const [activeFilter, setActiveFilter] = useState("all");

  useEffect(() => {
    fetchData();
    return () => {
      if (imagePreviewUrl && typeof imagePreviewUrl === "object") {
        URL.revokeObjectURL(imagePreviewUrl);
      }
    };
  }, []);

  async function fetchData() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(API_BASE);
      const json = await res.json();
      if (!json.success) throw new Error(json.error || "Failed");
      setData(json.data || {});
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function showSuccessAlert() {
    alert("Operation completed successfully!");
  }

  function openAdd(section) {
    setModalSection(section);
    setModalMode("add");
    setEditingItem(null);
    setForm(getEmptyFormForSection(section));
    setImagePreviewUrl(null);
    if (imageFileRef.current) imageFileRef.current.value = null;
    setModalOpen(true);
  }

  function openEdit(section, item) {
    setModalSection(section);
    setModalMode("edit");
    setEditingItem(item);
    setForm(mapItemToForm(section, item));
    setImagePreviewUrl(item?.image || null);
    if (imageFileRef.current) imageFileRef.current.value = null;
    setModalOpen(true);
  }

  function closeModal() {
    setModalOpen(false);
    setForm({});
    setEditingItem(null);
    setImagePreviewUrl(null);
    if (imageFileRef.current) imageFileRef.current.value = null;
  }

  function getEmptyFormForSection(section) {
    switch (section) {
      case "songs":
        return { title: "", artist: "", description: "", url: "", imageFile: null };
      case "podcasts":
        return { title: "", artist: "", description: "", url: "", language: "", imageFile: null };
      case "exercises":
        return { name: "", duration: "", stepsText: "" };
      default:
        return {};
    }
  }

  function mapItemToForm(section, item) {
    switch (section) {
      case "songs":
        return { title: item.title || "", artist: item.artist || "", description: item.description || "", url: item.url || "", imageFile: null };
      case "podcasts":
        return { title: item.title || "", artist: item.artist || "", description: item.description || "", url: item.url || "", language: item.language || "", imageFile: null };
      case "exercises":
        return { name: item.name || "", duration: item.duration || "", stepsText: (item.steps || []).join("\n") };
      default:
        return {};
    }
  }

  function handleFormChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  function handleFileChange(e) {
    const file = e.target.files?.[0];
    setForm((prev) => ({ ...prev, imageFile: file || null }));
    if (file) {
      const blobUrl = URL.createObjectURL(file);
      setImagePreviewUrl(blobUrl);
    } else {
      setImagePreviewUrl(editingItem?.image || null);
    }
  }

  async function submitAdd() {
    try {
      const isMedia = modalSection === "songs" || modalSection === "podcasts";

      const body = isMedia ? new FormData() : JSON.stringify(form);
      if (isMedia) {
        Object.keys(form).forEach(k => {
          if (k !== "imageFile") body.append(k, form[k]);
        });
        if (form.imageFile) body.append("image", form.imageFile);
      }

      const res = await fetch(`${API_BASE}/${modalSection}`, {
        method: "POST",
        body,
        ...(isMedia ? {} : { headers: { "Content-Type": "application/json" } }),
      });

      const json = await res.json();
      if (!json.success) throw new Error(json.error);
      setData(json.data);
      showSuccessAlert();
      closeModal();
    } catch (err) {
      alert(err.message);
    }
  }

  async function submitEdit() {
    if (!editingItem) return;
    try {
      const isMedia = modalSection === "songs" || modalSection === "podcasts";

      const body = isMedia ? new FormData() : JSON.stringify(form);
      if (isMedia) {
        Object.keys(form).forEach(k => {
          if (k !== "imageFile") body.append(k, form[k]);
        });
        if (form.imageFile) body.append("image", form.imageFile);
      }

      const res = await fetch(`${API_BASE}/${modalSection}/${editingItem._id}`, {
        method: "PUT",
        body,
        ...(isMedia ? {} : { headers: { "Content-Type": "application/json" } }),
      });

      const json = await res.json();
      if (!json.success) throw new Error(json.error);
      setData(json.data);
      showSuccessAlert();
      closeModal();
    } catch (err) {
      alert(err.message);
    }
  }

  async function handleDelete(section, item) {
    if (!window.confirm("Are you sure you want to delete this item?")) return;
    try {
      const res = await fetch(`${API_BASE}/${section}/${item._id}`, { method: "DELETE" });
      const json = await res.json();
      if (json.success) {
        setData(json.data);
        showSuccessAlert();
      } else {
        throw new Error(json.error || "Delete failed");
      }
    } catch (err) {
      alert(err.message);
    }
  }

  function renderSongCard(s) {
    const img = cleanImage(s.image);
    
    return (
      <div className="sa-card" key={s._id}>
        <div className="sa-card-image-container">
          {img ? (
            <img src={img} alt={s.title} className="sa-card-image" />
          ) : (
            <div className="sa-card-image-placeholder">
              <i className="sa-icon-music">🎵</i>
            </div>
          )}
          <div className="sa-card-overlay"></div>
          <div className="sa-card-type-badge">
            <span>Song</span>
          </div>
        </div>
        <div className="sa-card-body">
          <h4>{s.title}</h4>
          <p className="sa-sub">{s.artist}</p>
          <p className="sa-description">{s.description}</p>
          {s.url && (
            <a href={s.url} target="_blank" rel="noreferrer" className="sa-play-link">
              <i className="sa-icon-play">▶</i> Play Song
            </a>
          )}
        </div>
        <div className="sa-card-footer">
          <button className="sa-btn sa-btn-sm sa-btn-edit" onClick={() => openEdit("songs", s)}>
            <i>✏️</i> Edit
          </button>
          <button className="sa-btn sa-btn-danger sa-btn-sm" onClick={() => handleDelete("songs", s)}>
            <i>🗑️</i> Delete
          </button>
        </div>
      </div>
    );
  }

  function renderPodcastCard(p) {
    const img = cleanImage(p.image);
    
    return (
      <div className="sa-card" key={p._id}>
        <div className="sa-card-image-container">
          {img ? (
            <img src={img} alt={p.title} className="sa-card-image" />
          ) : (
            <div className="sa-card-image-placeholder">
              <i className="sa-icon-podcast">🎙️</i>
            </div>
          )}
          <div className="sa-card-overlay"></div>
          <div className="sa-card-type-badge">
            <span>Podcast</span>
          </div>
        </div>
        <div className="sa-card-body">
          <h4>{p.title}</h4>
          <p className="sa-sub">{p.artist}</p>
          <p className="sa-description">{p.description}</p>
          <div className="sa-language-tag">
            <span>{p.language || "Not specified"}</span>
          </div>
          {p.url && (
            <a href={p.url} target="_blank" rel="noreferrer" className="sa-play-link">
              <i className="sa-icon-play">▶</i> Listen Now
            </a>
          )}
        </div>
        <div className="sa-card-footer">
          <button className="sa-btn sa-btn-sm sa-btn-edit" onClick={() => openEdit("podcasts", p)}>
            <i>✏️</i> Edit
          </button>
          <button className="sa-btn sa-btn-danger sa-btn-sm" onClick={() => handleDelete("podcasts", p)}>
            <i>🗑️</i> Delete
          </button>
        </div>
      </div>
    );
  }

  function renderExerciseCard(ex) {
    return (
      <div className="sa-card ex-card" key={ex._id}>
        <div className="sa-card-icon-header">
          <i className="sa-icon-exercise">💪</i>
          <div className="sa-card-type-badge">
            <span>Exercise</span>
          </div>
        </div>
        <div className="sa-card-body">
          <h4>{ex.name}</h4>
          <div className="sa-duration-badge">
            <i className="sa-icon-clock">⏱️</i> {ex.duration}
          </div>
          {ex.steps && ex.steps.length > 0 && (
            <div className="sa-steps">
              <strong>Steps:</strong>
              <ol>
                {ex.steps.map((step, index) => (
                  <li key={index}>{step}</li>
                ))}
              </ol>
            </div>
          )}
        </div>
        <div className="sa-card-footer">
          <button className="sa-btn sa-btn-sm sa-btn-edit" onClick={() => openEdit("exercises", ex)}>
            <i>✏️</i> Edit
          </button>
          <button className="sa-btn sa-btn-danger sa-btn-sm" onClick={() => handleDelete("exercises", ex)}>
            <i>🗑️</i> Delete
          </button>
        </div>
      </div>
    );
  }

  const filteredData = {
    songs: activeFilter === "all" || activeFilter === "songs" ? data?.songs : [],
    podcasts: activeFilter === "all" || activeFilter === "podcasts" ? data?.podcasts : [],
    exercises: activeFilter === "all" || activeFilter === "exercises" ? data?.exercises : []
  };

  if (loading) return (
    <div className="sa-loading-container">
      <div className="sa-spinner"></div>
      <p>Loading Stress Resources...</p>
    </div>
  );
  
  if (error) return (
    <div className="sa-error-container">
      <i className="sa-icon-error">⚠️</i>
      <p>{error}</p>
      <button className="sa-btn sa-btn-primary" onClick={fetchData}>Retry</button>
    </div>
  );

  return (
    <div className="sa-container">
      <div className="sa-header">
        <div className="sa-header-content">
          <h1>🌿 Serenity Space</h1>
          <p>Your personal sanctuary for stress relief and mental wellness</p>
        </div>
      </div>

      {/* Filter Buttons */}
      <div className="sa-filter-tabs">
        <button 
          className={`sa-filter-btn ${activeFilter === "all" ? "active" : ""}`}
          onClick={() => setActiveFilter("all")}
        >
          <i>🌈</i> All Resources
        </button>
        <button 
          className={`sa-filter-btn ${activeFilter === "songs" ? "active" : ""}`}
          onClick={() => setActiveFilter("songs")}
        >
          <i>🎵</i> Relaxing Music
        </button>
        <button 
          className={`sa-filter-btn ${activeFilter === "podcasts" ? "active" : ""}`}
          onClick={() => setActiveFilter("podcasts")}
        >
          <i>🎙️</i> Mindfulness Podcasts
        </button>
        <button 
          className={`sa-filter-btn ${activeFilter === "exercises" ? "active" : ""}`}
          onClick={() => setActiveFilter("exercises")}
        >
          <i>💆</i> Wellness Exercises
        </button>
      </div>

      {/* Songs Section */}
      {(activeFilter === "all" || activeFilter === "songs") && (
        <section className="sa-section">
          <div className="sa-section-head">
            <div className="sa-section-title">
              <div className="sa-section-icon-wrapper">
                <i className="sa-section-icon">🎵</i>
              </div>
              <div>
                <h2>Relaxing Melodies</h2>
                <p className="sa-section-subtitle">Soothing music to calm your mind</p>
              </div>
            </div>
            <button className="sa-btn sa-btn-primary" onClick={() => openAdd("songs")}>
              <i>+</i> Add Song
            </button>
          </div>
          <div className="sa-grid">
            {filteredData.songs?.length > 0 ? (
              filteredData.songs.map(renderSongCard)
            ) : (
              <div className="sa-empty-state">
                <i>🎵</i>
                <h3>No songs yet</h3>
                <p>Add your first relaxing song to get started</p>
                <button className="sa-btn sa-btn-primary" onClick={() => openAdd("songs")}>
                  Add Your First Song
                </button>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Podcasts Section */}
      {(activeFilter === "all" || activeFilter === "podcasts") && (
        <section className="sa-section">
          <div className="sa-section-head">
            <div className="sa-section-title">
              <div className="sa-section-icon-wrapper">
                <i className="sa-section-icon">🎙️</i>
              </div>
              <div>
                <h2>Mindful Listening</h2>
                <p className="sa-section-subtitle">Podcasts for mental clarity and peace</p>
              </div>
            </div>
            <button className="sa-btn sa-btn-primary" onClick={() => openAdd("podcasts")}>
              <i>+</i> Add Podcast
            </button>
          </div>
          <div className="sa-grid">
            {filteredData.podcasts?.length > 0 ? (
              filteredData.podcasts.map(renderPodcastCard)
            ) : (
              <div className="sa-empty-state">
                <i>🎙️</i>
                <h3>No podcasts yet</h3>
                <p>Add your first mindfulness podcast</p>
                <button className="sa-btn sa-btn-primary" onClick={() => openAdd("podcasts")}>
                  Add Your First Podcast
                </button>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Exercises Section */}
      {(activeFilter === "all" || activeFilter === "exercises") && (
        <section className="sa-section">
          <div className="sa-section-head">
            <div className="sa-section-title">
              <div className="sa-section-icon-wrapper">
                <i className="sa-section-icon">💆</i>
              </div>
              <div>
                <h2>Wellness Practices</h2>
                <p className="sa-section-subtitle">Exercises to relieve stress and tension</p>
              </div>
            </div>
            <button className="sa-btn sa-btn-primary" onClick={() => openAdd("exercises")}>
              <i>+</i> Add Exercise
            </button>
          </div>
          <div className="sa-grid">
            {filteredData.exercises?.length > 0 ? (
              filteredData.exercises.map(renderExerciseCard)
            ) : (
              <div className="sa-empty-state">
                <i>💆</i>
                <h3>No exercises yet</h3>
                <p>Create your first stress-relief exercise</p>
                <button className="sa-btn sa-btn-primary" onClick={() => openAdd("exercises")}>
                  Add Your First Exercise
                </button>
              </div>
            )}
          </div>
        </section>
      )}

      <Modal
        visible={modalOpen}
        title={(modalMode === "add" ? "Add " : "Edit ") + modalSection}
        onClose={closeModal}
      >
        <div className="sa-form">
          {modalSection === "songs" && (
            <>
              <div className="sa-form-group">
                <label>Song Title *</label>
                <input name="title" placeholder="Enter song title" value={form.title} onChange={handleFormChange} />
              </div>
              <div className="sa-form-group">
                <label>Artist *</label>
                <input name="artist" placeholder="Enter artist name" value={form.artist} onChange={handleFormChange} />
              </div>
              <div className="sa-form-group">
                <label>Description</label>
                <textarea name="description" placeholder="Describe this song..." value={form.description} onChange={handleFormChange} />
              </div>
              <div className="sa-form-group">
                <label>URL</label>
                <input name="url" placeholder="https://example.com/song" value={form.url} onChange={handleFormChange} />
              </div>
              <div className="sa-form-group">
                <label>Cover Image</label>
                <div className="sa-file-upload">
                  <input ref={imageFileRef} type="file" accept="image/*" onChange={handleFileChange} />
                  <span>Choose Image</span>
                </div>
                {imagePreviewUrl && (
                  <div className="sa-image-preview">
                    <img src={imagePreviewUrl} alt="preview" />
                  </div>
                )}
              </div>
            </>
          )}

          {modalSection === "podcasts" && (
            <>
              <div className="sa-form-group">
                <label>Podcast Title *</label>
                <input name="title" placeholder="Enter podcast title" value={form.title} onChange={handleFormChange} />
              </div>
              <div className="sa-form-group">
                <label>Host/Artist *</label>
                <input name="artist" placeholder="Enter host name" value={form.artist} onChange={handleFormChange} />
              </div>
              <div className="sa-form-group">
                <label>Description</label>
                <textarea name="description" placeholder="Describe this podcast..." value={form.description} onChange={handleFormChange} />
              </div>
              <div className="sa-form-group">
                <label>URL</label>
                <input name="url" placeholder="https://example.com/podcast" value={form.url} onChange={handleFormChange} />
              </div>
              <div className="sa-form-group">
                <label>Language</label>
                <input name="language" placeholder="English, Hindi, etc." value={form.language} onChange={handleFormChange} />
              </div>
              <div className="sa-form-group">
                <label>Cover Image</label>
                <div className="sa-file-upload">
                  <input ref={imageFileRef} type="file" accept="image/*" onChange={handleFileChange} />
                  <span>Choose Image</span>
                </div>
                {imagePreviewUrl && (
                  <div className="sa-image-preview">
                    <img src={imagePreviewUrl} alt="preview" />
                  </div>
                )}
              </div>
            </>
          )}

          {modalSection === "exercises" && (
            <>
              <div className="sa-form-group">
                <label>Exercise Name *</label>
                <input name="name" placeholder="Enter exercise name" value={form.name} onChange={handleFormChange} />
              </div>
              <div className="sa-form-group">
                <label>Duration *</label>
                <input name="duration" placeholder="e.g., 10 minutes, 5 reps" value={form.duration} onChange={handleFormChange} />
              </div>
              <div className="sa-form-group">
                <label>Steps (one per line) *</label>
                <textarea name="stepsText" placeholder="Enter each step on a new line..." value={form.stepsText} onChange={handleFormChange} />
              </div>
            </>
          )}

          <div className="sa-modal-actions">
            <button className="sa-btn sa-btn-outline" onClick={closeModal}>Cancel</button>
            {modalMode === "add" ? (
              <button className="sa-btn sa-btn-primary" onClick={submitAdd}>
                <i>+</i> Add {modalSection.slice(0, -1)}
              </button>
            ) : (
              <button className="sa-btn sa-btn-primary" onClick={submitEdit}>
                <i>💾</i> Save Changes
              </button>
            )}
          </div>
        </div>
      </Modal>
    </div>
  );
}