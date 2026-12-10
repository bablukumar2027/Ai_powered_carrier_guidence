import React from 'react';

const SimpleVoiceButton = () => {
  const handleClick = () => {
    alert('Voice Assistant clicked! This is a test button.');
  };

  return (
    <div style={{
      position: 'fixed',
      bottom: '20px',
      right: '20px',
      zIndex: 9999
    }}>
      <button
        onClick={handleClick}
        style={{
          width: '60px',
          height: '60px',
          borderRadius: '50%',
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          border: '3px solid white',
          color: 'white',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContentContent: 'center',
          fontSize: '24px',
          boxShadow: '0 4px 20px rgba(102, 126, 234, 0.4)',
          transition: 'all 0.3s ease'
        }}
        title="Test Voice Assistant"
      >
        🎤
      </button>
    </div>
  );
};

export default SimpleVoiceButton;