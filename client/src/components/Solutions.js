import React from 'react';
import { Target, BookOpen, Users, Heart } from 'lucide-react';
import './Solutions.css';
// import back5 from "./file/back.jpg";


export const Solutions = () => {
  const solutions = [
    {
      icon: Target,
      title: 'Personalized Career Guidance',
      description: 'AI-driven recommendations based on interests, aptitude, and career goals to reduce confusion and improve enrollment.',
      color: 'blue',
    },
    {
      icon: BookOpen,
      title: 'Complete Resource Hub',
      description: 'E-books, study materials, scholarship information, and exam updates to support continuous learning.',
      color: 'green',
    },
    {
      icon: Users,
      title: "Girls' Education Support",
      description: 'NGO partnerships providing free bus services, safety measures, and dedicated counselling for girls\' education.',
      color: 'pink',
    },
    {
      icon: Heart,
      title: 'Parent Awareness Programs',
      description: 'Educating parents through counsellor sessions, educational videos, and career roadmaps for informed decisions.',
      color: 'purple',
    },
  ];

  return (
    <section className="solutions-section">
      <div className="solutions-container">
        <div className="solutions-header">
          <h3 className="solution-title">Bridging the Awareness Gap</h3>
          
        </div>

        <div className="solutions-grid">
          {solutions.map((solution, index) => (
            <div key={index} className={`solution-card ${solution.color}`}>
              <div className="solution-icon">
                <solution.icon className="icon" />
              </div>
              <h4>{solution.title}</h4>
              <p>{solution.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
