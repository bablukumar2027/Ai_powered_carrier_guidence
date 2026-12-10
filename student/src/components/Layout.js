// src/components/Layout.js
import React, { useState, useRef, useEffect } from "react";
import { Menu, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import "./Sidebar.css";

const Layout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const sidebarRef = useRef(null);
  const navigate = useNavigate();

  const featureCards = [
    { title: "Dashboard", route: "/dashboard" },
    { title: "Aptitude Align", route: "/aptitude-based" },
    // { title: "BrainCraft Quiz", route: "/BrainCraft-Quiz" },
    { title: "Career Suggest", route: "/career-setup" },
    { title: "Career Roadmap", route: "/career-roadmap" },
  
    { title: "Nearby Colleges", route: "/nearby-colleges" },
    { title: "E-Books", route: "/e-book-materials" },
    { title: "Exam Info", route: "/exam-info" },
    { title: "Counsellor", route: "/connect-counsellor" },
    { title: "Stress Relief", route: "/stress-relief" },
    { title: "Girls Support", route: "/girls-support" },
    { title: "Scholarship", route: "/scholarship" },
    { title: "NGO Support Hub", route: "/ngo-support" },
    {title: 'AI Resume Analyzer',  route: "/ai-resume-analyzer"},
  
   // {title: 'Career - Virasat se Vikas',  route: "/career-virasat-se-vikas"}
  ];

  useEffect(() => {
    const closeSidebar = (e) => {
      if (sidebarRef.current && !sidebarRef.current.contains(e.target)) {
        setSidebarOpen(false);
      }
    };
    document.addEventListener("mousedown", closeSidebar);

    return () => document.removeEventListener("mousedown", closeSidebar);
  }, []);

  return (
    <div className="layout-wrapper">
      
      {/* GLOBAL SIDEBAR TOGGLE BUTTON */}
      <button className="global-sidebar-btn" onClick={() => setSidebarOpen(!sidebarOpen)}>
        {sidebarOpen ? <X size={22} /> : <Menu size={22} />}
      </button>

      {/* SIDEBAR */}
      <aside ref={sidebarRef} className={`global-sidebar ${sidebarOpen ? "open" : "closed"}`}>
        <h2 className="sidebar-heading">Menu</h2>

        <ul className="sidebar-links">
          {featureCards.map((item, i) => (
            <li key={i} onClick={() => navigate(item.route)} className="sidebar-item">
              {item.title}
            </li>
          ))}
        </ul>
      </aside>

      {/* MAIN PAGE CONTENT */}
      <main className="page-content">
        {children}
      </main>
    </div>
  );
};

export default Layout;
