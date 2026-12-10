import React, { useState, useRef, useEffect } from "react";
import "./Stress.css";

const StressRelief = () => {
  const [activeTab, setActiveTab] = useState("quotes");
  const [currentQuoteIndex, setCurrentQuoteIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentSong, setCurrentSong] = useState(null);
  const [volume, setVolume] = useState(0.7);
  const [conversationHistory, setConversationHistory] = useState([]);
  const [textInput, setTextInput] = useState("");
  const [currentMood, setCurrentMood] = useState("");
  const [moodHistory, setMoodHistory] = useState([]);
  const [favoriteQuotes, setFavoriteQuotes] = useState([]);
  const [favoriteSongs, setFavoriteSongs] = useState([]);
  const [completedExercises, setCompletedExercises] = useState([]);
  const [streak, setStreak] = useState(0);
  const [showMoodModal, setShowMoodModal] = useState(false);
  const [breathingActive, setBreathingActive] = useState(false);
  const [breathingPhase, setBreathingPhase] = useState("inhale");
  const [selectedExercise, setSelectedExercise] = useState(null);
  const [exerciseTimer, setExerciseTimer] = useState(0);
  const [showQuoteAnimation, setShowQuoteAnimation] = useState(false);
  const audioRef = useRef(null);
  const exerciseIntervalRef = useRef(null);

  const quotes = [
    { text: "The greatest weapon against stress is our ability to choose one thought over another.", author: "William James", category: "mindset" },
    { text: "Stress is caused by being 'here' but wanting to be 'there'.", author: "Eckhart Tolle", category: "presence" },
    { text: "You don't have to control your thoughts. You just have to stop letting them control you.", author: "Dan Millman", category: "mindfulness" },
    { text: "The time to relax is when you don't have time for it.", author: "Sydney J. Harris", category: "self-care" },
    { text: "In times of stress, the best thing we can do for each other is to listen.", author: "Fred Rogers", category: "connection" },
    { text: "Success is not final, failure is not fatal: it is the courage to continue that counts.", author: "Winston Churchill", category: "resilience" },
    { text: "The mind is everything. What you think you become.", author: "Buddha", category: "mindset" },
    { text: "Peace comes from within. Do not seek it without.", author: "Buddha", category: "inner-peace" }
  ];

  const music = [
    { id: 1, title: "Weightless", artist: "Marconi Union", url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3", duration: "8:12", mood: "calm" },
    { id: 2, title: "Clair de Lune", artist: "Claude Debussy", url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3", duration: "5:08", mood: "peaceful" },
    { id: 3, title: "River Flows in You", artist: "Yiruma", url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3", duration: "3:28", mood: "gentle" },
    { id: 4, title: "Spiegel im Spiegel", artist: "Arvo Pärt", url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3", duration: "10:02", mood: "meditative" },
    { id: 5, title: "Gymnopédie No.1", artist: "Erik Satie", url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3", duration: "3:18", mood: "melancholic" }
  ];

  const exercises = [
    { 
      name: "Deep Breathing", 
      duration: "5 min", 
      difficulty: "beginner",
      category: "breathing",
      steps: ["Sit comfortably with your back straight", "Close your eyes and relax your shoulders", "Inhale slowly through your nose for 4 counts", "Hold your breath for 4 counts", "Exhale slowly through your mouth for 6 counts", "Repeat for 5-10 cycles"],
      benefits: ["Reduces anxiety", "Lowers blood pressure", "Improves focus"]
    },
    { 
      name: "Progressive Muscle Relaxation", 
      duration: "10 min", 
      difficulty: "intermediate",
      category: "relaxation",
      steps: ["Lie down comfortably on your back", "Start with your toes - tense for 5 seconds", "Release and feel the relaxation", "Work your way up through each muscle group", "End with facial muscles", "Enjoy the full-body relaxation"],
      benefits: ["Releases physical tension", "Improves body awareness", "Promotes deep relaxation"]
    },
    { 
      name: "Mindful Walking", 
      duration: "15 min", 
      difficulty: "beginner",
      category: "mindfulness",
      steps: ["Find a quiet space to walk slowly", "Focus on the sensation of your feet touching the ground", "Notice the movement of your body", "Observe your surroundings without judgment", "Return focus to your walking when mind wanders", "Practice for the full duration"],
      benefits: ["Connects mind and body", "Reduces rumination", "Increases present moment awareness"]
    },
    { 
      name: "5-4-3-2-1 Grounding", 
      duration: "5 min", 
      difficulty: "beginner",
      category: "grounding",
      steps: ["Pause and take a deep breath", "Name 5 things you can see around you", "Name 4 things you can physically feel", "Name 3 things you can hear", "Name 2 things you can smell", "Name 1 thing you can taste"],
      benefits: ["Anchors you in present", "Reduces panic symptoms", "Easy to do anywhere"]
    },
    {
      name: "Body Scan Meditation",
      duration: "20 min",
      difficulty: "intermediate", 
      category: "meditation",
      steps: ["Lie down comfortably", "Bring attention to your toes", "Slowly scan up through your body", "Notice sensations without judgment", "Release tension as you go", "End with full body awareness"],
      benefits: ["Deep relaxation", "Body-mind connection", "Stress release"]
    }
  ];

  const moods = [
    { emoji: "😊", label: "Happy", color: "#FFD700" },
    { emoji: "😌", label: "Calm", color: "#87CEEB" },
    { emoji: "😔", label: "Sad", color: "#6495ED" },
    { emoji: "😰", label: "Anxious", color: "#FFA500" },
    { emoji: "😤", label: "Frustrated", color: "#FF6347" },
    { emoji: "😴", label: "Tired", color: "#9370DB" }
  ];

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const handleEnded = () => {
      setIsPlaying(false);
      setCurrentSong(null);
    };

    audio.addEventListener("ended", handleEnded);
    return () => audio.removeEventListener("ended", handleEnded);
  }, [currentSong]);

  useEffect(() => {
    // Load saved data from localStorage
    const savedMoodHistory = localStorage.getItem('moodHistory');
    const savedFavoriteQuotes = localStorage.getItem('favoriteQuotes');
    const savedFavoriteSongs = localStorage.getItem('favoriteSongs');
    const savedCompletedExercises = localStorage.getItem('completedExercises');
    const savedStreak = localStorage.getItem('stressStreak');

    if (savedMoodHistory) setMoodHistory(JSON.parse(savedMoodHistory));
    if (savedFavoriteQuotes) setFavoriteQuotes(JSON.parse(savedFavoriteQuotes));
    if (savedFavoriteSongs) setFavoriteSongs(JSON.parse(savedFavoriteSongs));
    if (savedCompletedExercises) setCompletedExercises(JSON.parse(savedCompletedExercises));
    if (savedStreak) setStreak(parseInt(savedStreak));
  }, []);

  useEffect(() => {
    // Save mood history to localStorage
    localStorage.setItem('moodHistory', JSON.stringify(moodHistory));
  }, [moodHistory]);

  useEffect(() => {
    // Save favorites to localStorage
    localStorage.setItem('favoriteQuotes', JSON.stringify(favoriteQuotes));
  }, [favoriteQuotes]);

  useEffect(() => {
    // Save favorites to localStorage
    localStorage.setItem('favoriteSongs', JSON.stringify(favoriteSongs));
  }, [favoriteSongs]);

  useEffect(() => {
    // Save completed exercises to localStorage
    localStorage.setItem('completedExercises', JSON.stringify(completedExercises));
  }, [completedExercises]);

  useEffect(() => {
    // Save streak to localStorage
    localStorage.setItem('stressStreak', streak.toString());
  }, [streak]);

  useEffect(() => {
    if (breathingActive) {
      const interval = setInterval(() => {
        setBreathingPhase(prev => {
          if (prev === "inhale") return "hold";
          if (prev === "hold") return "exhale";
          return "inhale";
        });
      }, 4000);
      return () => clearInterval(interval);
    }
  }, [breathingActive]);

  useEffect(() => {
    if (selectedExercise && exerciseTimer > 0) {
      exerciseIntervalRef.current = setInterval(() => {
        setExerciseTimer(prev => prev - 1);
      }, 1000);
    } else if (exerciseTimer === 0 && selectedExercise) {
      completeExercise(selectedExercise);
    }
    return () => clearInterval(exerciseIntervalRef.current);
  }, [exerciseTimer, selectedExercise]);

  const handlePlayPause = (song) => {
    const audio = audioRef.current;
    
    if (currentSong?.id === song.id) {
      if (isPlaying) {
        audio.pause();
        setIsPlaying(false);
      } else {
        audio.play();
        setIsPlaying(true);
      }
    } else {
      setCurrentSong(song);
      setIsPlaying(true);
      setTimeout(() => audio.play(), 100);
    }
  };

  const getNextQuote = () => {
    setShowQuoteAnimation(true);
    setTimeout(() => setShowQuoteAnimation(false), 500);
    const newIndex = (currentQuoteIndex + 1) % quotes.length;
    setCurrentQuoteIndex(newIndex);
  };

  const getPreviousQuote = () => {
    setShowQuoteAnimation(true);
    setTimeout(() => setShowQuoteAnimation(false), 500);
    const newIndex = currentQuoteIndex === 0 ? quotes.length - 1 : currentQuoteIndex - 1;
    setCurrentQuoteIndex(newIndex);
  };

  const toggleFavoriteQuote = () => {
    const currentQuote = quotes[currentQuoteIndex];
    const quoteId = `${currentQuote.text}-${currentQuote.author}`;
    
    if (favoriteQuotes.includes(quoteId)) {
      setFavoriteQuotes(prev => prev.filter(id => id !== quoteId));
    } else {
      setFavoriteQuotes(prev => [...prev, quoteId]);
    }
  };

  const toggleFavoriteSong = (songId) => {
    if (favoriteSongs.includes(songId)) {
      setFavoriteSongs(prev => prev.filter(id => id !== songId));
    } else {
      setFavoriteSongs(prev => [...prev, songId]);
    }
  };

  const selectMood = (mood) => {
    setCurrentMood(mood);
    const newEntry = {
      mood: mood.label,
      timestamp: new Date().toISOString(),
      emoji: mood.emoji
    };
    setMoodHistory(prev => [...prev.slice(-6), newEntry]);
    
    // Update streak
    const today = new Date().toDateString();
    const lastEntry = moodHistory[moodHistory.length - 1];
    if (lastEntry && new Date(lastEntry.timestamp).toDateString() === today) {
      // Already logged today
    } else {
      setStreak(prev => prev + 1);
    }
    
    setShowMoodModal(false);
  };

  const startExercise = (exercise) => {
    setSelectedExercise(exercise);
    const durationInSeconds = parseInt(exercise.duration) * 60;
    setExerciseTimer(durationInSeconds);
  };

  const completeExercise = (exercise) => {
    if (!completedExercises.find(e => e.name === exercise.name)) {
      setCompletedExercises(prev => [...prev, { 
        name: exercise.name, 
        completedAt: new Date().toISOString(),
        category: exercise.category
      }]);
    }
    setSelectedExercise(null);
    setExerciseTimer(0);
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getRecommendedContent = () => {
    if (!currentMood) return [];
    
    const recommendations = {
      "Anxious": ["Deep Breathing", "Weightless", "5-4-3-2-1 Grounding"],
      "Sad": ["Clair de Lune", "Mindful Walking", "Progressive Muscle Relaxation"],
      "Frustrated": ["Deep Breathing", "River Flows in You", "Progressive Muscle Relaxation"],
      "Tired": ["Body Scan Meditation", "Gymnopédie No.1", "Mindful Walking"],
      "Happy": ["Mindful Walking", "River Flows in You"],
      "Calm": ["Body Scan Meditation", "Spiegel im Spiegel"]
    };
    
    return recommendations[currentMood.label] || [];
  };

  const handleAIResponse = (userInput) => {
    if (!userInput.trim()) return;

    const responses = {
      stress: "Take a deep breath. You're stronger than this moment. Try the 4-7-8 breathing technique.",
      sad: "It's okay to feel sad. This feeling is temporary. You're not alone in this.",
      tired: "Rest is productive. Take a 15-minute break or try some light stretching.",
      angry: "Count to 10. Your peace is more important than this anger.",
      happy: "That's wonderful! Your positive energy is inspiring. Keep shining!",
      default: "I'm here for you. Whatever you're feeling, know that this too shall pass."
    };

    const lowerInput = userInput.toLowerCase();
    let responseText = responses.default;

    if (lowerInput.includes("stress") || lowerInput.includes("anxious")) {
      responseText = responses.stress;
    } else if (lowerInput.includes("sad") || lowerInput.includes("depressed")) {
      responseText = responses.sad;
    } else if (lowerInput.includes("tired") || lowerInput.includes("exhausted")) {
      responseText = responses.tired;
    } else if (lowerInput.includes("angry") || lowerInput.includes("mad")) {
      responseText = responses.angry;
    } else if (lowerInput.includes("happy") || lowerInput.includes("good")) {
      responseText = responses.happy;
    }

    setConversationHistory(prev => [
      ...prev,
      { type: "user", text: userInput },
      { type: "ai", text: responseText }
    ]);
    setTextInput("");
  };

  const tabs = [
    { id: "dashboard", label: "Dashboard", icon: "📊" },
    { id: "quotes", label: "Quotes", icon: "🌟" },
    { id: "music", label: "Music", icon: "🎵" },
    { id: "exercises", label: "Exercises", icon: "🧘" },
    { id: "chat", label: "AI Helper", icon: "🤖" }
  ];

  return (
    <div className="stress-relief">
      <div className="stress-header">
        <div className="header-content">
          <div className="header-text">
            <h1>Mindful Moments</h1>
            <p>Your personal wellness sanctuary</p>
          </div>
          <div className="header-stats">
            <div className="stat-card">
              <span className="stat-number">{streak}</span>
              <span className="stat-label">Day Streak</span>
            </div>
            <div className="stat-card">
              <span className="stat-number">{completedExercises.length}</span>
              <span className="stat-label">Completed</span>
            </div>
          </div>
        </div>
        <button 
          className="mood-tracker-btn"
          onClick={() => setShowMoodModal(true)}
        >
          <span className="mood-emoji">{currentMood ? currentMood.emoji : "😊"}</span>
          <span>How are you feeling?</span>
        </button>
      </div>

      <div className="tab-navigation">
        {tabs.map(tab => (
          <button
            key={tab.id}
            className={`tab-btn ${activeTab === tab.id ? "active" : ""}`}
            onClick={() => setActiveTab(tab.id)}
          >
            <span className="tab-icon">{tab.icon}</span>
            <span className="tab-label">{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Mood Modal */}
      {showMoodModal && (
        <div className="mood-modal-overlay" onClick={() => setShowMoodModal(false)}>
          <div className="mood-modal" onClick={(e) => e.stopPropagation()}>
            <h3>How are you feeling today?</h3>
            <div className="mood-grid">
              {moods.map(mood => (
                <button
                  key={mood.label}
                  className="mood-option"
                  onClick={() => selectMood(mood)}
                  style={{ '--mood-color': mood.color }}
                >
                  <span className="mood-emoji-large">{mood.emoji}</span>
                  <span className="mood-label">{mood.label}</span>
                </button>
              ))}
            </div>
            <button className="close-mood-modal" onClick={() => setShowMoodModal(false)}>
              ×
            </button>
          </div>
        </div>
      )}

      <div className="tab-content">
        {activeTab === "dashboard" && (
          <div className="dashboard-content">
            <div className="dashboard-grid">
              <div className="dashboard-card mood-overview">
                <h3>Current Mood</h3>
                <div className="current-mood-display">
                  <span className="mood-emoji-large">
                    {currentMood ? currentMood.emoji : "😊"}
                  </span>
                  <span className="mood-text">
                    {currentMood ? currentMood.label : "Not set"}
                  </span>
                </div>
                <div className="mood-history">
                  <h4>Recent Moods</h4>
                  <div className="mood-timeline">
                    {moodHistory.slice(-7).map((entry, index) => (
                      <div key={index} className="mood-entry">
                        <span className="mood-emoji">{entry.emoji}</span>
                        <span className="mood-time">
                          {new Date(entry.timestamp).toLocaleDateString()}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="dashboard-card recommendations">
                <h3>Recommended for You</h3>
                {currentMood ? (
                  <div className="recommendation-list">
                    {getRecommendedContent().map((item, index) => (
                      <div key={index} className="recommendation-item">
                        <span className="rec-icon">
                          {music.find(s => s.title === item) ? "🎵" : "🧘"}
                        </span>
                        <span className="rec-name">{item}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="no-recommendations">
                    Set your mood to get personalized recommendations
                  </p>
                )}
              </div>

              <div className="dashboard-card quick-actions">
                <h3>Quick Actions</h3>
                <div className="action-buttons">
                  <button 
                    className="quick-action-btn breathing"
                    onClick={() => setBreathingActive(!breathingActive)}
                  >
                    <span className="action-icon">🫁</span>
                    <span>Quick Breathing</span>
                  </button>
                  <button 
                    className="quick-action-btn"
                    onClick={() => setActiveTab("quotes")}
                  >
                    <span className="action-icon">💭</span>
                    <span>Daily Quote</span>
                  </button>
                  <button 
                    className="quick-action-btn"
                    onClick={() => setActiveTab("music")}
                  >
                    <span className="action-icon">🎧</span>
                    <span>Relaxing Music</span>
                  </button>
                </div>
              </div>

              <div className="dashboard-card progress">
                <h3>Your Progress</h3>
                <div className="progress-stats">
                  <div className="progress-item">
                    <span className="progress-label">Favorite Quotes</span>
                    <span className="progress-value">{favoriteQuotes.length}</span>
                  </div>
                  <div className="progress-item">
                    <span className="progress-label">Favorite Songs</span>
                    <span className="progress-value">{favoriteSongs.length}</span>
                  </div>
                  <div className="progress-item">
                    <span className="progress-label">Exercises Completed</span>
                    <span className="progress-value">{completedExercises.length}</span>
                  </div>
                </div>
              </div>
            </div>

            {breathingActive && (
              <div className="breathing-exercise">
                <div className="breathing-circle">
                  <div className={`breathing-inner ${breathingPhase}`}></div>
                </div>
                <p className="breathing-text">
                  {breathingPhase === "inhale" && "Breathe In..."}
                  {breathingPhase === "hold" && "Hold..."}
                  {breathingPhase === "exhale" && "Breathe Out..."}
                </p>
                <button 
                  className="stop-breathing"
                  onClick={() => setBreathingActive(false)}
                >
                  Stop
                </button>
              </div>
            )}
          </div>
        )}

        {activeTab === "quotes" && (
          <div className="quotes-content">
            <div className="quotes-header">
              <h2>Daily Inspiration</h2>
              <div className="quote-controls">
                <button 
                  className={`favorite-btn ${favoriteQuotes.includes(`${quotes[currentQuoteIndex].text}-${quotes[currentQuoteIndex].author}`) ? 'favorited' : ''}`}
                  onClick={toggleFavoriteQuote}
                >
                  {favoriteQuotes.includes(`${quotes[currentQuoteIndex].text}-${quotes[currentQuoteIndex].author}`) ? "❤️" : "🤍"}
                </button>
              </div>
            </div>
            
            <div className={`quote-card ${showQuoteAnimation ? 'animate' : ''}`}>
              <div className="quote-category">{quotes[currentQuoteIndex].category}</div>
              <p className="quote-text">"{quotes[currentQuoteIndex].text}"</p>
              <p className="quote-author">— {quotes[currentQuoteIndex].author}</p>
            </div>
            
            <div className="quote-navigation">
              <button className="nav-btn prev" onClick={getPreviousQuote}>
                ← Previous
              </button>
              <button className="nav-btn next" onClick={getNextQuote}>
                Next →
              </button>
            </div>

            <div className="quotes-grid">
              <h3>Your Favorite Quotes</h3>
              {favoriteQuotes.length > 0 ? (
                <div className="favorites-grid">
                  {favoriteQuotes.map((quoteId, index) => {
                    const [text, author] = quoteId.split('-');
                    const quote = quotes.find(q => q.text === text && q.author === author);
                    return quote ? (
                      <div key={index} className="favorite-quote-card">
                        <p className="favorite-quote-text">"{quote.text}"</p>
                        <p className="favorite-quote-author">— {quote.author}</p>
                      </div>
                    ) : null;
                  })}
                </div>
              ) : (
                <p className="no-favorites">No favorite quotes yet. Click the heart icon to save quotes!</p>
              )}
            </div>
          </div>
        )}

        {activeTab === "music" && (
          <div className="music-content">
            <div className="music-header">
              <h2>Relaxing Melodies</h2>
              <div className="volume-control">
                <span>🔊</span>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.1"
                  value={volume}
                  onChange={(e) => setVolume(parseFloat(e.target.value))}
                />
                <span>{Math.round(volume * 100)}%</span>
              </div>
            </div>
            
            <div className="music-grid">
              {music.map(song => (
                <div key={song.id} className={`music-card ${currentSong?.id === song.id ? "playing" : ""}`}>
                  <div className="music-card-header">
                    <div className="album-art">
                      <div className="album-placeholder">
                        <span>🎵</span>
                      </div>
                    </div>
                    <button 
                      className="favorite-btn music-favorite"
                      onClick={() => toggleFavoriteSong(song.id)}
                    >
                      {favoriteSongs.includes(song.id) ? "❤️" : "🤍"}
                    </button>
                  </div>
                  
                  <div className="music-info">
                    <h4>{song.title}</h4>
                    <p className="artist">{song.artist}</p>
                    <div className="music-meta">
                      <span className="duration">{song.duration}</span>
                      <span className="mood-tag">{song.mood}</span>
                    </div>
                  </div>
                  
                  <div className="music-controls">
                    <button 
                      className="play-btn"
                      onClick={() => handlePlayPause(song)}
                    >
                      {currentSong?.id === song.id && isPlaying ? "⏸️" : "▶️"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
            
            <div className="favorites-section">
              <h3>Your Favorite Songs</h3>
              {favoriteSongs.length > 0 ? (
                <div className="favorites-music-grid">
                  {favoriteSongs.map(songId => {
                    const song = music.find(s => s.id === songId);
                    return song ? (
                      <div key={songId} className="favorite-music-card">
                        <h4>{song.title}</h4>
                        <p>{song.artist}</p>
                        <button 
                          className="play-btn small"
                          onClick={() => handlePlayPause(song)}
                        >
                          {currentSong?.id === song.id && isPlaying ? "⏸️" : "▶️"}
                        </button>
                      </div>
                    ) : null;
                  })}
                </div>
              ) : (
                <p className="no-favorites">No favorite songs yet. Click the heart icon to save songs!</p>
              )}
            </div>
            
            <audio ref={audioRef} src={currentSong?.url} />
          </div>
        )}

        {activeTab === "chat" && (
          <div className="chat-content">
            <div className="chat-messages">
              {conversationHistory.length === 0 ? (
                <div className="empty-chat">
                  <p>Hi! I'm here to help you manage stress. How are you feeling today?</p>
                </div>
              ) : (
                conversationHistory.map((msg, index) => (
                  <div key={index} className={`message ${msg.type}`}>
                    <p>{msg.text}</p>
                  </div>
                ))
              )}
            </div>
            
            <div className="chat-input">
              <input
                type="text"
                value={textInput}
                onChange={(e) => setTextInput(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && handleAIResponse(textInput)}
                placeholder="How are you feeling?"
                maxLength={200}
              />
              <button onClick={() => handleAIResponse(textInput)} disabled={!textInput.trim()}>
                Send
              </button>
            </div>
          </div>
        )}

        {activeTab === "exercises" && (
          <div className="exercises-content">
            <div className="exercises-header">
              <h2>Wellness Exercises</h2>
              <div className="exercise-filters">
                <button className="filter-btn active">All</button>
                <button className="filter-btn">Breathing</button>
                <button className="filter-btn">Meditation</button>
                <button className="filter-btn">Relaxation</button>
              </div>
            </div>

            {selectedExercise && (
              <div className="exercise-active">
                <div className="exercise-timer">
                  <h3>{selectedExercise.name}</h3>
                  <div className="timer-display">
                    <span className="timer-time">{formatTime(exerciseTimer)}</span>
                    <div className="timer-progress">
                      <div 
                        className="timer-progress-bar"
                        style={{ 
                          width: `${((parseInt(selectedExercise.duration) * 60 - exerciseTimer) / (parseInt(selectedExercise.duration) * 60)) * 100}%` 
                        }}
                      ></div>
                    </div>
                  </div>
                  <div className="exercise-steps-active">
                    {selectedExercise.steps.map((step, index) => (
                      <div key={index} className="step-item">
                        <span className="step-number">{index + 1}</span>
                        <span className="step-text">{step}</span>
                      </div>
                    ))}
                  </div>
                  <button 
                    className="stop-exercise-btn"
                    onClick={() => completeExercise(selectedExercise)}
                  >
                    Complete Exercise
                  </button>
                </div>
              </div>
            )}

            <div className="exercises-grid">
              {exercises.map((exercise, index) => (
                <div key={index} className="exercise-card">
                  <div className="exercise-header">
                    <h4>{exercise.name}</h4>
                    <div className="exercise-meta">
                      <span className="duration">⏱️ {exercise.duration}</span>
                      <span className={`difficulty ${exercise.difficulty}`}>{exercise.difficulty}</span>
                    </div>
                  </div>
                  
                  <div className="exercise-category">
                    <span className="category-tag">{exercise.category}</span>
                  </div>

                  <div className="exercise-benefits">
                    <h5>Benefits:</h5>
                    <ul>
                      {exercise.benefits.map((benefit, benefitIndex) => (
                        <li key={benefitIndex}>{benefit}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="exercise-actions">
                    <button 
                      className="start-exercise-btn"
                      onClick={() => startExercise(exercise)}
                      disabled={selectedExercise?.name === exercise.name}
                    >
                      {selectedExercise?.name === exercise.name ? 'In Progress...' : 'Start Exercise'}
                    </button>
                    {completedExercises.find(e => e.name === exercise.name) && (
                      <span className="completed-badge">✅ Completed</span>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="completed-exercises">
              <h3>Completed Exercises</h3>
              {completedExercises.length > 0 ? (
                <div className="completed-list">
                  {completedExercises.map((exercise, index) => (
                    <div key={index} className="completed-item">
                      <span className="completed-name">{exercise.name}</span>
                      <span className="completed-date">
                        {new Date(exercise.completedAt).toLocaleDateString()}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="no-completed">No exercises completed yet. Start your wellness journey!</p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default StressRelief;