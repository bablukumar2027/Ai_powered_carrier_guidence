import React, { useState, useEffect, useMemo } from "react";
import "./GovScholarship.css";

const Scholarship = () => {
  const [selectedFilter, setSelectedFilter] = useState("all");
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [scholarships, setScholarships] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [editModalOpen, setEditModalOpen] = useState(false);
  const [currentScholarship, setCurrentScholarship] = useState(null);

  // Filter options (from first code)
  const filterOptions = [
    { value: "all", label: "All J&K Scholarships" },
    { value: "girls", label: "Girls Only" },
    { value: "general", label: "General Category" },
    { value: "sc", label: "SC Category" },
    { value: "st", label: "ST Category" },
    { value: "ebc", label: "EBC Category" },
    { value: "obc", label: "OBC Category" }
  ];

  // Fetch scholarships
  useEffect(() => {
    const fetchScholarships = async () => {
      try {
        setLoading(true);
        const res = await fetch("http://localhost:8000/api/scholarships");
        if (!res.ok) throw new Error("Backend error");

        const data = await res.json();

        const formatted = data.map((sch) => ({
          ...sch,
          expiryDate: new Date(sch.expiryDate),
        }));

        setScholarships(formatted);
        setError(null);
      } catch (error) {
        setError("Backend not responding!");
        setScholarships([]);
      } finally {
        setLoading(false);
      }
    };

    fetchScholarships();
  }, []);

  // Filtering logic
  const shouldIncludeScholarship = (scholarship, filter) => {
    if (filter === "all") return true;
    const categories = scholarship.categories || [];
    return categories.includes(filter);
  };

  const filteredAndSortedScholarships = useMemo(() => {
    const today = new Date();
    let filtered = scholarships.filter((s) => s.expiryDate > today);

    if (selectedFilter !== "all") {
      filtered = filtered.filter((s) =>
        shouldIncludeScholarship(s, selectedFilter)
      );
    }

    return filtered.sort((a, b) => a.expiryDate - b.expiryDate);
  }, [scholarships, selectedFilter]);

  const getDaysRemaining = (expiryDate) => {
    const today = new Date();
    const diff = expiryDate - today;
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
  };

  const getUrgencyColor = (days) => {
    if (days <= 15) return "#ff4757";
    if (days <= 30) return "#ffa502";
    if (days <= 60) return "#ffdd59";
    return "#26de81";
  };

  const displayCategories = (categories) => {
    if (!categories) return "NONE";
    return Array.isArray(categories)
      ? categories.map((c) => c.toUpperCase()).join(", ")
      : categories.toUpperCase();
  };

  const handleReset = () => {
    setSelectedFilter("all");
    setIsDropdownOpen(false);
  };

  const handleRefresh = () => {
    window.location.reload();
  };

  // -------- EDIT FORM ----------
  const openEditForm = (sch) => {
    setCurrentScholarship({
      ...sch,
      expiryDate: sch.expiryDate.toISOString().slice(0, 10),
      categories: sch.categories.join(", "),
      eligibility: sch.eligibility.join(", "),
    });
    setEditModalOpen(true);
  };

  const handleUpdateScholarship = async (e) => {
    e.preventDefault();

    const updated = {
      ...currentScholarship,
      categories: currentScholarship.categories
        .split(",")
        .map((c) => c.trim().toLowerCase()),
      eligibility: currentScholarship.eligibility
        .split(",")
        .map((c) => c.trim()),
    };

    try {
      const res = await fetch(
        `http://localhost:8000/api/scholarships/${currentScholarship._id}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(updated),
        }
      );

      if (!res.ok) throw new Error("Update failed");

      setScholarships((prev) =>
        prev.map((s) =>
          s._id === updated._id
            ? { ...updated, expiryDate: new Date(updated.expiryDate) }
            : s
        )
      );

      setEditModalOpen(false);
      alert("Scholarship updated!");
    } catch (error) {
      alert("Error updating scholarship");
    }
  };

  return (
    <div className="scholarship-container">

      <h1 className="main-title">🎓 Jammu & Kashmir Scholarship Portal</h1>

      {/* ----------------------- */}
      {/* FILTER SECTION (from first code) */}
      {/* ----------------------- */}
      <div className="filter-section">
        <div className="filter-dropdown">
          <button
            className="filter-button"
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
          >
            {filterOptions.find((opt) => opt.value === selectedFilter)?.label}
            <span className="dropdown-arrow">▼</span>
          </button>

          {isDropdownOpen && (
            <div className="dropdown-menu">
              {filterOptions.map((option) => (
                <div
                  key={option.value}
                  className="dropdown-item"
                  onClick={() => {
                    setSelectedFilter(option.value);
                    setIsDropdownOpen(false);
                  }}
                >
                  {option.label}
                </div>
              ))}
            </div>
          )}
        </div>

        <button className="reset-button" onClick={handleReset}>🔄 Reset</button>
        <button className="refresh-button" onClick={handleRefresh}>🔃 Refresh</button>
      </div>

      {/* GRID */}
      {!loading && (
        <div className="scholarships-grid">
          {filteredAndSortedScholarships.map((sch, index) => {
            const days = getDaysRemaining(sch.expiryDate);

            return (
              <div
                key={sch._id}
                className="scholarship-card"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="card-header">
                  <h3>{sch.name}</h3>
                  <div
                    className="days-remaining"
                    style={{ backgroundColor: getUrgencyColor(days) }}
                  >
                    {days > 0 ? `${days} days left` : "Expired"}
                  </div>
                </div>

                <p>{sch.description}</p>

                <div className="category-info">
                  <b>Categories:</b> {displayCategories(sch.categories)}
                </div>

                <div className="detail-row">
                  <span>Amount: {sch.amount}</span>
                  <span>Expires: {new Date(sch.expiryDate).toLocaleDateString()}</span>
                </div>

                <div className="card-footer">
                  <button
                    className="apply-button"
                    onClick={() => window.open(sch.website, "_blank")}
                  >
                    🚀 Open
                  </button>

                  <button className="apply-button" onClick={() => openEditForm(sch)}>
                    ✏️ Edit
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* EDIT MODAL */}
      {/* EDIT MODAL */}
{editModalOpen && (
  <div className="modal-overlay">
    <div className="modal-box">
      <h2>✏️ Edit Scholarship</h2>
      
      <form onSubmit={handleUpdateScholarship}>
        <label>Scholarship Name</label>
        <input
          type="text"
          value={currentScholarship.name}
          onChange={(e) =>
            setCurrentScholarship({ ...currentScholarship, name: e.target.value })
          }
          required
        />

        <label>Description</label>
        <textarea
          value={currentScholarship.description}
          onChange={(e) =>
            setCurrentScholarship({
              ...currentScholarship,
              description: e.target.value,
            })
          }
          required
        ></textarea>

        <label>Amount</label>
        <input
          type="text"
          value={currentScholarship.amount}
          onChange={(e) =>
            setCurrentScholarship({
              ...currentScholarship,
              amount: e.target.value,
            })
          }
          required
        />

        <label>Expiry Date</label>
        <input
          type="date"
          value={currentScholarship.expiryDate}
          onChange={(e) =>
            setCurrentScholarship({
              ...currentScholarship,
              expiryDate: e.target.value,
            })
          }
          required
        />

        <label>Categories (comma separated)</label>
        <input
          type="text"
          value={currentScholarship.categories}
          onChange={(e) =>
            setCurrentScholarship({
              ...currentScholarship,
              categories: e.target.value,
            })
          }
          placeholder="e.g., girls, general, sc"
        />

        <label>Eligibility (comma separated)</label>
        <input
          type="text"
          value={currentScholarship.eligibility}
          onChange={(e) =>
            setCurrentScholarship({
              ...currentScholarship,
              eligibility: e.target.value,
            })
          }
          placeholder="e.g., 10th passed, family income, etc."
        />

        <label>Website URL</label>
        <input
          type="url"
          value={currentScholarship.website}
          onChange={(e) =>
            setCurrentScholarship({
              ...currentScholarship,
              website: e.target.value,
            })
          }
          required
        />

        <div className="button-container">
          <button type="submit" className="save-button">
            💾 Save Changes
          </button>
          <button 
            type="button" 
            className="close-button" 
            onClick={() => setEditModalOpen(false)}
          >
            ❌ Cancel
          </button>
        </div>
      </form>
    </div>
  </div>
)}

    </div>
  );
};

export default Scholarship;
