import React, { useState, useEffect } from 'react';
import './GirlsSupport.css';
import QRCode from 'qrcode';
import ConnectFemaleNgo from "./ConnectFemaleNgo"

const Girlssupport = () => {
  const [activeWorkshop, setActiveWorkshop] = useState(null);
  const [qrCodeUrl, setQrCodeUrl] = useState('');
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [showQRCode, setShowQRCode] = useState(false);
  const [governmentWorkshops, setGovernmentWorkshops] = useState([]);
  const [workshopsLoading, setWorkshopsLoading] = useState(false);

  const helplines = [
    {
      number: '181',
      name: 'National Women Helpline',
      description: '24/7 helpline for women in distress providing immediate assistance and support'
    },
    {
      number: '7827-170-170',
      name: 'NCW Helpline',
      description: 'National Commission for Women 24×7 helpline for counseling and referral support'
    },
    {
      number: '112',
      name: 'Emergency Number',
      description: 'All-in-one emergency number for police, ambulance, and fire services'
    },
    {
      number: '1930',
      name: 'Cyber Crime Helpline',
      description: 'Helpline for reporting cyber fraud, online harassment, and digital crimes'
    },
    {
      number: '1091',
      name: 'Domestic Violence Helpline',
      description: 'Specialized helpline for domestic violence victims and support services'
    }
  ];

  const workshops = [
    {
      id: 1,
      title: 'Self Defense Basics',
      date: 'Every Saturday',
      time: '10:00 AM - 12:00 PM',
      description: 'Learn basic self-defense techniques for personal safety',
      instructor: 'Certified Martial Arts Trainer'
    },
    {
      id: 2,
      title: 'Digital Safety & Privacy',
      date: 'Bi-weekly Tuesdays',
      time: '3:00 PM - 5:00 PM',
      description: 'Protect yourself online - social media safety, privacy settings, and cyber awareness',
      instructor: 'Cyber Security Expert'
    },
    {
      id: 3,
      title: 'Legal Rights Awareness',
      date: 'First Sunday Monthly',
      time: '11:00 AM - 1:00 PM',
      description: 'Understanding your legal rights and available protection laws',
      instructor: 'Legal Counselor'
    },
    {
      id: 4,
      title: 'Mental Health & Wellness',
      date: 'Weekly Thursdays',
      time: '4:00 PM - 6:00 PM',
      description: 'Stress management, emotional well-being, and mental health support',
      instructor: 'Psychologist'
    },
    {
      id: 5,
      title: 'Career Development & Empowerment',
      date: 'Monthly Workshops',
      time: '2:00 PM - 4:00 PM',
      description: 'Skill development, career guidance, and financial independence',
      instructor: 'Career Counselor'
    },
    {
      id: 6,
      title: 'First Aid & Emergency Response',
      date: 'Quarterly Sessions',
      time: '9:00 AM - 1:00 PM',
      description: 'Basic first aid, emergency response, and medical awareness',
      instructor: 'Medical Professional'
    }
  ];

  const cyberSafetyTips = [
    'Never share personal information like address, phone number, or financial details online',
    'Use strong, unique passwords for different accounts and enable two-factor authentication',
    'Be cautious about accepting friend requests from unknown people',
    'Report and block users who harass or threaten you online',
    'Keep your social media profiles private and check privacy settings regularly',
    'Avoid clicking suspicious links or downloading files from unknown sources',
    'Save screenshots of threatening messages as evidence',
    'Trust your instincts - if something feels wrong, it probably is'
  ];

  // Get user data on component mount
  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) return;

        const response = await fetch('https://carrier-1-9qft.onrender.com/api/auth/me', {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        if (response.ok) {
          const data = await response.json();
          if (data.user) {
            setUser(data.user);
            console.log('User data loaded:', data.user);
          }
        }
      } catch (error) {
        console.error('Error fetching user data:', error);
      }
    };

    fetchUserData();
    fetchGovernmentWorkshops();
  }, []);

  // Fetch government workshops
  const fetchGovernmentWorkshops = async () => {
    setWorkshopsLoading(true);
    try {
      const response = await fetch('https://carrier-1-9qft.onrender.com/api/events');
      const data = await response.json();
      
      if (data.success && data.events) {
        // Filter only workshops and format them
        const workshops = data.events
          .filter(event => event.type === 'Workshop')
          .map(event => ({
            id: event._id,
            title: event.title,
            date: new Date(event.date).toLocaleDateString('en-US', { 
              weekday: 'short', 
              month: 'short', 
              day: 'numeric' 
            }),
            time: event.time,
            description: event.description,
            instructor: 'Government Expert',
            mode: event.mode,
            venue: event.venue,
            skills: event.skills,
            isGovernmentWorkshop: true
          }));
        
        setGovernmentWorkshops(workshops);
        console.log('Government workshops loaded:', workshops);
      }
    } catch (error) {
      console.error('Error fetching government workshops:', error);
    } finally {
      setWorkshopsLoading(false);
    }
  };

  // Generate QR Code with user profile (simple like profile section)
  const generateQRCode = async () => {
    console.log('Generate QR clicked, user:', user);
    
    if (!user) {
      setMessage('❌ Please log in to generate QR code');
      return;
    }

    try {
      setLoading(true);
      
      // Create simple profile data like profile section
      const studentData = {
        name: user.name || 'N/A',
        class: user.currentClass || 'Not specified',
        school: user.schoolCollege || 'Not specified',
        gender: user.gender || 'Not specified',
        id: user.aadharAbcId || 'N/A'
      };
      
      console.log('Student data for QR:', studentData);
      
      // Test with simple text first
      const simpleText = `Name: ${studentData.name}\nClass: ${studentData.class}\nSchool: ${studentData.school}`;
      
      // Generate QR code with simple text
      const qrDataUrl = await QRCode.toDataURL(simpleText, {
        width: 200,
        margin: 2,
        color: {
          dark: '#000000',
          light: '#FFFFFF'
        }
      });

      console.log('QR Data URL generated successfully');
      
      setQrCodeUrl(qrDataUrl);
      setShowQRCode(true);
      setLoading(false);
      
      console.log('QR Code state set, showQRCode:', true);
    } catch (error) {
      console.error('Error generating QR code:', error);
      setMessage('❌ Failed to generate QR code');
      setLoading(false);
    }
  };

  // Helper to handle background clicks for modal
  const handleOverlayClick = () => {
    setActiveWorkshop(null);
    setMessage('');
  };

  return (
    <div className="girls-support-container">
      <div className="background-overlay"></div>
      <div className="decorative-pattern"></div>
      
      {/* Floating decorative elements */}
      <div className="floating-element float-1">💪</div>
      <div className="floating-element float-2">👑</div>
      <div className="floating-element float-3">🌟</div>
      <div className="floating-element float-4">💎</div>
      
      <header className="support-header anim-fade-in-down">
        <h1>Girls Empowerment & Safety Hub</h1>
        <p>Your strength, our support - together we rise</p>
      </header>

      {/* Emergency Helplines Section */}
      <section className="helplines-section anim-slide-up">
        <h2>🚨 Emergency Helplines</h2>
        <div className="helplines-grid">
          {helplines.map((helpline, index) => (
            <div 
              key={index} 
              className="helpline-card anim-slide-up"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div className="helpline-number">
                {helpline.number}
              </div>
              <h3>{helpline.name}</h3>
              <p>{helpline.description}</p>
              <button 
                className="call-button anim-pulse" 
                onClick={() => window.location.href = `tel:${helpline.number}`}
              >
                📞 Call Now
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Safety Notes Section */}
      <section className="safety-notes anim-slide-up">
        <h2>💡 Safety Notes</h2>
        <div className="notes-grid">
          {[
            { icon: "🚨", title: "Immediate Danger:", desc: "Call 112 for emergency police, ambulance, or fire services" },
            { icon: "💻", title: "Cybercrime:", desc: "Use 1930 for online fraud, harassment, or digital crimes" },
            { icon: "📸", title: "Save Evidence:", desc: "Take screenshots of threatening messages or online harassment" },
            { icon: "📝", title: "Document:", desc: "Note down important numbers and dates for follow-up actions" },
            { icon: "🧠", title: "Trust Your Instincts:", desc: "If a situation feels unsafe, it probably is - remove yourself immediately" },
            { icon: "📍", title: "Stay Connected:", desc: "Share your location with trusted contacts when traveling alone" }
          ].map((note, index) => (
            <div 
              key={index}
              className="note-item anim-slide-up"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <p><span className="note-icon">{note.icon}</span> <strong>{note.title}</strong> {note.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Cyber Safety Section */}
      <section className="cyber-safety-section anim-slide-up">
        <h2>Cyber Safety & Reporting</h2>
        <div className="cyber-content">
          <div className="cyber-portal">
            <h3>National Cyber Crime Reporting Portal</h3>
            <p>Report online harassment, stalking, fraud, and fake IDs</p>
            <button 
              className="portal-button anim-pulse"
              onClick={() => window.open('https://cybercrime.gov.in', '_blank')}
            >
              🌐 Visit cybercrime.gov.in
            </button>
          </div>
          
          <div className="cyber-cert">
            <h3>CYBER CERT India</h3>
            <p>Cyber-emergency response and technical support</p>
            <p className="emergency-contact">Emergency: +91-96801-00687</p>
          </div>
        </div>

        <div className="cyber-tips">
          <h3>🔒 Cyber Safety Tips</h3>
          <ul>
            {cyberSafetyTips.map((tip, index) => (
              <li key={index}>🛡 {tip}</li>
            ))}
          </ul>
        </div>
      </section>

      {/* Workshops Section */}
      <section className="workshops-section anim-slide-up">
        <h2>🎓 Empowerment Workshops</h2>
        
        {/* Government Workshops */}
        {governmentWorkshops.length > 0 && (
          <div className="workshop-subsection">
            <h3 className="subsection-title">🏛️ Government Workshops</h3>
            <div className="workshops-grid">
              {governmentWorkshops.map((workshop, index) => (
                <div 
                  key={workshop.id} 
                  className="workshop-card government-workshop anim-slide-up"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <div className="workshop-badge">🏛️ Government</div>
                  <h3>{workshop.title}</h3>
                  <div className="workshop-meta">
                    <p><strong>📅 Date:</strong> {workshop.date}</p>
                    <p><strong>⏰ Time:</strong> {workshop.time}</p>
                    <p><strong>👤 Instructor:</strong> {workshop.instructor}</p>
                    <p><strong>📍 Mode:</strong> {workshop.mode}</p>
                    {workshop.venue && <p><strong>🏢 Venue:</strong> {workshop.venue}</p>}
                  </div>
                  <p className="workshop-description">{workshop.description}</p>
                  {workshop.skills && workshop.skills.length > 0 && (
                    <div className="workshop-skills">
                      <strong>🎯 Skills:</strong> {workshop.skills.join(', ')}
                    </div>
                  )}
                  <button 
                    className="register-button government-register anim-pulse"
                    onClick={() => window.location.href = '/events'}
                  >
                    🚀 View Details & Register
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Girls Support Workshops */}
        <div className="workshop-subsection">
          <h3 className="subsection-title">👧 Girls Support Workshops</h3>
          <div className="workshops-grid">
            {workshops.map((workshop, index) => (
              <div 
                key={workshop.id} 
                className="workshop-card girls-workshop anim-slide-up"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="workshop-badge">👧 Girls Support</div>
                <h3>{workshop.title}</h3>
                <div className="workshop-meta">
                  <p><strong>📅 Date:</strong> {workshop.date}</p>
                  <p><strong>⏰ Time:</strong> {workshop.time}</p>
                  <p><strong>👤 Instructor:</strong> {workshop.instructor}</p>
                </div>
                <p className="workshop-description">{workshop.description}</p>
                <button 
                  className="register-button girls-register anim-pulse"
                  onClick={() => setActiveWorkshop(workshop.id)}
                >
                  ✨ Register Now
                </button>
              </div>
            ))}
          </div>
        </div>

        {workshopsLoading && (
          <div className="workshops-loading">
            <p>🔄 Loading government workshops...</p>
          </div>
        )}
      </section>

      {/* Counselor Access Section */}

<section className="counselor-section anim-slide-up">
  <h2>Counselor Access</h2>

  <div className="counselor-content">
    <div className="counselor-info">
      <h3>24/7 Confidential Counseling</h3>
      <p>
        Professional counselors available for emotional support,
        guidance, and crisis intervention
      </p>

      <div className="counselor-contact">

        {/* --- Button 1 --- */}
        <button className="counselor-button anim-pulse">
          💬 Start Live Chat
        </button>
        <ConnectFemaleNgo />


        {/* --- Button 2 --- */}
        <button className="counselor-button anim-pulse">
          📹 Schedule Video Call
        </button>
        <ConnectFemaleNgo />


        {/* --- Button 3 --- */}
        <button className="counselor-button anim-pulse">
          📞 Request Phone Session
        </button>
        <ConnectFemaleNgo />

      </div>
    </div>
  </div>
</section>


      {/* Transport QR Section */}
      <section className="transport-section anim-slide-up">
        <h2>Safe Transport QR System</h2>
        <div className="transport-content">
          <div className="qr-info">
            <h3>Share Your Journey Safely</h3>
            <p>Generate a QR code for your travel details that can be shared with trusted contacts</p>
            <div className="qr-features">
              <div className="feature-item">
                <span className="feature-icon">📍</span>
                <p>Real-time location tracking</p>
              </div>
              <div className="feature-item">
                <span className="feature-icon">⏰</span>
                <p>Estimated arrival time</p>
              </div>
              <div className="feature-item">
                <span className="feature-icon">👥</span>
                <p>Share with trusted contacts</p>
              </div>
              <div className="feature-item">
                <span className="feature-icon">🚨</span>
                <p>Emergency SOS integration</p>
              </div>
            </div>
            <button className="generate-qr-button anim-pulse" onClick={generateQRCode}>📱 Generate Travel QR</button>
          </div>
        </div>
      </section>

      {/* Simple QR Code Display (like profile section) */}
      {showQRCode && (
        <section className="qr-display-section anim-slide-up">
          <h2>📱 Your Profile QR Code</h2>
          <div className="qr-code-display">
            {loading ? (
              <div className="qr-loading-simple">Generating QR...</div>
            ) : qrCodeUrl ? (
              <>
                <img src={qrCodeUrl} alt="Profile QR Code" className="qr-code-image-simple" />
                <div className="qr-actions-simple">
                  <button 
                    className="download-qr-simple"
                    onClick={() => {
                      const link = document.createElement('a');
                      link.download = `${user?.name || 'student'}-qrcode.png`;
                      link.href = qrCodeUrl;
                      link.click();
                    }}
                  >
                    📥 Download QR
                  </button>
                  <button 
                    className="close-qr-simple"
                    onClick={() => setShowQRCode(false)}
                  >
                    Close
                  </button>
                </div>
                <p className="qr-description-simple">Scan to view basic student details</p>
              </>
            ) : (
              <div className="qr-loading-simple">No QR code generated</div>
            )}
          </div>
        </section>
      )}

      {/* Workshop Registration Modal */}
      {activeWorkshop && (
        <div className="modal-overlay" onClick={handleOverlayClick}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3>Workshop Registration</h3>
            <p>
              You've selected: {workshops.find(w => w.id === activeWorkshop)?.title}
            </p>
            <form className="registration-form">
              <input type="text" placeholder="Full Name" required />
              <input type="email" placeholder="Email Address" required />
              <input type="tel" placeholder="Phone Number" required />
              <textarea placeholder="Any special requirements or questions?" rows="3"></textarea>
              <div className="form-buttons">
                <button type="submit" className="submit-button">Confirm Registration</button>
                <button 
                  type="button" 
                  className="cancel-button" 
                  onClick={() => setActiveWorkshop(null)}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      
    </div>
  );
};

export default Girlssupport;
