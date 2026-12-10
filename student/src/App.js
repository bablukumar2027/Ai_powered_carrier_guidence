import React, { useContext } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import "./App.css";
import Header from "./components/Header";
import Footer from "./components/Footer";

import { AuthProvider, AuthContext } from "./components/AuthContext";

import Dashboard from "./components/Dashboard";
import Profile from "./components/Profile";
import CareerAISection from "./components/CareerReport";
import EbookMaterials from "./components/EbookMaterials";
import ExamInfo from "./components/ExamInfo";
import ConnectCounsellor from "./components/ConnectCounsellor";
import StressRelief from "./components/StressRelief";
import GirlsSupport from "./components/GirlsSupport";
import ComplaintCards from "./components/ComplaintCards";

import CareerRoadmap from "./components/CareerRoadmap";
import Scholarship from "./components/Scholarship";
import NearBy from "./components/NearbyCollege/nearby";
import SchoolFilter from "./components/NearbyCollege/SchoolFilter";
import CategoryFilters from "./components/NearbyCollege/CategoryFilter";
import NGOSupportHub from "./components/NGOSupportHub";
import StudentNGOAnnouncements from "./components/StudentNGOAnnouncements";

import Signup from "./components/Signup";
import LogIn from "./components/Login";

import CareerQuiz from "./components/CareerQuiz";
import CareerAllInOne from "./components/aiQuizRoutes";

import AllEvents from "./components/StudentEvents";
import Volunteer from "./components/StudentVolunteer";
import FemaleStudent from "./components/ConnectFemaleNgo";
import SchoolChange from './components/SchoolChange';
import AiResumeAnalyzer from './components/AiResumeAnalyzer';
import AIChatbot from './components/AIChatbot';
import VoiceAssistant from './components/VoiceAssistant';
import SimpleVoiceButton from './components/SimpleVoiceButton';
import Career from './components/Career';
import CareerDetails from './components/CareerDetails';
import CareerFlowchart from './components/CareerFlowchart';
import Layout from "./components/Layout";
import StartQuiz from "./components/aiQuizRoutes";
import RiasecStart from "./components/RiasecStart";
import QuizSetup from "./components/QuizSetup";

// 🔐 LOGIN REQUIRED ROUTES
const ProtectedRoute = ({ children }) => {
  const { token } = useContext(AuthContext);
  return token ? children : <Navigate to="/login" replace />;
};

// 🔓 PUBLIC ROUTES FOR NON-LOGGED USERS
const PublicRoute = ({ children }) => {
  const { token } = useContext(AuthContext);
  return token ? <Navigate to="/dashboard" replace /> : children;
};

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Header />

        <Routes>
          {/* PUBLIC ROUTES */}
          <Route
            path="/"
            element={
              <PublicRoute>
                <Signup />
              </PublicRoute>
            }
          />

          <Route
            path="/signup"
            element={
              <PublicRoute>
                <Signup />
              </PublicRoute>
            }
          />

          <Route
            path="/login"
            element={
              <PublicRoute>
                <LogIn />
              </PublicRoute>
            }
          />


          {/* ========================== */}
          {/*    PROTECTED ROUTES        */}
          {/* ========================== */}

          {/* ALL PROTECTED PAGES INSIDE LAYOUT */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Layout>
                  <Dashboard />
                </Layout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <Layout>
                  <Profile />
                </Layout>
              </ProtectedRoute>
            }
          />

          
          

          <Route
            path="/career-report"
            element={
              <ProtectedRoute>
                <Layout>
                  <StartQuiz />
                </Layout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/career-details/:industryId"
            element={
              <ProtectedRoute>
                <Layout>
                  <CareerDetails />
                </Layout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/career-flowchart"
            element={
              <ProtectedRoute>
                <Layout>
                  <CareerFlowchart />
                </Layout>
              </ProtectedRoute>
            }
          />

          
        

          <Route
            path="/career-setup"
            element={
              <ProtectedRoute>
                <Layout>
                  <CareerAllInOne />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/BrainCraft-Quiz"
            element={
              <ProtectedRoute>
                <Layout>
                  <QuizSetup />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/aptitude-based"
            element={
              <ProtectedRoute>
                <Layout>
                  <RiasecStart />
                </Layout>
              </ProtectedRoute>
            }
          />

          

          <Route
            path="/career-roadmap"
            element={
              <ProtectedRoute>
                <Layout>
                  <CareerRoadmap />
                </Layout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/nearby-colleges"
            element={
              <ProtectedRoute>
                <Layout>
                  <NearBy />
                </Layout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/schools"
            element={
              <ProtectedRoute>
                <Layout>
                  <SchoolFilter />
                </Layout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/colleges"
            element={
              <ProtectedRoute>
                <Layout>
                  <CategoryFilters />
                </Layout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/scholarship"
            element={
              <ProtectedRoute>
                <Layout>
                  <Scholarship />
                </Layout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/e-book-materials"
            element={
              <ProtectedRoute>
                <Layout>
                  <EbookMaterials />
                </Layout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/exam-info"
            element={
              <ProtectedRoute>
                <Layout>
                  <ExamInfo />
                </Layout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/connect-counsellor"
            element={
              <ProtectedRoute>
                <Layout>
                  <ConnectCounsellor />
                </Layout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/stress-relief"
            element={
              <ProtectedRoute>
                <Layout>
                  <StressRelief />
                </Layout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/girls-support"
            element={
              <ProtectedRoute>
                <Layout>
                  <GirlsSupport />
                </Layout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/complaints"
            element={
              <ProtectedRoute>
                <ComplaintCards />
              </ProtectedRoute>
            }
          />

          {/* NGO PAGES — YOU SAID DO NOT TOUCH */}
          <Route
            path="/ngo-support"
            element={
              <ProtectedRoute>
                <NGOSupportHub />
              </ProtectedRoute>
            }
          />

          <Route
            path="/ngo-support/announcements"
            element={
              <ProtectedRoute>
                <StudentNGOAnnouncements />
              </ProtectedRoute>
            }
          />

          <Route
            path="/ngo-support/events"
            element={
              <ProtectedRoute>
                <AllEvents />
              </ProtectedRoute>
            }
          />

          <Route
            path="/ngo-support/contact"
            element={
              <ProtectedRoute>
                <FemaleStudent />
              </ProtectedRoute>
            }
          />

          <Route
            path="/ngo-support/volunteers"
            element={
              <ProtectedRoute>
                <Volunteer />
              </ProtectedRoute>
            }
          />
        

          <Route
            path="/school-change"
            element={
              <ProtectedRoute>
                <SchoolChange />
              </ProtectedRoute>
            }
          />
          
          <Route
            path="/ai-resume-analyzer"
            element={
              <ProtectedRoute>
                <AiResumeAnalyzer />
              </ProtectedRoute>
            }
          />
          
          <Route
            path="/career-virasat-se-vikas"
            element={
              <ProtectedRoute>
                <Career />
              </ProtectedRoute>
            }
          />
          
          <Route
            path="/career-details/:industryId"
            element={
              <ProtectedRoute>
                <CareerDetails />
              </ProtectedRoute>
            }
          />


        </Routes>


        <Footer />
        <AIChatbot />
        
        {/* AI VOICE ASSISTANT - Always Visible */}
        <VoiceAssistant />
        
        {/* TEST VOICE BUTTON - Temporary */}
        <SimpleVoiceButton />
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
