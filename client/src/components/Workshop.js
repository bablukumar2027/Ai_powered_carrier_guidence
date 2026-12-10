import React from "react";
import "./Workshops.css";

const Workshops = () => {
  const items = [
    {
      id: 1,
      icon: "👩‍🎓",
      url: "./student.jpg",
      title: "Students",
      desc: "Sessions where curiosity grows, skills evolve, and the future begins to shine bright.",
    },
    {
      id: 2,
      icon: "👨‍👩‍👧",
      url: "./parents.jpg",
      title: "Parents",
      desc: "Sessions that guide parents with clarity and insight, helping them support their child's flight.",
    },
    {
      id: 3,
      icon: "👧",
      url: "./girls.jpg", // Added URL for girls
      title: "Girls",
      desc: "Workshops where voices rise, strength ignites, and every girl learns to shine bright.",
    },
  ];

  return (
    <section className="workshop-section">
      <div className="workshop-wrapper">
        
        {/* TOP SECTION - TITLE AND DESCRIPTION */}
        <div className="workshop-header">
          <h2 className="workshop-title">Workshops</h2>
          <div className="workshop-title-line"></div>
          <p className="workshop-subtitle">
            Sessions that spark minds, shape skills, and turn learners' confidence into light.
          </p>
        </div>

        {/* BOTTOM SECTION - CARDS */}
        <div className="workshop-cards-container">
          <div className="workshop-grid">
            {items.map((item) => (
              <div className="workshop-card" key={item.id}>
                <div className="workshop-icon-wrapper">
                  <div className="workshop-icon-circle">
                    {/* Using image instead of emoji */}
                    <img 
                      src={item.url} 
                      alt={item.title}
                      className="workshop-icon-image"
                    />
                  </div>
                </div>
                <h3 className="workshop-card-title">{item.title}</h3>
                <p className="workshop-card-desc">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>

      </div>
    </section>
  );
};

export default Workshops;