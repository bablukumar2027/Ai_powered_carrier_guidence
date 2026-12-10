import React, { useState, useEffect } from "react";
import "./SakhiSaheliSection.css";

import g1 from "../components/file/g1.jpg";
import g2 from "../components/file/g2.jpg";
import g4 from "../components/file/g4.jpg";
import g6 from "../components/file/g6.svg";
import g3 from "../components/file/g3.jpg"; // background skyline

import wo1 from "./file/wo1.png";
import wo2 from "./file/wo2.png";
import wo3 from "./file/wo3.png";
import wo4 from "./file/wo4.png";

const SakhiSaheliSection = () => {
  const features = [
    { icon: wo4, title: "Free Transport" },
    { icon: wo1, title: "Women Mentors" },
    { icon: wo2, title: "Girls Workshops" },
    { icon: wo3, title: "Helpline Support" },
  ];

  const sliderImages = [g1, g2,g4, g6];
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrent((p) => (p + 1) % sliderImages.length);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <section
      className="sakhi-section"
      style={{ "--bg-image": `url(${g3})` }}
    >
      <div className="sakhi-container">

        <div className="sakhi-heading">
          <h2 className="sakhi-title">Sakhi Saheli Initiative</h2>
          
        </div>

        <div className="sakhi-row">

          {/* LEFT SIDE SLIDER */}
          <div className="sakhi-slider">
            <img src={sliderImages[current]} className="sakhi-slide-img" />

            <button
              className="sakhi-arrow left"
              onClick={() =>
                setCurrent((p) => (p - 1 + sliderImages.length) % sliderImages.length)
              }
            >
              ‹
            </button>

            <button
              className="sakhi-arrow right"
              onClick={() => setCurrent((p) => (p + 1) % sliderImages.length)}
            >
              ›
            </button>

            <div className="sakhi-dots">
              {sliderImages.map((_, i) => (
                <span
                  key={i}
                  className={`dot ${i === current ? "active" : ""}`}
                  onClick={() => setCurrent(i)}
                />
              ))}
            </div>
          </div>

          {/* RIGHT SIDE CARDS */}
          <div className="sakhi-grid">
  {features.map((item, i) => (
    <div className="sakhi-card" key={i}>
      <div className="sakhi-icon">
        <img src={item.icon} alt={item.title} />
      </div>
      <h3>{item.title}</h3>
    </div>
  ))}
</div>

          

        </div>
      </div>
    </section>
  );
};

export default SakhiSaheliSection;
