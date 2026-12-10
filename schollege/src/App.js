import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./components/contexts/AuthContext";

import Home from "./components/Home";
import RegisterInstit from "./components/RegisterInstit";
import RLoginInstit from "./components/RLoginInstit";

import Profile from "./components/Profile";
import RegisterCounsellor from "./components/RegisterCounsellor";
import CounsellorManagement from "./components/CounsellorManagement";
import CounsellorLogin from "./components/CounsellorLogin";
import CounsellorHome from "./components/CounsellorHome";
import StudentRequests from "./components/StudentRequests";
import ApprovedStudents from "./components/ApprovedStudents";
import SchoolChangeRequests from "./components/SchoolChangeRequests";
import UpdateAttendance from "./components/UpdateAttendance";
import TCManagement from "./components/TCManagement";
import SessionManagement from "./components/SessionManagement";
import AIChatbot from "./components/AIChatbot";

import "./App.css";

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/institution/signup" element={<RegisterInstit />} />
          <Route path="/institution/login" element={<RLoginInstit />} />
          <Route path="/login" element={<RLoginInstit />} />

          <Route path="/home" element={<Home />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/student-requests" element={<StudentRequests />} />
          <Route path="/approved-students" element={<ApprovedStudents />} />
          <Route path="/update-attendance" element={<UpdateAttendance />} />
<Route path="/school-change-requests" element={<SchoolChangeRequests />} />
          <Route path="/tc-management" element={<TCManagement />} />
          <Route path="/session-management" element={<SessionManagement />} />
          
          {/* Handle legacy routes and redirects */}
          <Route path="/student change institute" element={<Navigate to="/school-change-requests" replace />} />
          <Route path="/student%20change%20institute" element={<Navigate to="/school-change-requests" replace />} />
          <Route path="/student-change-institute" element={<Navigate to="/school-change-requests" replace />} />

          <Route path="/register-counsellor" element={<RegisterCounsellor />} />
          <Route path="/counsellor-management" element={<CounsellorManagement />} />
          <Route path="/counsellor-login" element={<CounsellorLogin />} />
          <Route path="/counsellor-home" element={<CounsellorHome />} />

          <Route path="/" element={<Navigate to="/institution/login" />} />
        </Routes>
        
        {/* AI CHATBOT - Always Visible */}
        <AIChatbot />
      </Router>
    </AuthProvider>
  );
}

export default App;
