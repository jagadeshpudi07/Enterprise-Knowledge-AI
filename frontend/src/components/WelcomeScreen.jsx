import React, { useState, useEffect } from 'react';

const WelcomeScreen = ({ onFinish }) => {
  const [text, setText] = useState('');
  const fullText = "Welcome to the Enterprise Knowledge AI Assistant";
  const [isTyping, setIsTyping] = useState(true);

  useEffect(() => {
    let index = 0;
    const interval = setInterval(() => {
      setText(fullText.slice(0, index + 1));
      index++;
      if (index >= fullText.length) {
        clearInterval(interval);
        setTimeout(() => {
          setIsTyping(false);
          setTimeout(onFinish, 1000); // 1s for fade out
        }, 1500); // Wait 1.5s after finishing typing
      }
    }, 50); // Typing speed

    return () => clearInterval(interval);
  }, [onFinish]);

  return (
    <div className={`welcome-screen ${!isTyping ? 'fade-out' : ''}`}>
      <div className="typing-text">
        <strong>{text}</strong>
        <span className="cursor">|</span>
      </div>
    </div>
  );
};

export default WelcomeScreen;
