import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

// ==========================
// AUTH PROVIDERS
// ==========================
import { AuthProvider } from "./components/Government/AuthContext";

// Protected Routes
import GovernmentProtectedRoute from "./components/Government/GovernmentProtectedRoute";
import NGOProtectedRoute from "./components/NGO/NGOProtectedRoute";

// ==========================
// GLOBAL UI
// ==========================
import Header from "./components/Header";
import { Footer } from "./components/Footer";
import RoleSelection from "./components/RoleSelection";

// ==========================
// GOVERNMENT COMPONENTS
// ==========================
import GovernmentLogin from "./components/Government/GovernmentLogin";
import GovernmentSignup from "./components/Government/GovernmentSignup";
import GovernmentProfile from "./components/Government/GovernmentProfile";
import GovernmentDashboard from "./components/Government/dashboard";
import EbookManagement from "./components/Government/EbookManagement";

import AddScholarshipAndBank from "./components/Government/ScholarshipManagement/AddScholarshipandbank";

import GovScholarshipForm from "./components/Government/ScholarshipManagement/ScholarshipForm";
import BankLoanForm from "./components/Government/ScholarshipManagement/BankLoanform";
import GovernmentScholarship from "./components/Government/ScholarshipManagement/GovScholarship";
import GovernmentBank from "./components/Government/ScholarshipManagement/govbank";


//import ExamForm from "./components/Government/ExamManagement/ExamForm";
import GovExamUpdate from "./components/Government/Examupdate";

import StressManagement from "./components/Government/StressManagement";
import QuizManagement from "./components/Government/QuizManagement";
import Analytics from "./components/Government/Analytics";
import WomenComplaintsManagement from "./components/Government/WomenComplaintsManagement";

// ==========================
// NGO COMPONENTS
// ==========================
import NGOLogin from "./components/NGO/NGOLogin";
import NGOSignup from "./components/NGO/NGOSignup";
import NGODashboard from "./components/NGO/NGODashboard";
import NGOProfile from "./components/NGO/NGOProfile";

import NGOAnnouncementsCreate from "./components/NGO/NGOAnnouncementsCreate";
import NGOAnnouncementsAdmin from "./components/NGO/NGOAnnouncementsview";

