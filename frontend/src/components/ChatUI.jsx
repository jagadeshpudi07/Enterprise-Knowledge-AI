import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import { Send, User, Bot, FileText } from 'lucide-react';

const API_URL = 'http://localhost:8000';

export default function ChatUI({ isIndexed }) {
  const [messages, setMessages] = useState([
    {
      role: 'ai',
      content: 'Hello! I am your Enterprise Knowledge Assistant. Please upload some documents using the sidebar, and then ask me questions about them.',
      sources: []
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const chatEndRef = useRef(null);

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!inputValue.trim()) return;
    
    if (!isIndexed && messages.length === 1) {
      setMessages(prev => [...prev, 
        { role: 'user', content: inputValue },
        { role: 'ai', content: 'Please upload a document first before asking questions.', sources: [] }
      ]);
      setInputValue('');
      return;
    }

    const userMsg = { role: 'user', content: inputValue };
    setMessages(prev => [...prev, userMsg]);
    setInputValue('');
    setIsLoading(true);

    try {
      const history = messages
        .filter(m => m.role !== 'system') // skip generic greeting if needed, but it's fine
        .map(m => ({ role: m.role, content: m.content }));
        
      const response = await axios.post(`${API_URL}/chat`, {
        query: userMsg.content,
        history: history
      });

      const aiMsg = {
        role: 'ai',
        content: response.data.answer,
        sources: response.data.sources || []
      };

      setMessages(prev => [...prev, aiMsg]);
    } catch (error) {
      console.error("Chat error:", error);
      setMessages(prev => [...prev, {
        role: 'ai',
        content: "Sorry, I encountered an error. Is the backend running, and has the API key been configured?",
        sources: []
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <>
      <div className="chat-history no-internal-scroll">
        {messages.map((msg, idx) => (
          <div key={idx} className={`message-box ${msg.role === 'user' ? 'message-user' : 'message-ai'}`}>
            <div className={`avatar ${msg.role}`}>
              {msg.role === 'user' ? <User size={20} /> : <Bot size={20} />}
            </div>
            
            <div className="message-content">
              {msg.content}
              
              {msg.sources && msg.sources.length > 0 && (
                <div className="sources-container">
                  <div className="sources-title">Sources</div>
                  {msg.sources.map((src, i) => (
                    <div key={i} className="source-item flex items-center gap-2">
                       <FileText size={14} style={{display: 'inline', marginRight: '5px'}}/>
                       {src.metadata?.source ? src.metadata.source.split('\\').pop().split('/').pop() : `Source ${i+1}`}
                       {src.metadata?.page ? ` (Page ${src.metadata.page})` : ''}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
        
        {isLoading && (
          <div className="message-box message-ai">
            <div className="avatar ai"><Bot size={20} /></div>
            <div className="message-content">
              <div className="typing-indicator">
                <div className="typing-dot"></div>
                <div className="typing-dot"></div>
                <div className="typing-dot"></div>
              </div>
            </div>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      <div className="input-area">
        <div className="input-container">
          <textarea
            className="chat-input"
            placeholder="Ask about your documents..."
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            rows={1}
          />
          <button 
            className="send-btn" 
            onClick={handleSend}
            disabled={!inputValue.trim() || isLoading}
          >
            <Send size={18} />
          </button>
        </div>
      </div>
    </>
  );
}
