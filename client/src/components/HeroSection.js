import React, { useEffect } from "react";
import "./HeroSection.css";

export const HeroSection = () => {
  const missionPoints = [
    {
      icon: "/boost.jpg", // Changed from "./boost.jpg" to "/boost.jpg"
      title: "Boost Enrollment",
      description:
        "Helping every child enter the classroom with confidence by simplifying admission & removing barriers.",
    },
    {
      icon: "/reduse.jpg",
      title: "Reduce Dropouts",
      description:
        "Identify early signs of disengagement and support students with monitoring, counselling & guidance.",
    },
    {
      icon: "/parentawer.jpg",
      title: "Parent Awareness",
      description:
        "Provide parents tools, updates & guidance to keep them informed and involved in their child's progress.",
    },
    {
      icon: "/empowered.jpg",
      title: "Empowered Girls",
      description:
        "Create safe, supportive opportunities for girls through mobility, mentorship and equal access.",
    },
    {
      icon: "/stronger.jpg",
      title: "Strengthen Trust",
      description:
        "Build trust between students, parents & institutions through transparent communication and reliable data.",
    },
    {
      icon: "/managestress.jpg", // Changed to public folder path
      title: "Manage Stress",
      description:
        "Help students cope with academic & emotional stress using digital counselling & wellness tools.",
    },
    {
      icon: "mapping.jpg",
      title: "Course & Career Mapping",
      description:
        "Turn interests & strengths into a clear career path with personalised course and career mapping.",
    },
    {
      icon: "time.jpg",
      title: "Timeline Tracker",
      description:
        "Organize student journeys with timely reminders, progress tracking and milestone planning.",
    },
    {
      icon: "custom.jpg",
      title: "Customization & Personalization",
      description:
        "Tailor academic and career support to each student's unique needs for relevant & effective guidance.",
    },
  ];

  // ⭐ SCROLL REVEAL ANIMATION
  useEffect(() => {
    const cards = document.querySelectorAll(".card");

    const revealOnScroll = () => {
      cards.forEach((card) => {
        const rect = card.getBoundingClientRect();
        if (rect.top < window.innerHeight - 80) {
          card.classList.add("reveal");
        }
      });
    };

    window.addEventListener("scroll", revealOnScroll);
    revealOnScroll(); // pehli baar load me bhi

    return () => window.removeEventListener("scroll", revealOnScroll);
  }, []);

  return (
    <section id="hero" className="hero-section">
      <div className="hero-content">
        <div className="mission-container">
          <h2 className="mission-title">
            Our Mission: <span>Shaping Every Student's Future</span>
          </h2>

          <div className="cards-grid">
            {missionPoints.map((item, index) => (
              <div key={index} className="card">
                <div className="card-content">
                  <div className="card-icon-wrapper">
                    {/* Check if icon is an image path (starts with / or contains .jpg/.png) */}
                    {typeof item.icon === 'string' && 
                     (item.icon.startsWith('/') || 
                      item.icon.includes('.jpg') || 
                      item.icon.includes('.png') || 
                      item.icon.includes('.jpeg')) ? (
                      <img
                        src={item.icon}
                        alt={item.title}
                        className="img-icon"
                      />
                    ) : (
                      <div className="emoji-icon">{item.icon}</div>
                    )}
                  </div>

                  <h3 className="card-title">{item.title}</h3>
                  <p className="card-para">{item.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};