import Studentrequest from './components/NGO/requestdashboard';
import AddEvent from "./components/NGO/AddEvent";
import ViewRegistration from "./components/NGO/viewRegistration";
import VolenteerRequest from './components/NGO/VolunteerRequest';
import GirlsSupport from './components/GirlsSupport';
import AIChatbot from './components/AIChatbot';
// import NGOChat from "./components/NGO/NGOChat";
// ==========================
// MAIN APP START
// ==========================
function App() {
  // Hide header/footer on auth pages
  const hideHeaderRoutes = [
    "/government/login",
    "/government/signup",
    "/ngo/login",
    "/ngo/signup",
    "/select-role",
  ];

  const isHeaderVisible = !hideHeaderRoutes.includes(window.location.pathname);

  return (
    <AuthProvider>
      <BrowserRouter>
        {/* CONDITIONAL HEADER */}
        {isHeaderVisible && <Header />}

        <Routes>
          {/* ROLE SELECT */}
          <Route path="/select-role" element={<RoleSelection />} />

          {/* ========================== */}
          {/*    GOVERNMENT PUBLIC       */}
          {/* ========================== */}
          <Route
            path="/government/login"
            element={
              <GovernmentProtectedRoute>
                <GovernmentLogin />
              </GovernmentProtectedRoute>
            }
          />

          <Route
            path="/government/signup"
            element={
              <GovernmentProtectedRoute>
                <GovernmentSignup />
              </GovernmentProtectedRoute>
            }
          />

          {/* ========================== */}
          {/* GOVERNMENT PROTECTED ROUTES */}
          {/* ========================== */}
          <Route
            path="/government/dashboard"
            element={
              <GovernmentProtectedRoute>
                <GovernmentDashboard />
              </GovernmentProtectedRoute>
            }
          />

          <Route
            path="/government/profile"
            element={
              <GovernmentProtectedRoute>
                <GovernmentProfile />
              </GovernmentProtectedRoute>
            }
          />

          <Route
            path="/government/ebooks"
            element={
              <GovernmentProtectedRoute>
                <EbookManagement />
              </GovernmentProtectedRoute>
            }
          />

          {/* SCHOLARSHIPS */}
          <Route
            path="/government/scholarships"
            element={
              <GovernmentProtectedRoute>
                <AddScholarshipAndBank />
              </GovernmentProtectedRoute>
            }
          />
          {/* SCHOLARSHIP MODULES */} 
<Route
  path="/government/scholarship/form"
  element={
    <GovernmentProtectedRoute>
      <GovScholarshipForm />
    </GovernmentProtectedRoute>
  }
/>

<Route
  path="/government/scholarship/bank-loan"
  element={
    <GovernmentProtectedRoute>
      <BankLoanForm />
    </GovernmentProtectedRoute>
  }
/>

<Route
  path="/government/scholarship/government"
  element={
    <GovernmentProtectedRoute>
      <GovernmentScholarship />
    </GovernmentProtectedRoute>
  }
/>

<Route
  path="/government/scholarship/gov-bank"
  element={
    <GovernmentProtectedRoute>
      <GovernmentBank />
    </GovernmentProtectedRoute>
  }
/>


         

          

          

          

          {/* EXAMS */}
        
      

          {/* OTHER GOV MODULES */}
          <Route
            path="/government/stress-resources"
            element={
              <GovernmentProtectedRoute>
                <StressManagement />
              </GovernmentProtectedRoute>
            }
          />

          <Route
            path="/government/quizzes"
            element={
              <GovernmentProtectedRoute>
                <QuizManagement />
              </GovernmentProtectedRoute>
            }
          />

          <Route
            path="/government/analytics"
            element={
              <GovernmentProtectedRoute>
                <Analytics />
              </GovernmentProtectedRoute>
            }
          />

          <Route
            path="/government/women-complaints"
            element={
              <GovernmentProtectedRoute>
                <WomenComplaintsManagement />
              </GovernmentProtectedRoute>
            }
          />

          <Route
            path="/government/girls-support"
            element={
              <GovernmentProtectedRoute>
                <GirlsSupport />
              </GovernmentProtectedRoute>
            }
          />

           <Route
            path="/government/exam"
            element={
              <GovernmentProtectedRoute>
                <GovExamUpdate/>
              </GovernmentProtectedRoute>
            }
          />

          {/* ========================== */}
          {/*        NGO PUBLIC          */}
          {/* ========================== */}

          <Route
            path="/ngo/login"
            element={
              <NGOProtectedRoute>
                <NGOLogin />
              </NGOProtectedRoute>
            }
          />

          <Route
            path="/ngo/signup"
            element={
              <NGOProtectedRoute>
                <NGOSignup />
              </NGOProtectedRoute>
            }
          />

          {/* ========================== */}
          {/*      NGO PROTECTED         */}
          {/* ========================== */}

          <Route
            path="/ngo/dashboard"
            element={
              <NGOProtectedRoute>
                <NGODashboard />
              </NGOProtectedRoute>
            }
          />

          <Route
            path="/ngo/profile"
            element={
              <NGOProtectedRoute>
                <NGOProfile />
              </NGOProtectedRoute>
            }
          />

          {/* ANNOUNCEMENTS */}
          <Route
            path="/ngo/announcements"
            element={
              <NGOProtectedRoute>
                <NGOAnnouncementsCreate />
              </NGOProtectedRoute>
            }
          />

          <Route
            path="/ngo/announcements/manage"
            element={
              <NGOProtectedRoute>
                <NGOAnnouncementsAdmin />
              </NGOProtectedRoute>
            }
          />

         
          
        
  {/* three section      */}

          <Route
            path="/ngo/viewregistration"
            element={
              <NGOProtectedRoute>
                <ViewRegistration/>
              </NGOProtectedRoute>
            }
          />
           <Route
            path="/ngo/workshops"
            element={
              <NGOProtectedRoute>
                <AddEvent/>
              </NGOProtectedRoute>
            }
          />

          <Route
            path="/ngo/requests"
            element={
              <NGOProtectedRoute>

                <Studentrequest/>

              </NGOProtectedRoute>
            }
              />

               <Route
            path="/ngo/volenteers"
            element={
              <NGOProtectedRoute>

                <VolenteerRequest/>

              </NGOProtectedRoute>
            }
              />

              <Route
            path="/ngo/chat"
            element={
              <NGOProtectedRoute>

                {/* <NGOChat/> */}

              </NGOProtectedRoute>
            }
              />

          {/* NGO fallback */}
          <Route path="/ngo/*" element={<Navigate to="/ngo/login" />} />

          {/* DEFAULTS */}
          <Route path="/" element={<Navigate to="/select-role" />} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>

        {/* CONDITIONAL FOOTER */}
        {isHeaderVisible && <Footer />}
        
        {/* AI CHATBOT - Always Visible */}
        <AIChatbot />
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
