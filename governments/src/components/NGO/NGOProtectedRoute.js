import React from "react";
import { Navigate, useLocation } from "react-router-dom";

const NGOProtectedRoute = ({ children }) => {
  const token = localStorage.getItem("ngoToken");
  const role = localStorage.getItem("role");  // NEW
  const location = useLocation();

  // All public NGO paths
  const publicPaths = ["/ngo/login", "/ngo/signup"];

  // 🟢 If already logged in (role = ngo) → block login/signup
  if (token && role === "ngo" && publicPaths.includes(location.pathname)) {
    return <Navigate to="/ngo/dashboard" replace />;
  }

  // 🔴 If NOT logged in → block protected NGO pages
  if (!token && !publicPaths.includes(location.pathname)) {
    return <Navigate to="/ngo/login" replace />;
  }

  // ❌ If token exists but role is NOT NGO → Force redirect to their dashboard
  if (token && role !== "ngo") {
    if (role === "government") return <Navigate to="/government/dashboard" replace />;
    return <Navigate to="/select-role" replace />;
  }

  return children;
};

export default NGOProtectedRoute;
