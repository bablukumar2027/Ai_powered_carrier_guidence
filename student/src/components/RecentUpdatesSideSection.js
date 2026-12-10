import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "./RecentUpdatesSideSection.css";

const iconForType = (type) => {
  switch (type) {
    case "ebook": return "📘";
    case "pdf": return "📄";
    case "scholarship": return "🎓";
    case "exam": return "📝";
    case "ngo": return "🤝";
    case "roadmap": return "🧭";
    case "college": return "🏫";
    default: return "🔔";
  }
};

function timeAgo(dateStr) {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  const diff = Date.now() - d.getTime();
  const seconds = Math.floor(diff / 1000);
  if (seconds < 60) return `${seconds}s`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h`;
  const days = Math.floor(hours / 24);
  return `${days}d`;
}

export default function RecentUpdatesSideSection({ limit = 8 }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    setLoading(true);

    fetch("https://carrier-1-9qft.onrender.com/api/notifications?limit=10&page=1")
      .then((r) => r.json())
      .then((data) => {
        if (!mounted) return;
        if (data && Array.isArray(data.data)) {
          const uniqueItems = Array.from(
            new Map(data.data.map((it) => [it._id, it])).values()
          );
          setItems(uniqueItems);
        } else {
          setItems([]);
        }
      })
      .catch(() => setItems([]))
      .finally(() => mounted && setLoading(false));

    return () => {
      mounted = false;
    };
  }, [limit]);

  return (
    <div className="recent-wrapper">
      
      <div className="recent-header">
        <h4>📢 Recent Updates</h4>
        <Link to="/notifications" className="recent-view-all">
          View all
        </Link>
      </div>

      <div className="recent-scroll">
        {loading ? (
          <div className="recent-empty">Loading...</div>
        ) : items.length === 0 ? (
          <div className="recent-empty">No recent updates</div>
        ) : (
          <ul className="recent-list">
            {items.map((it) => (
              <li key={it._id} className="recent-item">
                
                <div className="recent-icon">{iconForType(it.type)}</div>

                <div className="recent-content">
                  {it.link?.startsWith("http") ? (
                    <a href={it.link} target="_blank" rel="noreferrer" className="recent-title">
                      {it.title}
                    </a>
                  ) : (
                    <Link to={it.link} className="recent-title">{it.title}</Link>
                  )}
                  <div className="recent-message">
                    {it.message || ""}
                  </div>
                </div>

                <div className="recent-time">{timeAgo(it.createdAt)}</div>

              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
