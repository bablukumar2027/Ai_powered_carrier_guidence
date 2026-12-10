import React, { useState, useRef, useEffect } from 'react';
import './AIChatbot.css';

const AIChatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      type: 'bot',
      text: '👋 Hello! I\'m your Mardarshak assistant. I can help you with information about our platform, government vs private institutes, website flow, and answer any questions you have. How can I assist you today?'
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [showPredefined, setShowPredefined] = useState(true);
  const messagesEndRef = useRef(null);

  const predefinedQuestions = [
    'How are government institutes better than private institutes?',
    'What is the motive of this website?',
    'What is the flow of this website to use?',
    'How do students register on the platform?',
    'What services are available for students?',
    'How can NGOs participate?',
    'What government services are offered?'
  ];

  const predefinedAnswers = {
    'how are government institutes better than private institutes?': 'Government institutes offer several advantages:\n\n🏛️ **Affordability**: Lower tuition fees and more scholarship opportunities\n\n📚 **Quality Education**: Standardized curriculum with experienced faculty\n\n🎓 **Recognition**: Government degrees have wider acceptance\n\n💼 **Job Opportunities**: Better placement opportunities in public sector\n\n🏫 **Infrastructure**: Well-established campuses with modern facilities\n\n🔬 **Research**: Strong focus on research and development\n\nGovernment institutes provide quality education at affordable costs, making higher education accessible to all students regardless of their financial background.',
    
    'what is the motive of this website?': '🎯 **Our Mission**: To create a comprehensive educational ecosystem that bridges the gap between students, educational institutions, government bodies, and NGOs.\n\n📚 **Key Objectives**:\n\n• **Student Empowerment**: Provide access to quality educational resources, scholarships, and skill development programs\n\n• **Institutional Support**: Help colleges and schools manage their operations efficiently\n\n• **Government Integration**: Facilitate government initiatives and reach students effectively\n\n• **NGO Collaboration**: Enable NGOs to contribute to educational development\n\n• **Career Guidance**: Provide resume building, counseling, and placement support\n\n• **Equal Opportunity**: Ensure quality education reaches every student, especially girls and underprivileged sections\n\nOur platform aims to create a unified educational ecosystem where every stakeholder can contribute to and benefit from quality education.',
    
    'what is the flow of this website to use?': '🔄 **Website Flow & Usage Guide**:\n\n**1. Role Selection** 🎭\n• Choose your role: Student, Government, NGO, or Institution\n\n**2. Registration** 📝\n• Create account with your email and basic details\n• Complete profile based on your role\n\n**3. Dashboard Access** 📊\n• Get personalized dashboard with relevant features\n• Access role-specific tools and services\n\n**4. Student Flow** 👨‍🎓\n• Browse scholarships and apply\n• Access e-books and study materials\n• Register for workshops and events\n• Get resume analysis and career guidance\n• Request counseling sessions\n\n**5. Government Flow** 🏛️\n• Manage scholarships and bank loans\n• Upload educational resources\n• Create and manage exams\n• Monitor women\'s safety complaints\n• View girls\' support workshops\n\n**6. NGO Flow** 🤝\n• Create workshops and events\n• Manage student requests\n• Post announcements\n• Handle volunteer applications\n\n**7. Institution Flow** 🏫\n• Manage student data\n• Track attendance\n• Create exams and quizzes\n• Monitor student progress\n\nThe platform is designed to be intuitive and user-friendly, with each role having specific features tailored to their needs.',
    
    'how do students register on the platform?': '👨‍🎓 **Student Registration Process**:\n\n**Step 1**: Visit the platform and click on "Student" role\n\n**Step 2**: Fill the registration form with:\n• Personal details (name, email, phone)\n• Educational information\n• Academic background\n\n**Step 3**: Verify your email address\n\n**Step 4**: Complete your profile with:\n• Academic interests\n• Career goals\n• Skills and qualifications\n\n**Step 5**: Access your student dashboard to:\n• Browse available scholarships\n• Apply for workshops\n• Access study materials\n• Get career guidance\n\n**Documents Required**:\n• Academic certificates\n• ID proof\n• Photograph\n• Income certificate (for scholarships)\n\nOnce registered, students can access all features including scholarship applications, workshop registrations, counseling sessions, and career guidance services.',
    
    'what services are available for students?': '🎓 **Student Services**:\n\n📚 **Educational Resources**:\n• E-books and study materials\n• Previous year papers\n• Subject-wise notes\n\n💰 **Financial Support**:\n• Government scholarships\n• Bank loan assistance\n• Fee waiver programs\n\n🛠️ **Skill Development**:\n• Workshops and seminars\n• Skill training programs\n• Career counseling\n\n🏥 **Wellness Support**:\n• Stress management resources\n• Mental health counseling\n• Women\'s safety support\n\n📋 **Career Services**:\n• Resume building tools\n• Interview preparation\n• Job placement assistance\n\n🎯 **Academic Support**:\n• Exam preparation\n• Quiz competitions\n• Performance tracking\n\n👩 **Girls Support**:\n• Special workshops for girls\n• Women empowerment programs\n• Safety resources\n\nAll services are designed to support students\' holistic development and academic success.',
    
    'how can ngos participate?': '🤝 **NGO Participation**:\n\n**Registration Process**:\n1. Sign up as an NGO organization\n2. Provide organization details and credentials\n3. Get verified by platform administrators\n\n**Services NGOs Can Offer**:\n\n📢 **Announcements**:\n• Post educational updates\n• Share scholarship information\n• Community outreach programs\n\n🎯 **Workshops & Events**:\n• Conduct skill development workshops\n• Organize career guidance sessions\n• Host educational seminars\n\n📋 **Student Support**:\n• Handle student requests\n• Provide counseling services\n• Mentorship programs\n\n🤲 **Volunteer Management**:\n• Recruit volunteers\n• Manage volunteer applications\n• Coordinate volunteer activities\n\n📊 **Impact Tracking**:\n• Monitor program effectiveness\n• Track student engagement\n• Generate impact reports\n\nNGOs play a crucial role in bridging educational gaps and providing additional support to students beyond traditional classroom education.',
    
    'what government services are offered?': '🏛️ **Government Services**:\n\n📚 **Educational Management**:\n• E-book library management\n• Educational resource distribution\n• Study material uploads\n\n💰 **Financial Programs**:\n• Scholarship management\n• Bank loan facilitation\n• Financial aid programs\n\n📝 **Academic Administration**:\n• Exam creation and management\n• Result processing\n• Academic calendar management\n\n🛡️ **Student Welfare**:\n• Women\'s safety complaint management\n• Girls\' support programs\n• Student grievance redressal\n\n📊 **Analytics & Monitoring**:\n• Student performance tracking\n• Program effectiveness analysis\n• Educational statistics\n\n🎯 **Special Initiatives**:\n• Girls\' empowerment workshops\n• Skill development programs\n• Career guidance initiatives\n\nGovernment services focus on ensuring quality education reaches every student while maintaining transparency and efficiency in educational administration.'
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const generateAIResponse = async (userMessage) => {
    const lowerMessage = userMessage.toLowerCase();
    
    // Check for predefined answers first
    for (const [question, answer] of Object.entries(predefinedAnswers)) {
      if (lowerMessage.includes(question.toLowerCase()) || 
          question.toLowerCase().includes(lowerMessage)) {
        return answer;
      }
    }

    // Generate contextual responses based on keywords
    if (lowerMessage.includes('government') && lowerMessage.includes('private')) {
      return predefinedAnswers['how are government institutes better than private institutes?'];
    }
    
    if (lowerMessage.includes('motive') || lowerMessage.includes('purpose') || lowerMessage.includes('mission')) {
      return predefinedAnswers['what is the motive of this website?'];
    }
    
    if (lowerMessage.includes('flow') || lowerMessage.includes('how to use') || lowerMessage.includes('process')) {
      return predefinedAnswers['what is the flow of this website to use?'];
    }
    
    if (lowerMessage.includes('register') || lowerMessage.includes('signup')) {
      return predefinedAnswers['how do students register on the platform?'];
    }
    
    if (lowerMessage.includes('services') || lowerMessage.includes('features')) {
      return predefinedAnswers['what services are available for students?'];
    }
    
    if (lowerMessage.includes('ngo')) {
      return predefinedAnswers['how can ngos participate?'];
    }
    
    if (lowerMessage.includes('government') && !lowerMessage.includes('private')) {
      return predefinedAnswers['what government services are offered?'];
    }

    // Default AI response for other questions
    const responses = [
      'I understand your question about "' + userMessage + '". This is a great question! Based on our platform\'s capabilities, I\'d recommend exploring the relevant section based on your role (Student, Government, NGO, or Institution). Each section has specific features designed to meet your needs. Could you please specify which aspect you\'d like to know more about?',
      
      'Thank you for asking about "' + userMessage + '". Our platform is designed to be comprehensive and user-friendly. For specific information about this topic, I suggest checking the relevant dashboard section or contacting our support team. Is there anything specific about our educational ecosystem you\'d like to explore?',
      
      'Regarding "' + userMessage + '" - this is an important aspect of educational development. Our platform provides various tools and resources to address different educational needs. Would you like me to guide you through the specific features available for your role, or do you have questions about any particular service?',
      
      'I appreciate your interest in "' + userMessage + '". Our educational platform aims to provide comprehensive solutions for students, institutions, government bodies, and NGOs. For detailed information about this topic, you can explore the relevant sections in your dashboard or ask me more specific questions about features you\'re interested in.'
    ];

    return responses[Math.floor(Math.random() * responses.length)];
  };

  const handleSendMessage = async () => {
    if (inputValue.trim() === '') return;

    const userMessage = inputValue.trim();
    setInputValue('');
    setIsTyping(true);

    // Add user message
    setMessages(prev => [...prev, { type: 'user', text: userMessage }]);

    // Generate and add bot response
    try {
      const botResponse = await generateAIResponse(userMessage);
      setTimeout(() => {
        setMessages(prev => [...prev, { type: 'bot', text: botResponse }]);
        setIsTyping(false);
      }, 1000 + Math.random() * 1000);
    } catch (error) {
      setTimeout(() => {
        setMessages(prev => [...prev, { 
          type: 'bot', 
          text: 'I apologize, but I\'m having trouble processing your request right now. Please try again or contact our support team for assistance.' 
        }]);
        setIsTyping(false);
      }, 1000);
    }
  };

  const handlePredefinedQuestion = (question) => {
    setInputValue(question);
    handleSendMessage();
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="ai-chatbot-container">
      {/* Chat Button */}
      <button 
        className={`chatbot-toggle ${isOpen ? 'active' : ''}`}
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Toggle chatbot"
      >
        {isOpen ? (
          <svg viewBox="0 0 24 24" fill="currentColor">
            <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
          </svg>
        ) : (
          <img 
            src="/logoo.jpg" 
            alt="Mardarshak" 
            className="chatbot-logo"
          />
        )}
        <span className="chat-badge">M</span>
      </button>

      {/* Chat Window */}
      {isOpen && (
        <div className="chatbot-window">
          <div className="chatbot-header">
            <div className="header-content">
              <h3>🤖 Mardarshak Assistant</h3>
              <p>Ask me anything about our platform</p>
            </div>
            <button 
              className="minimize-btn"
              onClick={() => setIsOpen(false)}
              aria-label="Minimize chatbot"
            >
              <svg viewBox="0 0 24 24" fill="currentColor">
                <path d="M19 13H5v-2h14v2z"/>
              </svg>
            </button>
          </div>

          <div className="chatbot-messages">
            {messages.map((message, index) => (
              <div key={index} className={`message ${message.type}`}>
                <div className="message-content">
                  {message.text.split('\n').map((line, lineIndex) => (
                    <p key={lineIndex}>{line}</p>
                  ))}
                </div>
              </div>
            ))}
            
            {isTyping && (
              <div className="message bot typing">
                <div className="typing-indicator">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>

          {/* Predefined Questions */}
          <div className="predefined-questions">
            <div className="questions-header">
              <p className="questions-label">💡 Quick Questions:</p>
              <button 
                className="clear-questions-btn"
                onClick={() => setShowPredefined(false)}
                aria-label="Clear predefined questions"
              >
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
                </svg>
              </button>
            </div>
            {showPredefined && (
              <div className="questions-grid">
                {predefinedQuestions.slice(0, 3).map((question, index) => (
                  <button
                    key={index}
                    className="question-btn"
                    onClick={() => handlePredefinedQuestion(question)}
                  >
                    {question}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="chatbot-input">
            <div className="input-container">
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Ask me anything..."
                className="message-input"
                disabled={isTyping}
              />
              <button
                onClick={handleSendMessage}
                disabled={isTyping || inputValue.trim() === ''}
                className="send-btn"
                aria-label="Send message"
              >
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/>
                </svg>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AIChatbot;