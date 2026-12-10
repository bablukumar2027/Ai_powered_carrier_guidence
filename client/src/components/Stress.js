import React from "react";
import "./Stress.css";

const Stress = () => {
  const items = [
    {
      icon: "/qouts.jpg",
      title: "Quotes",
      desc: "Words that lift and hearts that mend, inspiring calm and courage around every bend.",
    },
    {
      icon: "/song.jpg",
      title: "Songs",
      desc: "Tunes that soothe as spirits rise, turning tension into clarity and skill.",
    },
    {
      icon: "/video.jpg",
      title: "Videos",
      desc: "Visual guides that light the way, easing stress and gently pushing every worry away.",
    },
    {
      icon: "/excercise.jpg",
      title: "Guided Exercise",
      desc: "Movements that ease and minds align, bringing balance, focus, and inner strength divine.",
    },
  ];

  return (
    <section className="stress_section">
      <div className="stress_container">
        
        {/* TITLE */}
        <h2 className="stress_title">Stress Management</h2>
        
        {/* SUBTITLE */}
        <p className="stress_subtitle">Find your peace and balance with our curated resources</p>

        {/* CONTENT IN SINGLE ROW */}
        <div className="stress_row">
          
          {/* IMAGE ON LEFT */}
          <div className="stress_image">
            <img 
              src="/ss.png" 
              alt="Stress Relief Meditation" 
              className="stress_img"
            />
          </div>

          {/* CARDS ON RIGHT - 2x2 GRID */}
          <div className="stress_cards">
            <div className="stress_cards_grid">
              {items.map((item, index) => (
                <div className="stress_card" key={index}>
                  <div className="stress_icon">
                    <img 
                      src={item.icon} 
                      alt={item.title} 
                      className="stress_card_icon_img"
                    />
                  </div>
                  <h3 className="stress_card_title">{item.title}</h3>
                  <p className="stress_card_desc">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>
    </section>
  );
};

export default Stress;