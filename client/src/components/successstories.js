import React, { useState, useEffect, useRef } from "react";
import "./successstories.css";
import { FaUser, FaQuoteLeft, FaChevronLeft, FaChevronRight } from "react-icons/fa";

export default function SuccessStories() {
  const [index, setIndex] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const autoPlayRef = useRef(null);

  // ------------------------- STATIC FRONTEND DATA --------------------------
  const stories = [
    // ---------------- CIVIL SERVICES ----------------
    {
      name: "Dr. Ruveda Salam",
      category: "IAS / IPS Officer",
      imageUrl: "/images/ruveda.jpg",
      background: "Hails from Farkin village in Kupwara, a remote border district. First woman from Kashmir to crack UPSC — first IPS, then IAS. Struggled with lack of coaching and political disturbances.",
      achievements: "Became a symbol of persistence and empowerment for rural girls. Her success encouraged families to prioritize education over early marriage.",
      quotes: "It's all about conviction and a burning desire inside you. Have faith in your abilities."
    },
    {
      name: "Dr. Syed Sehrish Asgar",
      category: "IAS Officer",
      imageUrl: "/images/sehrish.jpg",
      background: "A doctor who left medicine to pursue UPSC. Became first woman DM of Budgam and worked on women's health and social reforms.",
      achievements: "Organized all-women conclaves and implemented social impact programs, inspiring thousands of girls.",
      quotes: "I always wanted to join the IAS and do something for girls. I work so they can grow."
    },
    {
      name: "Parsanjeet Kour",
      category: "IAS Rank 11 (1st Attempt)",
      imageUrl: "/images/parsanjeet.jpg",
      background: "From Poonch. Cracked UPSC AIR 11 in first attempt without coaching, relying on NCERTs and consistency.",
      achievements: "Also cleared JKAS. Motivates students that financial limitations cannot stop success.",
      quotes: "Use basic resources and revise more. Stay motivated no matter the obstacles."
    },
    {
      name: "Tasneem Kawoos",
      category: "Judiciary Topper",
      imageUrl: "/images/tasneem.jpg",
      background: "From Lal Bazar, Srinagar. Topped J&K Civil Services (Judicial) Exam 2023. Completed higher studies at AMU.",
      achievements: "Ranked first in the entire judicial exam, inspiring women entering law and judiciary.",
      quotes: "Preparation and focus are the only things that matter. Gender is not a barrier."
    },
    {
      name: "Rehana Bashir",
      category: "IAS Officer",
      imageUrl: "/images/rehana.jpg",
      background: "First woman from Salwah village, Poonch to clear IAS. Overcame socioeconomic barriers and limited resources.",
      achievements: "Became a role model for rural communities by breaking cultural and geographic barriers.",
      quotes: "Never let limited opportunities define your potential. Education lets you become the first."
    },

    // ---------------- RESEARCH & DEVELOPMENT ----------------
    {
      name: "Dr. Suriya Rehman",
      category: "Microbiology & Nanotechnology Researcher",
      imageUrl: "/images/suriya.jpg",
      background: "Completed Ph.D. from Jamia Hamdard. Built an international academic career through hard work and scientific excellence.",
      achievements: "Featured in Top 2% World Scientists list. Works on green nanotechnology and infectious diseases.",
      quotes: "Science must inform society and policy. Research can solve global crises like drug resistance."
    },
    {
      name: "Dr. Hina Fayaz Bhat",
      category: "Biotechnology & Cancer Biology",
      imageUrl: "/images/hina.jpg",
      background: "Overcame unrest challenges to complete her Ph.D. Advocates for women in STEM, breaking cognitive bias.",
      achievements: "First woman scientist from J&K to win the DST INSPIRE Faculty Award.",
      quotes: "Women in science redefine what is possible through resilience and research."
    },
    {
      name: "Dr. Mehreen Khalil",
      category: "Ecological Sciences & Conservation",
      imageUrl: "/images/mehreen.jpg",
      background: "Ph.D. from IISc. Shifted from research to conservation activism focused on ecology in Kashmir.",
      achievements: "Founded Wildlife Research and Conservation Foundation (WRCF). Leads women-driven climate action.",
      quotes: "Science gives facts, activism gives meaning. Best conservation happens when both meet."
    },
    {
      name: "Ulfat Majeed",
      category: "Glaciology & Climate Change",
      imageUrl: "/images/ulfat.jpg",
      background: "INSPIRE fellow conducting high-altitude research on Himalayan glaciers and water resources.",
      achievements: "Research on Glacial Lake Outburst Floods helps early warning systems for mountain communities.",
      quotes: "Girls entering glaciology will inspire the next generation of female researchers."
    },

    // ---------------- ENTREPRENEURS ----------------
    {
      name: "Dr. Gazalla Amin",
      category: "Agro-farm Entrepreneur",
      imageUrl: "/images/gazalla.jpg",
      background: "Initially pursued medicine due to family pressure but followed her real passion—agriculture.",
      achievements: "Runs Fasiam Agro Farms. Recipient of Commonwealth Fellowship & J&K Progressive Farming Award.",
      quotes: "Do what you're passionate about, but do it professionally."
    },
    {
      name: "Rifat Masoodi",
      category: "Cricket Bat Manufacturer",
      imageUrl: "/images/rifat.jpg",
      background: "Revived family's bat manufacturing unit that was shut for years. Worked in male-dominated field.",
      achievements: "Known as 'Bat Woman'. Manufactures thousands of bats sold across India.",
      quotes: "Be courageous. Skill and honesty earn respect, not gender."
    },
    {
      name: "Nuzhat Maqbool",
      category: "FMCG Distributor",
      imageUrl: "/images/nuzhat.jpg",
      background: "Started as computer operator; learned finance and distribution before launching her agency.",
      achievements: "One of the first female FMCG distributors in Kashmir. Annual turnover exceeding ₹2 crore.",
      quotes: "Know your numbers. The market respects your balance sheet, not your face."
    },
    {
      name: "Hameeda Bano",
      category: "Dairy Farming",
      imageUrl: "/images/hameeda.jpg",
      background: "Started with one cow. Used NRLM UMEED scheme to expand livelihood.",
      achievements: "Runs a thriving dairy farm supplying milk across Ganderbal.",
      quotes: "Start small, but start. Government schemes can help women scale."
    },
    {
      name: "Sehrish Chowdhary",
      category: "Designer — Zoyish Store",
      imageUrl: "/images/sehrish_chowdhary.jpg",
      background: "Started boutique with small orders and relied heavily on social media for growth.",
      achievements: "Built a successful ethnic wear brand mixing Kashmiri embroidery with modern design.",
      quotes: "Social media can turn small ideas into big brands when passion is consistent."
    },
  ];

  // Auto-swap functionality
  useEffect(() => {
    if (!isAutoPlaying) return;

    autoPlayRef.current = setInterval(() => {
      setIndex((prevIndex) => (prevIndex === stories.length - 1 ? 0 : prevIndex + 1));
    }, 5000); // Change story every 5 seconds

    return () => {
      if (autoPlayRef.current) {
        clearInterval(autoPlayRef.current);
      }
    };
  }, [isAutoPlaying, stories.length]);

  const prevStory = () => {
    setIsAutoPlaying(false);
    setIndex((prev) => (prev === 0 ? stories.length - 1 : prev - 1));
    
    // Clear and restart autoplay after manual navigation
    if (autoPlayRef.current) {
      clearInterval(autoPlayRef.current);
    }
    setTimeout(() => setIsAutoPlaying(true), 10000);
  };

  const nextStory = () => {
    setIsAutoPlaying(false);
    setIndex((prev) => (prev === stories.length - 1 ? 0 : prev + 1));
    
    // Clear and restart autoplay after manual navigation
    if (autoPlayRef.current) {
      clearInterval(autoPlayRef.current);
    }
    setTimeout(() => setIsAutoPlaying(true), 10000);
  };

  const handleDotClick = (i) => {
    setIsAutoPlaying(false);
    setIndex(i);
    
    // Clear and restart autoplay after manual navigation
    if (autoPlayRef.current) {
      clearInterval(autoPlayRef.current);
    }
    setTimeout(() => setIsAutoPlaying(true), 1000);
  };

  const story = stories[index];

  return (
    <div className="story-container">
      <div className="header-section">
        <h1 className="title">Inspiring Success Stories</h1>
        <p className="subtitle">Discover journeys that inspire and motivate</p>
      </div>

      <div className="progress-indicator">
        <span className="current-index">{index + 1}</span>
        <span className="divider">/</span>
        <span className="total-stories">{stories.length}</span>
        <span className="auto-play-indicator">{isAutoPlaying ? "🔴 Auto" : "⏸ Paused"}</span>
      </div>

      <div className="story-card-wrapper">
        <div className="light-blue-bg"></div>

        <div className="story-card">
          <button className="arrow-btn left" onClick={prevStory}>
            <FaChevronLeft />
          </button>

          <div className="content-wrapper">
            <div className="image-section">
              {story.imageUrl ? (
                <img
                  src={story.imageUrl}
                  alt={story.name}
                  className="story-image"
                  onError={(e) => {
                    e.target.style.display = "none";
                    e.target.nextElementSibling.style.display = "flex";
                  }}
                />
              ) : null}

              <div className={`image-placeholder ${story.imageUrl ? "hidden" : ""}`}>
                <FaUser className="placeholder-icon" />
              </div>
              <div className="image-overlay"></div>
            </div>

            <div className="text-content">
              <div className="name-section">
                <h2 className="name">{story.name}</h2>
                <span className="category-tag">{story.category}</span>
              </div>

              <div className="story-details">
                <div className="detail-section">
                  <h3 className="section-title">Background</h3>
                  <div className="section-text-container">
                    <p className="section-text">{story.background}</p>
                  </div>
                </div>

                <div className="detail-section">
                  <h3 className="section-title">Achievements</h3>
                  <div className="section-text-container">
                    <p className="section-text">{story.achievements}</p>
                  </div>
                </div>

                {story.quotes && (
                  <div className="quote-section">
                    <FaQuoteLeft className="quote-icon" />
                    <div className="quote-container">
                      <blockquote className="quote">{story.quotes}</blockquote>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          <button className="arrow-btn right" onClick={nextStory}>
            <FaChevronRight />
          </button>
        </div>
      </div>

      <div className="controls">
        <div className="dot-indicators">
          {stories.map((_, i) => (
            <button
              key={i}
              className={`dot ${i === index ? "active" : ""}`}
              onClick={() => handleDotClick(i)}
            />
          ))}
        </div>
        <button 
          className="toggle-auto-btn"
          onClick={() => setIsAutoPlaying(!isAutoPlaying)}
        >
          {isAutoPlaying ? "⏸ Pause Auto" : "▶️ Resume Auto"}
        </button>
      </div>
    </div>
  );
}