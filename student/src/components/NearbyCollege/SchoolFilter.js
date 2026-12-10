import React, { useState, useEffect, useMemo, useCallback } from "react";
import "./school-finder.css";

export default function SchoolFinder() {
const API = "https://carrier-1-9qft.onrender.com/api/schools";
  
  const [states, setStates] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [categories, setCategories] = useState([]);

  const [state, setState] = useState("");
  const [district, setDistrict] = useState("");
  const [category, setCategory] = useState("All Categories");

  const [schools, setSchools] = useState([]);
  const [filteredSchools, setFilteredSchools] = useState([]);
  const [totalSchools, setTotalSchools] = useState(0);
  const [loading, setLoading] = useState(true);
  const [searchPerformed, setSearchPerformed] = useState(false);
  const [error, setError] = useState("");
  const [showAllSchools, setShowAllSchools] = useState(true);
  const [visibleCount, setVisibleCount] = useState(9);

  const CATEGORY_LIST = [
    "All Categories",
    "Primary",
    "Primary with Middle", 
    "Middle",
    "Secondary",
    "Higher Secondary",
    "Senior Secondary"
  ];

  // Category colors
  const getCategoryColor = (cat) => {
    const colors = {
      "All Categories": "#4f46e5",
      "Primary": "#dc2626",
      "Primary with Middle": "#2563eb",
      "Middle": "#059669",
      "Secondary": "#d97706",
      "Higher Secondary": "#9333ea",
      "Senior Secondary": "#0891b2",
      default: "#6b7280",
    };
    return colors[cat] || colors.default;
  };

  // Load initial data
  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    setLoading(true);
    try {
      // Load states
      const statesRes = await fetch(`${API}/states`);
      if (!statesRes.ok) throw new Error('Failed to load states');
      const statesData = await statesRes.json();
      setStates(statesData);

      // Load total count
      const countRes = await fetch(`${API}/count`);
      if (!countRes.ok) throw new Error('Failed to load counts');
      const countData = await countRes.json();
      setTotalSchools(countData.totalSchools);

      // Load all schools initially
      const schoolsRes = await fetch(`${API}/all?limit=1000`);
      if (!schoolsRes.ok) throw new Error('Failed to load schools');
      const schoolsData = await schoolsRes.json();
      const allSchools = schoolsData.schools || schoolsData;
      setSchools(allSchools);
      setFilteredSchools(allSchools);
      
    } catch (err) {
      console.error("Error loading initial data:", err);
      setError("Failed to load initial data. Please check server connection.");
    } finally {
      setLoading(false);
    }
  };

  // Load districts when state changes
  useEffect(() => {
    if (state) {
      setLoading(true);
      fetch(`${API}/districts/${encodeURIComponent(state)}`)
        .then((res) => {
          if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
          return res.json();
        })
        .then((data) => {
          if (Array.isArray(data)) {
            setDistricts(data);
          } else {
            setError("Invalid districts data received");
          }
          setLoading(false);
        })
        .catch((err) => {
          console.error("Error fetching districts:", err);
          setError("Failed to load districts");
          setLoading(false);
        });
    } else {
      setDistricts([]);
      setDistrict("");
    }
  }, [state]);

  // Load categories when district changes
  useEffect(() => {
    if (district && state) {
      setLoading(true);
      fetch(`${API}/categories/${encodeURIComponent(district)}`)
        .then((res) => {
          if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
          return res.json();
        })
        .then((data) => {
          if (Array.isArray(data)) {
            setCategories(["All Categories", ...data]);
          } else {
            setError("Invalid categories data received");
          }
          setLoading(false);
        })
        .catch((err) => {
          console.error("Error fetching categories:", err);
          setError("Failed to load categories");
          setLoading(false);
        });
    } else {
      setCategories(CATEGORY_LIST);
    }
  }, [district, state]);

  // Apply filters whenever state, district, or category changes
  useEffect(() => {
    applyFilters();
  }, [state, district, category, schools]);

  // Filter function
  const applyFilters = useCallback(() => {
    let result = [...schools];

    // 1. State Filter (only if state is selected)
    if (state && state !== "-- All States --") {
      result = result.filter((s) => s.state === state);
    }

    // 2. District Filter (only if district is selected)
    if (district && district !== "-- All Districts --") {
      result = result.filter((s) => s.district === district);
    }

    // 3. Category Filter
    if (category !== "All Categories") {
      result = result.filter((s) => s.category === category);
    }

    setFilteredSchools(result);
    setVisibleCount(9);
    setSearchPerformed(state || district || category !== "All Categories");
    setShowAllSchools(!state && !district && category === "All Categories");
  }, [state, district, category, schools]);

  // Manual search function
  const handleManualSearch = () => {
    if (!state && !district && category === "All Categories") {
      // Show all schools
      setSearchPerformed(false);
      setShowAllSchools(true);
      setFilteredSchools(schools);
      return;
    }
    applyFilters();
  };

  // Show all schools
  const handleShowAllSchools = () => {
    setState("");
    setDistrict("");
    setCategory("All Categories");
    setSearchPerformed(false);
    setShowAllSchools(true);
    setError("");
    setFilteredSchools(schools);
    setVisibleCount(9);
  };

  // Reset all filters
  const resetFilters = () => {
    setState("");
    setDistrict("");
    setCategory("All Categories");
    setSearchPerformed(false);
    setShowAllSchools(true);
    setError("");
    setFilteredSchools(schools);
    setVisibleCount(9);
  };

  // Load more schools
  const handleSeeMore = () => {
    setVisibleCount((prev) => prev + 9);
  };

  // SchoolCard component
  const SchoolCard = ({ school }) => {
    return (
      <div className="school-card fade-in">
        <div className="card-header">
          <span
            className="category-badge"
            style={{
              backgroundColor: getCategoryColor(school.category),
              color: "white",
            }}
          >
            {school.category || "N/A"}
          </span>
        </div>
        
        <div className="school-icon">🏫</div>
        
        <h3 className="school-card-header">{school.name || "School Name Not Available"}</h3>
        
        <div className="school-card-content">
          <div className="school-location">
            <span className="location-icon">📍</span>
            {school.district}, {school.state}
          </div>
          
          <div className="school-classes">
            <span className="classes-icon">📚</span>
            Classes: {school.minClass} – {school.maxClass}
          </div>
          
          <div className="school-info-grid">
            {school.location && (
              <div className="info-item">
                <span className="info-label">Location:</span>
                <span className="info-value">{school.location}</span>
              </div>
            )}

            {school.medium && (
              <div className="info-item">
                <span className="info-label">Medium:</span>
                <span className="info-value">{school.medium}</span>
              </div>
            )}

            {school.type && (
              <div className="info-item">
                <span className="info-label">Type:</span>
                <span className="info-value">{school.type}</span>
              </div>
            )}
          </div>

          {school.notes && (
            <div className="school-notes">
              <p className="notes-text">
                <strong>Notes:</strong> {school.notes}
              </p>
            </div>
          )}
        </div>
      </div>
    );
  };

  // Get visible schools
  const schoolsToDisplay = useMemo(
    () => filteredSchools.slice(0, visibleCount),
    [filteredSchools, visibleCount]
  );

  // SchoolList component
  const SchoolList = () => {
    if (loading) {
      return (
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p className="loading-text">Loading schools...</p>
        </div>
      );
    }

    if (error && searchPerformed) {
      return (
        <div className="no-results-container">
          <div className="no-results-icon">⚠️</div>
          <p className="no-results-message">{error}</p>
          <button 
            className="view-details-btn"
            onClick={handleManualSearch}
            style={{ marginTop: "10px" }}
          >
            Retry Search
          </button>
        </div>
      );
    }

    if (filteredSchools.length === 0 && searchPerformed && !error) {
      return (
        <div className="no-results-container">
          <div className="no-results-icon">😞</div>
          <p className="no-results-message">No schools found matching your criteria</p>
          <p className="no-results-suggestion">Try adjusting your filters</p>
          <button 
            className="view-details-btn"
            onClick={handleShowAllSchools}
            style={{ marginTop: "10px" }}
          >
            Show All Schools
          </button>
        </div>
      );
    }

    return (
      <>
        <div className="school-grid">
          {schoolsToDisplay.map((school, index) => (
            <SchoolCard key={school._id || school.id || `school-${index}`} school={school} />
          ))}
        </div>
        
        {/* LOAD MORE BUTTON */}
        {filteredSchools.length > schoolsToDisplay.length && (
          <div className="see-more-section">
            <button className="see-more-button" onClick={handleSeeMore}>
              Load More ({filteredSchools.length - schoolsToDisplay.length} remaining)
            </button>
          </div>
        )}
      </>
    );
  };

  return (
    <div className="filter-wrapper">
      <div className="header-section">
        <h2 className="main-heading">
          <span role="img" aria-label="school">🏫</span> School Finder
        </h2>
        <div className="total-count-badge">
          Total Schools: <span className="count-number">{totalSchools}</span>
        </div>
      </div>

      <p className="sub-heading">Find schools by location and category</p>

      {/* FILTERS SECTION */}
      <div className="filters-container">
        {/* STATE + DISTRICT FILTER */}
        <div className="location-filter-section">
          <h3 className="filter-section-title">Location Filter</h3>
          <div className="filter-sections">
            <div className="form-field">
              <label>State</label>
              <select
                className="dropdown"
                value={state}
                onChange={(e) => setState(e.target.value)}
              >
                <option value="">-- All States --</option>
                {states.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label>District</label>
              <select
                className="dropdown"
                value={district}
                disabled={!state}
                onChange={(e) => setDistrict(e.target.value)}
              >
                <option value="">-- All Districts --</option>
                {districts.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* CATEGORY FILTER */}
        <div className="category-filter-section">
          <h3 className="filter-section-title">School Category</h3>
          <div className="category-buttons">
            {categories.map((cat) => (
              <button
                key={cat}
                className={`cat-btn ${category === cat ? "active" : ""}`}
                onClick={() => setCategory(cat)}
                style={{
                  backgroundColor: category === cat ? getCategoryColor(cat) : "#f3f4f6",
                  color: category === cat ? "white" : "#374151",
                  borderColor: getCategoryColor(cat)
                }}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ACTION BUTTONS */}
      <div className="action-buttons">
        <button 
          className="action-btn reset-btn"
          onClick={resetFilters}
        >
          🔄 Reset All
        </button>
        
        <button 
          className="action-btn show-all-btn"
          onClick={handleShowAllSchools}
          disabled={showAllSchools}
        >
          👁️ Show All Schools
        </button>
        
        <button 
          className="action-btn search-btn"
          onClick={handleManualSearch}
        >
          🔍 Search Schools
        </button>
      </div>

      {/* ERROR MESSAGE */}
      {error && !loading && (
        <div className="error-message">
          ⚠️ {error}
        </div>
      )}

      <hr className="divider" />

      {/* RESULTS HEADER */}
      <div className="results-header">
        <h3 className="results-heading">
          {showAllSchools ? "All Schools" : "Search Results"} 
          <span className="results-count"> ({filteredSchools.length} {filteredSchools.length === 1 ? 'School' : 'Schools'})</span>
        </h3>
        {searchPerformed && filteredSchools.length > 0 && (
          <div className="active-filters">
            {state && <span className="filter-tag">State: {state}</span>}
            {district && <span className="filter-tag">District: {district}</span>}
            {category !== "All Categories" && <span className="filter-tag">Category: {category}</span>}
          </div>
        )}
      </div>

      {/* SCHOOLS LIST */}
      <SchoolList />
    </div>
  );
}