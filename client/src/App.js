
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

import { LandingPage } from './LandingPage.js';
import AIChatbot from './components/AIChatbot';
import VoiceAssistant from './components/VoiceAssistant';
import "./i18n"; 
import "./App.css"



function App() {
  return (
    <Router>
      <div className="App">

        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<LandingPage />} />

          {/* Government Auth Routes */}


          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>

      </div>
      
      {/* AI CHATBOT - Always Visible */}
      <AIChatbot />
      
      {/* AI VOICE ASSISTANT - Always Visible */}
      <VoiceAssistant />
    </Router>
  );
}

export default App;
