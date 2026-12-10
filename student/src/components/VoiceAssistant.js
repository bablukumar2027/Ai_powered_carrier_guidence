import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, Volume2, VolumeX } from 'lucide-react';
import './VoiceAssistant.css';

const VoiceAssistant = () => {
  console.log('VoiceAssistant component mounted');
  
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [conversation, setConversation] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  
  const recognitionRef = useRef(null);
  const synthRef = useRef(window.speechSynthesis);

  useEffect(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      const recognition = new SpeechRecognition();
      
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onresult = (event) => {
        const current = event.resultIndex;
        const transcript = event.results[current][0].transcript;
        setTranscript(transcript);

        if (event.results[current].isFinal) {
          handleUserInput(transcript);
        }
      };

      recognition.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      if (synthRef.current) {
        synthRef.current.cancel();
      }
    };
  }, []);

  const speak = (text) => {
    if (isMuted) return;
    
    if (synthRef.current) {
      synthRef.current.cancel();
      
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.9;
      utterance.pitch = 1;
      utterance.volume = 1;
      
      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      
      synthRef.current.speak(utterance);
    }
  };

  const getAIResponse = (userInput) => {
    const input = userInput.toLowerCase();
    
    // Website specific responses for Margdarshak
    if (input.includes('what type of website') || input.includes('what is this website') || input.includes('tell me about this website')) {
      return "Margdarshak is a comprehensive educational guidance platform that helps students with career counseling, scholarship information, exam preparation, and connects them with educational resources and mentors.";
    }
    
    if (input.includes('margdarshak')) {
      return "Margdarshak is your educational companion, guiding you toward a brighter future with personalized career guidance, scholarship opportunities, and academic support.";
    }
    
    if (input.includes('career') || input.includes('roadmap')) {
      return "I can help you explore different career paths! Our platform provides detailed career roadmaps, skill requirements, and guidance for various industries. Would you like to know about any specific career field?";
    }
    
    if (input.includes('scholarship')) {
      return "We offer comprehensive scholarship information including eligibility criteria, application deadlines, and guidance for various scholarships. Check our scholarship section for detailed information.";
    }
    
    if (input.includes('exam') || input.includes('preparation')) {
      return "Our exam preparation section provides study materials, practice tests, and expert guidance to help you excel in your exams. What exam are you preparing for?";
    }
    
    if (input.includes('counsellor') || input.includes('counseling')) {
      return "You can connect with experienced counselors who provide personalized guidance for academic and career-related concerns. Schedule a session through our connect counselor section.";
    }
    
    if (input.includes('stress') || input.includes('mental health')) {
      return "We prioritize student well-being! Our stress relief section offers resources, techniques, and support for maintaining good mental health during your academic journey.";
    }
    
    if (input.includes('ngo') || input.includes('support')) {
      return "Our NGO support hub connects students with various non-governmental organizations that provide educational support, resources, and assistance for students in need.";
    }
    
    if (input.includes('resume') || input.includes('ai resume')) {
      return "Use our AI-powered resume analyzer to get instant feedback on your resume. It helps you improve your resume to increase your chances of getting selected.";
    }
    
    if (input.includes('hello') || input.includes('hi') || input.includes('hey')) {
      return "Hello! Welcome to Margdarshak! How can I guide you today?";
    }
    
    if (input.includes('help') || input.includes('features')) {
      return "I can help you with: Career guidance, Scholarship information, Exam preparation, Counselor connections, Stress relief resources, NGO support, Resume analysis, and much more! What would you like to explore?";
    }
    
    if (input.includes('thank')) {
      return "You're welcome! Remember, I'm always here to help you on your educational journey. Keep learning and growing!";
    }
    
    if (input.includes('bye') || input.includes('goodbye')) {
      return "Goodbye! Keep working towards your dreams. Margdarshak will always be here to guide you!";
    }
    
    // Default response
    return "I'm here to help you with your educational journey at Margdarshak. You can ask me about careers, scholarships, exams, counseling, or any other educational guidance you need. How can I assist you today?";
  };

  const handleUserInput = (input) => {
    const userMessage = { type: 'user', text: input };
    const aiResponse = getAIResponse(input);
    const aiMessage = { type: 'ai', text: aiResponse };
    
    setConversation(prev => [...prev, userMessage, aiMessage]);
    setTranscript('');
    
    setTimeout(() => {
      speak(aiResponse);
    }, 500);
  };

  const toggleListening = () => {
    if (!recognitionRef.current) {
      alert('Speech recognition is not supported in your browser. Please try Chrome or Edge.');
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      recognitionRef.current.start();
      setIsListening(true);
      setTranscript('');
    }
  };

  const toggleMute = () => {
    setIsMuted(!isMuted);
    if (synthRef.current) {
      synthRef.current.cancel();
      setIsSpeaking(false);
    }
  };

  const startConversation = () => {
    setIsOpen(true);
    const welcomeMessage = "Radhe Radhe! Welcome to Margdarshak! How can I help you today?";
    const message = { type: 'ai', text: welcomeMessage };
    setConversation([message]);
    setTimeout(() => {
      speak(welcomeMessage);
    }, 500);
  };

  const stopConversation = () => {
    setIsOpen(false);
    setIsListening(false);
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
    if (synthRef.current) {
      synthRef.current.cancel();
    }
    setIsSpeaking(false);
    setConversation([]);
    setTranscript('');
  };

  return (
    <div className="voice-assistant">
      {/* Floating Voice Button */}
      {!isOpen && (
        <button
          className="voice-button"
          onClick={startConversation}
          title="Start Voice Assistant"
        >
          {Volume2 ? <Volume2 size={24} /> : <span style={{fontSize: '24px'}}>🎤</span>}
          <span style={{position: 'absolute', bottom: '-25px', fontSize: '12px', color: '#666'}}>Voice</span>
        </button>
      )}

      {/* Voice Assistant Panel */}
      {isOpen && (
        <div className="voice-panel">
          <div className="voice-header">
            <h3>Margdarshak Assistant</h3>
            <div className="voice-controls">
              <button
                className={`control-btn ${isMuted ? 'muted' : ''}`}
                onClick={toggleMute}
                title={isMuted ? 'Unmute' : 'Mute'}
              >
                {isMuted ? <VolumeX size={20} /> : <Volume2 size={20} />}
              </button>
              <button
                className="control-btn close-btn"
                onClick={stopConversation}
                title="Stop Assistant"
              >
                ×
              </button>
            </div>
          </div>

          <div className="conversation-area">
            {conversation.map((msg, index) => (
              <div key={index} className={`message ${msg.type}`}>
                {msg.text}
              </div>
            ))}
            
            {transcript && (
              <div className="message user transcript">
                {transcript}
              </div>
            )}
            
            {isListening && (
              <div className="listening-indicator">
                <span>Listening...</span>
                <div className="pulse-dots">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
              </div>
            )}
            
            {isSpeaking && (
              <div className="speaking-indicator">
                <span>Speaking...</span>
              </div>
            )}
          </div>

          <div className="voice-footer">
            <button
              className={`mic-button ${isListening ? 'listening' : ''}`}
              onClick={toggleListening}
              disabled={isSpeaking}
            >
              {isListening ? <MicOff size={24} /> : <Mic size={24} />}
            </button>
            <p className="mic-text">
              {isListening ? 'Tap to stop listening' : 'Tap to speak'}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default VoiceAssistant;