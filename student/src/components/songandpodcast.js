import React, { useEffect, useState } from "react";
import "./songandpodcast.css";

const API_BASE = process.env.REACT_APP_API_BASE || "https://carrier-1-9qft.onrender.com/api/stress";
const BASE_URL = process.env.REACT_APP_BASE_URL || "https://carrier-1-9qft.onrender.com";

export default function StressResourcesView() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeFilter, setActiveFilter] = useState("songs");

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(API_BASE);
      if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
      const json = await res.json();
      if (!json.success) throw new Error(json.error || "Failed to load data");
      setData(json.data || {});
    } catch (err) {
      setError(err.message);
      console.error("Fetch error:", err);
    } finally {
      setLoading(false);
    }
  }

  function cleanImage(url) {
    if (!url) return null;
    // If it's already a full URL, return as is
    if (url.startsWith("http")) return url;
    // If it starts with /uploads, prepend BASE_URL
    if (url.startsWith("/uploads")) return `${BASE_URL}${url}`;
    // For any other cases, prepend BASE_URL
    return `${BASE_URL}${url}`;
  }

  // ===== Quote Card =====
  function QuoteCard({ quote }) {
    return (
      <div className="srv-card quote">
        <div className="srv-card-content">
          <p className="srv-quote-text">"{quote.text}"</p>
          <p className="srv-quote-author">— {quote.author || "Unknown"}</p>
        </div>
      </div>
    );
  }

  // ===== Song Card with Background Image =====
  function SongCard({ song }) {
    const img = cleanImage(song.image);

    return (
      <div className="srv-card media-card song-card">
        <div 
          className="srv-media-image"
          style={{ 
            backgroundImage: img ? `url(${img})` : "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
            backgroundSize: 'cover',
            backgroundPosition: 'center'
          }}
        >
          {!img && <div className="srv-no-image">🎵</div>}
        </div>
        <div className="srv-overlay">
          <div className="srv-media-content">
            <h4>{song.title}</h4>
            <p>{song.artist}</p>
            {song.url && (
              <a href={song.url} target="_blank" rel="noopener noreferrer" className="srv-media-link">
                🎧 Listen Now
              </a>
            )}
          </div>
        </div>
        <span className="srv-badge">🎵 Song</span>
      </div>
    );
  }

  // ===== Podcast Card with Background Image =====
  function PodcastCard({ podcast }) {
    const img = cleanImage(podcast.image);

    return (
      <div className="srv-card media-card podcast-card">
        <div 
          className="srv-media-image"
          style={{ 
            backgroundImage: img ? `url(${img})` : "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)",
            backgroundSize: 'cover',
            backgroundPosition: 'center'
          }}
        >
          {!img && <div className="srv-no-image">🎙️</div>}
        </div>
        <div className="srv-overlay">
          <div className="srv-media-content">
            <h4>{podcast.title}</h4>
            <p>{podcast.artist}</p>
            {podcast.language && <small className="srv-language">🌐 {podcast.language}</small>}
            {podcast.url && (
              <a href={podcast.url} target="_blank" rel="noopener noreferrer" className="srv-media-link">
                🔊 Listen Now
              </a>
            )}
          </div>
        </div>
        <span className="srv-badge">🎙️ Podcast</span>
      </div>
    );
  }

  // ===== Exercise Card =====
  function ExerciseCard({ exercise }) {
    return (
      <div className="srv-card exercise-card">
        <div className="srv-card-content">
          <div className="srv-exercise-header">
            <h4>{exercise.name}</h4>
            {exercise.duration && (
              <span className="srv-duration">⏱️ {exercise.duration}</span>
            )}
          </div>
          {exercise.steps?.length > 0 && (
            <ol className="srv-steps">
              {exercise.steps.map((s, i) => <li key={i}>{s}</li>)}
            </ol>
          )}
        </div>
      </div>
    );
  }

  // ========== Filtering Logic ==========
  function renderCards() {
    if (!data) return null;

    const cards = [];

    if (activeFilter === "songs" && data.songs) {
      data.songs.forEach((s, i) => cards.push(<SongCard key={`s${i}`} song={s} />));
    }

    if (activeFilter === "podcasts" && data.podcasts) {
      data.podcasts.forEach((p, i) => cards.push(<PodcastCard key={`p${i}`} podcast={p} />));
    }

    if (activeFilter === "exercises" && data.exercises) {
      data.exercises.forEach((e, i) => cards.push(<ExerciseCard key={`e${i}`} exercise={e} />));
    }

    if (cards.length === 0) {
      return (
        <div className="srv-empty">
          <p>No {activeFilter} available</p>
        </div>
      );
    }
    return <div className="srv-grid">{cards}</div>;
  }

  if (loading) return <div className="srv-loading">Loading stress relief resources...</div>;
  if (error) return <div className="srv-error">Error: {error}</div>;

  return (
    <div className="srv-container">
      <div className="srv-header">
        <h1>🌿 Stress Relief Resources</h1>
        <p>Discover calming songs, podcasts, and exercises to reduce stress</p>
      </div>

      <div className="srv-filters">
        {[
          { key: "songs", label: "🎵 Music", icon: "🎵" },
          { key: "podcasts", label: "🎙️ Podcasts", icon: "🎙️" },
          { key: "exercises", label: "💪 Exercises", icon: "💪" }
        ].map((filter) => (
          <button 
            key={filter.key}
            className={`srv-filter-btn ${activeFilter === filter.key ? "active" : ""}`}
            onClick={() => setActiveFilter(filter.key)}
          >
            <span className="srv-filter-icon">{filter.icon}</span>
            {filter.label}
          </button>
        ))}
      </div>

      {renderCards()}
    </div>
  );
}
