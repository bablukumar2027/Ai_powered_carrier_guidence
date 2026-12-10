import React, { useContext } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { AuthContext } from "./AuthContext";

const GovernmentProtectedRoute = ({ children }) => {
  const { token } = useContext(AuthContext);
  const location = useLocation();

  const authToken =
    token ||
    (localStorage.getItem("governmentToken") !== "null"
      ? localStorage.getItem("governmentToken")
      : null);

  const role = localStorage.getItem("role"); // ⭐ NEW: ROLE READ

  const publicPaths = ["/government/login", "/government/signup"];

  // 🟢 Already logged-in government user → block login/signup
  if (authToken && role === "government" && publicPaths.includes(location.pathname)) {
    return <Navigate to="/government/dashboard" replace />;
  }

  // 🔴 Not logged in → block every protected govt page
  if (!authToken && !publicPaths.includes(location.pathname)) {
    return <Navigate to="/government/login" replace />;
  }

  // ❌ Logged in but role is NOT "government"
  if (authToken && role !== "government") {
    if (role === "ngo") return <Navigate to="/ngo/dashboard" replace />;
    return <Navigate to="/select-role" replace />;
  }

  return children;
};

export default GovernmentProtectedRoute;
