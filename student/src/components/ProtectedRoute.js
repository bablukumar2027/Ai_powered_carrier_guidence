import React from "react";
import { Navigate, useLocation } from "react-router-dom";

const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem("token");
  const location = useLocation();

  // 1️⃣ If NO TOKEN → Always push back to 3000 login
  if (!token) {
    return (
      <Navigate
        to="https://carrier-ebon.vercel.app/login"
        replace
        state={{ from: location }}
      />
    );
  }

  // 2️⃣ If TOKEN exists → Allow access
  return children;
};

export default ProtectedRoute;
