import React, { useState, useEffect } from "react";
import { Calendar } from "lucide-react";
import CalendarPopup from "./CalendarPopup";
import "./Header.css";
import BannerImage from "./BannerImage";

export const Header = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isTransparent, setIsTransparent] = useState(true);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [showCalendar, setShowCalendar] = useState(false); // NEW

  // Detect scroll
  useEffect(() => {
    const handleScroll = () => {
      setIsTransparent(window.scrollY <= 40);

      const scrollTop = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const progress = (scrollTop / docHeight) * 100;

      setScrollProgress(progress);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleScrollTo = (sectionId) => {
    const section = document.getElementById(sectionId);
    if (!section) return;

    const headerHeight = document.querySelector(".header")?.offsetHeight || 80;
    const pos =
      section.getBoundingClientRect().top + window.scrollY - headerHeight;

    window.scrollTo({ top: pos, behavior: "smooth" });
    setSidebarOpen(false);
  };

  return (
    <>
      {/* ===== PROGRESS BAR ===== */}
      <div
        className="flag-progress"
        style={{ width: `${scrollProgress}%` }}
      ></div>

      {/* ===== NAVBAR ===== */}
      <header
        className={`header ${isTransparent ? "transparent" : "white-bg"}`}
      >
        <div className="header-container">
          {/* ===== LOGO ===== */}
          <div className="logo" onClick={() => handleScrollTo("hero")}>
            <div className="logo-icon-wrapper">
              <img src="./logooo.svg" className="logo-img" alt="logo" />
            </div>
            <h1 className="logo-title">MARGDARSHAK</h1>
          </div>

          {/* ===== CALENDAR + FLAG MENU ===== */}
          <div className="right-section">
            {/* LANGUAGE BUTTON */}
            <select
              className="language-select"
              value={localStorage.getItem("lang") || "en"}
              onChange={(e) => {
                localStorage.setItem("lang", e.target.value);
                window.location.reload(); // refresh to apply
              }}
            >
              <option value="en">EN</option>
              <option value="hi">HI</option>
              <option value="ur">UR</option>
            </select>

            {/* CALENDAR ICON BUTTON */}
            <button
              className="calendar-icon-btn"
              onClick={() => setShowCalendar(true)}
              aria-label="Open Calendar"
            >
              <Calendar size={22} />
            </button>

            {/* FLAG MENU BUTTON */}
            <button
              className="menu-icon-btn"
              onClick={() => setSidebarOpen(!sidebarOpen)}
            >
              {sidebarOpen ? (
                <img src="/flag.png" alt="Flag" className="flag-menu-img" />
              ) : (
                <div className="india-flag-menu">
                  <div className="flag-line saffron"></div>
                  <div className="flag-line white"></div>
                  <div className="flag-line green"></div>
                </div>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* HERO IMAGE */}
      <BannerImage />

      {/* ===== BACKDROP ===== */}
      <div
        className={`sidebar-backdrop ${sidebarOpen ? "show" : ""}`}
        onClick={() => setSidebarOpen(false)}
      />

      {/* ===== SIDEBAR ===== */}
      <div className={`sidebar ${sidebarOpen ? "open" : ""}`}>
        <button onClick={() => handleScrollTo("hero")} className="sidebar-item">
          Home
        </button>
        <button
          onClick={() => handleScrollTo("testimonials")}
          className="sidebar-item"
        >
          Testimonials
        </button>
        <button
          onClick={() => handleScrollTo("resources")}
          className="sidebar-item"
        >
          Resources
        </button>
        <button
          onClick={() => handleScrollTo("about")}
          className="sidebar-item"
        >
          About
        </button>

        <button
          className="sidebar-get-started"
          onClick={() => handleScrollTo("auth-section")}
        >
          Get Started
        </button>
      </div>

      {/* ===== REAL CALENDAR POPUP ===== */}
      {showCalendar && <CalendarPopup onClose={() => setShowCalendar(false)} />}
    </>
  );
};
