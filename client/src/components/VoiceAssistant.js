import React, { useState, useEffect, useRef } from 'react';
import './VoiceAssistant.css';

const VoiceAssistant = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [conversation, setConversation] = useState([]);
  const [selectedLanguage, setSelectedLanguage] = useState('en'); // 'en' or 'hi'
  const [silenceTimer, setSilenceTimer] = useState(null);
  
  const recognitionRef = useRef(null);
  const synthRef = useRef(window.speechSynthesis);

  useEffect(() => {
    // Load voices when component mounts
    const loadVoices = () => {
      const voices = synthRef.current.getVoices();
      console.log('Voices loaded:', voices.length);
    };

    if (synthRef.current) {
      synthRef.current.onvoiceschanged = loadVoices;
      loadVoices(); // Initial load
    }

    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      const recognition = new SpeechRecognition();
      
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = selectedLanguage === 'hi' ? 'hi-IN' : 'en-US';

      recognition.onresult = (event) => {
        const current = event.resultIndex;
        const transcript = event.results[current][0].transcript;
        console.log('Recognition result:', transcript, 'Is final:', event.results[current].isFinal);
        setTranscript(transcript);

        // Auto-update input field with live transcript
        const inputField = document.querySelector('.test-input');
        if (inputField) {
          inputField.value = transcript;
        }

        // Clear previous silence timer
        if (silenceTimer) {
          clearTimeout(silenceTimer);
        }

        if (event.results[current].isFinal) {
          console.log('Final transcript detected:', transcript);
          
          // Set new silence timer for auto-send
          const timer = setTimeout(() => {
            if (transcript.trim() && isListening) {
              console.log('Auto-sending due to silence:', transcript);
              handleUserInput(transcript);
              if (inputField) {
                inputField.value = '';
              }
              setTranscript('');
            }
          }, 2000); // 2 seconds of silence
          
          setSilenceTimer(timer);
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
  }, [selectedLanguage]);

  // Transliterate Hindi to English for better speech synthesis
  const transliterateHindiToEnglish = (hindiText) => {
    const transliterationMap = {
      'नमस्ते': 'Namaste',
      'मार्गदर्शक': 'Margdarshak',
      'स्वागत': 'swagat',
      'आपका': 'aapka',
      'मैं': 'main',
      'आज': 'aaj',
      'कैसे': 'kaise',
      'सहायता': 'sahayata',
      'कर': 'kar',
      'सकता': 'sakta',
      'हूँ': 'hoon',
      'धन्यवाद': 'dhanyavaad',
      'याद': 'yaad',
      'रखें': 'rakhein',
      'हमेशा': 'hamesha',
      'यहाँ': 'yahan',
      'शैक्षणिक': 'shaikshanik',
      'यात्रा': 'yatra',
      'में': 'mein',
      'सीखते': 'seekhte',
      'रहें': 'rahein',
      'बढ़ते': 'badhte',
      'अलविदा': 'alvida',
      'सपनों': 'sapnon',
      'की': 'ki',
      'ओर': 'aur',
      'काम': 'kaam',
      'रहते': 'rahte',
      'वेबसाइट': 'website',
      'क्या': 'kya',
      'है': 'hai',
      'बताओ': 'batao',
      'बारे': 'baare',
      'में': 'mein',
      'सरकारी': 'sarkari',
      'प्राइवेट': 'private',
      'कॉलेज': 'college',
      'फायदे': 'fayde',
      'कम': 'kam',
      'फीस': 'fees',
      'गुणवत्तापूर्ण': 'gunvattapurn',
      'शिक्षा': 'shiksha',
      'अनुभवी': 'anubhavi',
      'शिक्षकों': 'shikshakon',
      'नौकरी': 'naukri',
      'अवसर': 'avsar',
      'सार्वजनिक': 'sarvajanik',
      'क्षेत्र': 'kshetra',
      'डिग्री': 'degree',
      'मान्यता': 'manyata',
      'सस्ती': 'sasti',
      'पहुँच': 'pahunch',
      'सेवाएं': 'sevaen',
      'वित्तीय': 'vitteeya',
      'समर्थन': 'samarthan',
      'स्कॉलरशिप': 'scholarship',
      'कौशल': 'kaushal',
      'विकास': 'vikas',
      'कार्यशालाएं': 'karyashalaen',
      'करियर': 'career',
      'मार्गदर्शन': 'margdarshan',
      'पंजीकरण': 'panjeekaran',
      'प्रक्रिया': 'prakriya',
      'भूमिका': 'bhumika',
      'छात्र': 'chhatra',
      'सरकार': 'sarkar',
      'एनजीओ': 'NGO',
      'संस्थान': 'sansthan',
      'व्यक्तिगत': 'vyaktigat',
      'डैशबोर्ड': 'dashboard',
      'सुविधाएं': 'suvidhaen',
      'महिलाओं': 'mahilaon',
      'सशक्तिकरण': 'shashaktikaran',
      'सुरक्षा': 'suraksha',
      'कार्यक्रम': 'karyakram'
    };

    let transliteratedText = hindiText;
    Object.entries(transliterationMap).forEach(([hindi, english]) => {
      transliteratedText = transliteratedText.replace(new RegExp(hindi, 'g'), english);
    });
    
    return transliteratedText;
  };

  // Generate intelligent responses like ChatGPT
  const generateIntelligentResponse = (userInput, language) => {
    console.log('Generating intelligent response for:', userInput, 'Language:', language);
    
    const responses = {
      en: [
        `That's an interesting question about "${userInput}". Based on my understanding, I'd suggest exploring this topic further. Could you tell me more specifically what aspect you'd like to know about?`,
        
        `I understand you're asking about "${userInput}". This is a great topic! Let me help you with comprehensive information. What particular area would you like me to focus on?`,
        
        `Regarding "${userInput}" - this is important for your educational journey. I can provide detailed guidance. Would you like practical advice or theoretical information?`,
        
        `Thank you for asking about "${userInput}". This requires careful consideration. Let me break this down for you in a structured way. What's your current situation regarding this?`,
        
        `Your question about "${userInput}" shows you're thinking ahead! This is exactly the kind of proactive approach that leads to success. How can I tailor my response to your specific needs?`
      ],
      
      hi: [
        `"${userInput}" के बारे में यह एक दिलचस्प द प्रश्न है। मेरे विश्लेषण के अनुसार, मैं आपको इस विषय पर और अधिक जानकारी दे सकता हूँ। आप विशेष रूप से किस पहलू पर जानना चाहेंगे?`,
        
        `मैं समझ गया कि आप "${userInput}" के बारे में पूछ रहे हैं। यह एक बहुत अच्छा विषय है! मैं आपको विस्तृत जानकारी दे सकता हूँ। आप किस विशेष क्षेत्र पर ध्यान केंद्रित करना चाहेंगे?`,
        
 `""${userInput}" के संबंध में - यह आपकी शैक्षणिक यात्रा के लिए महत्वपूर्ण है। मैं विस्तृत मार्गदर्शन प्रदान कर सकता हूँ। क्या आप व्यावहारिक सलाह या सैद्धांतिक जानकारी चाहेंगे?`,
        
        `""${userInput}" के बारे में पूछने के लिए धन्यवाद। इसके लिए सावधानीपूर्वक विचार की आवश्यकता है। मैं इसे आपके लिए संरचित तरीके से समझाऊंगा। इस संबंध में आपकी वर्तमान स्थिति क्या है?`,
        
        `""${userInput}" के बारे में आपका प्रश्न दिखाता है कि आप आगे सोच रहे हैं! यह वही प्रकार का सकारात्मक दृष्टिकोण है जो सफलता की ओर ले जाता है। मैं अपनी प्रतिक्रिया को आपकी विशेष आवश्यकताओं के अनुसार कैसे अनुकूलित कर सकता हूँ?`
      ]
    };
    
    const languageResponses = responses[language] || responses.en;
    const randomResponse = languageResponses[Math.floor(Math.random() * languageResponses.length)];
    
    console.log('Generated intelligent response:', randomResponse);
    return randomResponse;
  };

  const speak = (text) => {
    if (isMuted) return;
    
    console.log('Speaking:', text, 'Language:', selectedLanguage); // Debug log
    
    if (synthRef.current) {
      synthRef.current.cancel();
      
      // For Hindi, use transliterated text for better speech
      const textToSpeak = selectedLanguage === 'hi' ? transliterateHindiToEnglish(text) : text;
      console.log('Text to speak:', textToSpeak);
      
      // Get best Indian female voice first
      const voices = synthRef.current.getVoices();
      console.log('Available voices:', voices.map(v => ({name: v.name, lang: v.lang})));
      
      let selectedVoice = null;
      
      // Priority 1: Indian English female voices
      selectedVoice = voices.find(voice => 
        (voice.lang.includes('en-IN') || voice.lang.includes('hi-IN')) &&
        (voice.name.includes('Female') || voice.name.includes('Woman') || voice.name.includes('Zira') || voice.name.includes('Heera') || voice.name.includes('Priya'))
      );
      
      // Priority 2: Google Indian English female
      if (!selectedVoice) {
        selectedVoice = voices.find(voice => 
          voice.name.includes('Google') && 
          voice.lang.includes('en-IN') &&
          (voice.name.includes('Female') || voice.name.includes('Woman'))
        );
      }
      
      // Priority 3: Microsoft Indian female voices
      if (!selectedVoice) {
        selectedVoice = voices.find(voice => 
          voice.name.includes('Microsoft') &&
          (voice.lang.includes('en-IN') || voice.lang.includes('hi-IN')) &&
          (voice.name.includes('Female') || voice.name.includes('Woman') || voice.name.includes('Heera'))
        );
      }
      
      // Priority 4: Any Indian female voice
      if (!selectedVoice) {
        selectedVoice = voices.find(voice => 
          (voice.lang.includes('en-IN') || voice.lang.includes('hi-IN')) &&
          (voice.name.includes('Female') || voice.name.includes('Woman'))
        );
      }
      
      // Priority 5: Any Indian voice
      if (!selectedVoice) {
        selectedVoice = voices.find(voice => 
          voice.lang.includes('en-IN') || voice.lang.includes('hi-IN')
        );
      }
      
      // Priority 6: US English female (Zira, etc)
      if (!selectedVoice) {
        selectedVoice = voices.find(voice => 
          voice.lang.includes('en-US') &&
          (voice.name.includes('Zira') || voice.name.includes('Female') || voice.name.includes('Woman') || voice.name.includes('Google'))
        );
      }
      
      // Priority 7: Any female voice
      if (!selectedVoice) {
        selectedVoice = voices.find(voice => 
          (voice.name.includes('Female') || voice.name.includes('Woman') || voice.name.includes('Girl')) &&
          voice.lang.includes('en')
        );
      }
      
      // Fallback to any English voice
      if (!selectedVoice) {
        selectedVoice = voices.find(voice => voice.lang.includes('en'));
      }
      
      const utterance = new SpeechSynthesisUtterance(textToSpeak);
      utterance.rate = selectedLanguage === 'hi' ? 0.8 : 0.9; // Slower for Hindi
      utterance.pitch = 1;
      utterance.volume = 1;
      utterance.lang = selectedVoice ? selectedVoice.lang : 'en-US'; // Use selected voice's language
      
      if (selectedVoice) {
        utterance.voice = selectedVoice;
        console.log('Selected voice:', selectedVoice.name, selectedVoice.lang);
        
        // Show voice info in conversation
        const voiceInfo = `🎤 Using ${selectedVoice.name} (${selectedVoice.lang})`;
        console.log(voiceInfo);
      } else {
        console.log('No suitable voice found, using default');
      }
      
      utterance.onstart = () => {
        console.log('Speech started');
        setIsSpeaking(true);
      };
      utterance.onend = () => {
        console.log('Speech ended');
        setIsSpeaking(false);
      };
      utterance.onerror = (event) => {
        console.error('Speech error:', event);
        setIsSpeaking(false);
      };
      
      synthRef.current.speak(utterance);
    } else {
      console.error('Speech synthesis not available');
    }
  };

  const getAIResponse = (userInput) => {
    console.log('Getting AI response for:', userInput, 'Language:', selectedLanguage);
    const input = userInput.toLowerCase().trim();
    
    // Predefined categories for quick access
    const categories = {
      streamSelection: {
        keywords: ['stream', 'subject', 'course', 'field', 'choose', 'select', 'science', 'commerce', 'arts', 'stream', 'धारा', 'विषय', 'कोर्स', 'चुनना', 'विज्ञान', 'वाणिज्य', 'कला'],
        response: selectedLanguage === 'hi' ? 
          "स्ट्रीम चुनने के लिए: अपनी रुचि, रुचि और करियर लक्ष्य का विश्लेषण करें। विज्ञान (इंजीनियरिंग, मेडिकल), वाणिज्य (B.Com, CA, MBA), कला (BA, MA) जैसे विकल्प हैं। मैं आपकी मदद कर सकता हूँ - आपकी 12वीं की रुचि और करियर लक्ष्य क्या है?" :
          "For stream selection: Analyze your interests, strengths and career goals. Options include Science (Engineering, Medical), Commerce (B.Com, CA, MBA), and Arts (BA, MA). I can help you choose - what are your 12th grade subjects and career interests?"
      },
      jobRelated: {
        keywords: ['job', 'career', 'employment', 'work', 'interview', 'resume', 'salary', 'placement', 'नौकरी', 'करियर', 'रोजगार', 'इंटरव्यू', 'वेतन', 'प्लेसमेंट'],
        response: selectedLanguage === 'hi' ? 
          "करियर मार्गदर्शन के लिए: अपने कौशल, योग्यता और रुचि की पहचान करें। रिज्यूम बनाने, इंटरव्यू तैयारी, और जॉब सर्च रणनीतियों पर काम करें। किस क्षेत्र में रुचि है - IT, सरकारी, बैंकिंग, या कुछ और?" :
          "For career guidance: Identify your skills, qualifications and interests. Work on resume building, interview preparation, and job search strategies. Which field interests you - IT, Government, Banking, or something else?"
      },
      depression: {
        keywords: ['depression', 'stress', 'anxiety', 'mental health', 'sad', 'worried', 'tension', 'pressure', 'डिप्रेशन', 'तनाव', 'चिंता', 'मानसिक स्वास्थ्य', 'उदासीन', 'चिंतित', 'दबाव'],
        response: selectedLanguage === 'hi' ? 
          "मानसिक स्वास्थ्य महत्वपूर्ण है। यदि आप तनाव महसूस कर रहे हैं: 1) अपने दोस्तों/परिवार से बात करें 2) नियमित व्यायाम करें 3) पेशेवर सलाह लें 4) हमारे स्ट्रेस रिलीफ सेक्शन का उपयोग करें। आप किस बारे में चिंतित हैं?" :
          "Mental health is important. If you're feeling stressed: 1) Talk to friends/family 2) Exercise regularly 3) Seek professional help 4) Use our stress relief section. What's concerning you?"
      },
      anything: {
        keywords: ['anything', 'any question', 'general', 'help', 'कुछ भी', 'कोई भी प्रश्न', 'सामान्य', 'मदद'],
        response: selectedLanguage === 'hi' ? 
          "मैं आपकी किसी भी समस्या में मदद कर सकता हूँ! पूछें: स्ट्रीम चयन, करियर मार्गदर्शन, तनाव प्रबंधन, शैक्षणिक सलाह, या कुछ भी। मैं ChatGPT जैसे बुद्धिमान उत्तर दूंगा। आप क्या जानना चाहते हैं?" :
          "I can help you with anything! Ask about: stream selection, career guidance, stress management, educational advice, or anything else. I'll provide intelligent responses like ChatGPT. What would you like to know?"
      }
    };
    
    // Check predefined categories first
    for (const [category, data] of Object.entries(categories)) {
      if (data.keywords.some(keyword => input.includes(keyword))) {
        console.log(`Matched category: ${category}`);
        return data.response;
      }
    }
    
    // Language-specific responses
    if (selectedLanguage === 'hi') {
      // Hindi responses
      if (input.includes('यह क्या वेबसाइट है') || input.includes('क्या है यह') || input.includes('बताओ वेबसाइट') || input.includes('वेबसाइट के बारे में')) {
        return "मार्गदर्शक एक संपूर्ण शैक्षणिक मार्गदर्शन प्लेटफॉर्म है जो छात्रों को करियर काउंसलिंग, स्कॉलरशिप जानकारी, परीक्षा की तैयारी और शैक्षणिक संसाधनों और मेंटर्स से जोड़ने में मदद करता है।";
      }
      
      if (input.includes('मार्गदर्शक')) {
        return "मार्गदर्शक आपका शैक्षणिक साथी है, जो आपको व्यक्तिगत करियर मार्गदर्शन, स्कॉलरशिप अवसरों और शैक्षणिक समर्थन के साथ उज्ज्वल भविष्य की ओर ले जा रहा है।";
      }
      
      if (input.includes('सरकारी') || input.includes('प्राइवेट') || input.includes('कॉलेज')) {
        return "सरकारी संस्थानों में कई फायदे हैं: कम फीस के साथ सस्ती शिक्षा, अनुभवी शिक्षकों के साथ गुणवत्तापूर्ण शिक्षा, सार्वजनिक क्षेत्र में बेहतर नौकरी के अवसर, और डिग्री की व्यापक मान्यता।";
      }
      
      if (input.includes('नमस्ते') || input.includes('हेलो') || input.includes('हाय')) {
        return "नमस्ते! मैं आपका AI सहायक हूँ। स्ट्रीम चयन, करियर, तनाव, या कुछ भी पूछ सकते हैं। आप क्या जानना चाहते हैं?";
      }
      
      if (input.includes('धन्यवाद') || input.includes('शुक्रिया')) {
        return "आपका स्वागत है! मैं हमेशा आपकी सहायता के लिए यहाँ हूँ। और कुछ पूछना है?";
      }
      
      if (input.includes('अलविदा') || input.includes('बाय')) {
        return "अलविदा! अपने सपनों की ओर काम करते रहें। मैं हमेशा यहाँ रहूँगा।";
      }
      
      // Intelligent Hindi response for other questions
      return generateIntelligentResponse(userInput, 'hi');
    }
    
    // English responses
    if (input.includes('what type of website') || input.includes('what is this website') || input.includes('tell me about this website')) {
      return "Margdarshak is a comprehensive educational guidance platform that helps students with career counseling, scholarship information, exam preparation, and connects them with educational resources and mentors.";
    }
    
    if (input.includes('margdarshak')) {
      return "Margdarshak is your educational companion, guiding you toward a brighter future with personalized career guidance, scholarship opportunities, and academic support.";
    }
    
    if (input.includes('government vs private') || input.includes('government institute') || input.includes('private institute')) {
      return "Government institutes offer several advantages: affordability with lower fees, quality education with experienced faculty, better job opportunities in public sector, and wider recognition of degrees. They provide quality education at accessible costs.";
    }
    
    if (input.includes('hello') || input.includes('hi') || input.includes('hey')) {
      return "Hello! I'm your AI assistant. You can ask about stream selection, career guidance, stress management, or anything else. What would you like to know?";
    }
    
    if (input.includes('thank')) {
      return "You're welcome! I'm always here to help. Anything else you'd like to ask?";
    }
    
    if (input.includes('bye') || input.includes('goodbye')) {
      return "Goodbye! Keep working towards your dreams. I'll always be here for you.";
    }
    
    // Intelligent English response for other questions
    return generateIntelligentResponse(userInput, 'en');
  };

  const handleUserInput = (input) => {
    console.log('User input:', input); // Debug log
    
    const userMessage = { type: 'user', text: input };
    const aiResponse = getAIResponse(input);
    const aiMessage = { type: 'bot', text: aiResponse };
    
    console.log('AI Response:', aiResponse); // Debug log
    
    setConversation(prev => [...prev, userMessage, aiMessage]);
    setTranscript('');
    
    // Immediate speech with user interaction
    setTimeout(() => {
      speak(aiResponse);
    }, 100);
  };

  const toggleListening = () => {
    if (!recognitionRef.current) {
      alert('Speech recognition is not supported in your browser. Please try Chrome or Edge.');
      return;
    }

    if (isListening) {
      // Clear silence timer
      if (silenceTimer) {
        clearTimeout(silenceTimer);
        setSilenceTimer(null);
      }
      
      recognitionRef.current.stop();
      setIsListening(false);
      
      // Send any remaining transcript
      const inputField = document.querySelector('.test-input');
      if (transcript.trim() && inputField) {
        handleUserInput(transcript);
        inputField.value = '';
        setTranscript('');
      }
    } else {
      recognitionRef.current.start();
      setIsListening(true);
      setTranscript('');
      
      // Clear input field
      const inputField = document.querySelector('.test-input');
      if (inputField) {
        inputField.value = '';
      }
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
    const welcomeMessage = selectedLanguage === 'hi' ? 
      "राधे राधे! मार्गदर्शक में आपका स्वागत है! मैं आपका आवाज़ सहायक हूँ। मैं आज आपकी कैसे सहायता कर सकता हूँ?" :
      "Radhe Radhe! Welcome to Margdarshak! I'm your voice assistant. How can I help you today?";
    const message = { type: 'bot', text: welcomeMessage };
    setConversation([message]);
    
    // Check if speech synthesis is available
    if ('speechSynthesis' in window) {
      // Force speech synthesis to initialize on user interaction
      const testUtterance = new SpeechSynthesisUtterance('');
      synthRef.current.speak(testUtterance);
      
      // Immediate speech on user interaction
      setTimeout(() => {
        speak(welcomeMessage);
      }, 100);
    } else {
      console.error('Speech synthesis not supported');
    }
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
    <div className="voice-assistant-container">
      {/* Voice Button */}
      <button 
        className={`voice-toggle ${isOpen ? 'active' : ''}`}
        onClick={() => isOpen ? stopConversation() : startConversation()}
        aria-label="Toggle voice assistant"
      >
        {isOpen ? (
          <svg viewBox="0 0 24 24" fill="currentColor">
            <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3z"/>
            <path d="M17 11c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z"/>
          </svg>
        )}
        <span className="voice-badge">V</span>
      </button>

      {/* Voice Assistant Window */}
      {isOpen && (
        <div className="voice-window">
          <div className="voice-header">
            <div className="header-content">
              <h3>🎤 Voice Assistant</h3>
              <p>{selectedLanguage === 'hi' ? 'हमारे प्लेटफॉर्म के बारे में कुछ भी पूछें' : 'Ask me anything about our platform'}</p>
            </div>
            <div className="header-controls">
              {/* Language Selector */}
              <div className="language-selector">
                <select 
                  value={selectedLanguage} 
                  onChange={(e) => setSelectedLanguage(e.target.value)}
                  className="language-select"
                >
                  <option value="en">🇺🇸 EN</option>
                  <option value="hi">🇮🇳 हिं</option>
                </select>
              </div>
              <button 
                className="test-speech-btn"
                onClick={() => {
                  if (selectedLanguage === 'hi') {
                    speak("नमस्ते! मैं भारतीय महिला आवाज़ में बोल रही हूँ।");
                  } else {
                    speak("Hello! I am speaking with Indian female voice.");
                  }
                }}
                aria-label="Test speech"
                title="Test speech"
              >
                🔊
              </button>
              <button 
                className={`mute-btn ${isMuted ? 'muted' : ''}`}
                onClick={toggleMute}
                aria-label={isMuted ? "Unmute" : "Mute"}
              >
                {isMuted ? (
                  <svg viewBox="0 0 24 24" fill="currentColor">
                    <path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z"/>
                  </svg>
                ) : (
                  <svg viewBox="0 0 24 24" fill="currentColor">
                    <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"/>
                  </svg>
                )}
              </button>
              <button 
                className="minimize-btn"
                onClick={stopConversation}
                aria-label="Minimize voice assistant"
              >
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path d="M19 13H5v-2h14v2z"/>
                </svg>
              </button>
            </div>
          </div>

          <div className="voice-messages">
            {conversation.map((message, index) => (
              <div key={index} className={`message ${message.type}`}>
                <div className="message-content">
                  {message.text.split('\n').map((line, lineIndex) => (
                    <p key={lineIndex}>{line}</p>
                  ))}
                </div>
              </div>
            ))}
            
            {transcript && (
              <div className="message user transcript">
                <div className="message-content">
                  <p>{transcript}</p>
                </div>
              </div>
            )}
            
            {isListening && (
              <div className="message bot listening">
                <div className="listening-indicator">
                  <span>Listening...</span>
                  <div className="pulse-dots">
                    <span></span>
                    <span></span>
                    <span></span>
                  </div>
                </div>
              </div>
            )}
            
            {isSpeaking && (
              <div className="message bot speaking">
                <div className="speaking-indicator">
                  <span>Speaking...</span>
                </div>
              </div>
            )}
          </div>

          <div className="voice-controls">
            <button
              className={`mic-button ${isListening ? 'listening' : ''}`}
              onClick={toggleListening}
              disabled={isSpeaking}
            >
              {isListening ? (
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3zm3.5-3c0 1.93-1.57 3.5-3.5 3.5S8.5 12.93 8.5 11H7c0 2.76 2.24 5 5 5s5-2.24 5-5h-1.5z"/>
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3z"/>
                  <path d="M17 11c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z"/>
                </svg>
              )}
            </button>
            <p className="mic-text">
              {isListening ? 
                (selectedLanguage === 'hi' ? 'बंद करने के लिए टैप करें' : 'Tap to stop listening') : 
                (selectedLanguage === 'hi' ? 'बोलने के लिए टैप करें' : 'Tap to speak')
              }
            </p>
            
            {/* Auto-typing text input */}
            <div className="test-input-section">
              <input
                type="text"
                placeholder={selectedLanguage === 'hi' ? 'बोलिए - यहाँ टाइप होगा...' : 'Speak - it will type here...'}
                className="test-input"
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    handleUserInput(e.target.value);
                    e.target.value = '';
                  }
                }}
                readOnly={isListening}
                style={{
                  background: isListening ? '#f0f8ff' : 'white',
                  border: isListening ? '2px solid #00d2ff' : '1px solid #ddd'
                }}
              />
              <button 
                className="test-send-btn"
                onClick={() => {
                  const input = document.querySelector('.test-input');
                  if (input.value.trim()) {
                    handleUserInput(input.value);
                    input.value = '';
                  }
                }}
                disabled={isListening}
              >
                {selectedLanguage === 'hi' ? 'भेजें' : 'Send'}
              </button>
            </div>
            
            {/* Quick Question Buttons */}
            <div className="quick-questions">
              <p className="quick-label">
                {selectedLanguage === 'hi' ? '🚀 तुरंत प्रश्न:' : '🚀 Quick Questions:'}
              </p>
              <div className="quick-buttons">
                <button 
                  className="quick-btn"
                  onClick={() => handleUserInput(selectedLanguage === 'hi' ? 'मुझे सही स्ट्रीम कैसे चुनें?' : 'Which stream should I choose?')}
                  disabled={isListening}
                >
                  {selectedLanguage === 'hi' ? '📚 स्ट्रीम चयन' : '📚 Stream Selection'}
                </button>
                <button 
                  className="quick-btn"
                  onClick={() => handleUserInput(selectedLanguage === 'hi' ? 'मुझे अच्छी नौकरी कैसे मिलेगी?' : 'How can I get a good job?')}
                  disabled={isListening}
                >
                  {selectedLanguage === 'hi' ? '💼 नौकरी मार्गदर्शन' : '💼 Career Guidance'}
                </button>
                <button 
                  className="quick-btn"
                  onClick={() => handleUserInput(selectedLanguage === 'hi' ? 'मैं बहुत तनाव में हूँ' : 'I am feeling very stressed')}
                  disabled={isListening}
                >
                  {selectedLanguage === 'hi' ? '🧘 तनाव प्रबंधन' : '🧘 Stress Relief'}
                </button>
                <button 
                  className="quick-btn"
                  onClick={() => handleUserInput(selectedLanguage === 'hi' ? 'मैं कुछ भी पूछ सकता हूँ?' : 'Can I ask anything?')}
                  disabled={isListening}
                >
                  {selectedLanguage === 'hi' ? '🤖 कुछ भी पूछें' : '🤖 Ask Anything'}
                </button>
              </div>
            </div>
            
            {/* Auto-send indicator */}
            {isListening && (
              <div className="auto-send-indicator">
                <span>🎤 Auto-sending after you finish speaking...</span>
                <div className="countdown-dots">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default VoiceAssistant;