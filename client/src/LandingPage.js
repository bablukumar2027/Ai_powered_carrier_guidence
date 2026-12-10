import React from 'react';
import { Header } from './components/Header.js';
import { HeroSection } from './components/HeroSection.js';
import { ProblemStatement } from './components/ProblemStatement.js';
import { RoleSelectionCards } from './components/RoleSelectionCards.js';
import StatsCounter from "./components/StatsCounter";
import Collab from './components/collab.js';
import SakhiSaheliSection    from './components/SakhiSaheliSection.js';
import Workshops from './components/Workshop.js';
import Stress from './components/Stress.js';

import { Solutions } from './components/Solutions.js';
import { Footer } from './components/Footer.js';
import SuccessStories from './components/successstories.js';

export const LandingPage = ({ onRoleSelect }) => {
  return (
<div className="min-h-screen bg-white">
      <Header />
      <StatsCounter />
      <HeroSection />
      
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <RoleSelectionCards onRoleSelect={onRoleSelect} />
        </div>
      </section>
      <section className="py-20 bg-gray-50">
      </section>

    
      <SakhiSaheliSection />
      <Workshops />
      <Stress />
      <ProblemStatement />
      <Solutions />
      <SuccessStories/>
      <Collab />
      <Footer />
      
    </div>
  );
};