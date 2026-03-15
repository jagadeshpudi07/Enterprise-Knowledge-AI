import React, { useState, useEffect } from 'react';
import axios from 'axios';
import ChatUI from './components/ChatUI';
import SearchUI from './components/SearchUI';
import DocumentUpload from './components/DocumentUpload';
import WelcomeScreen from './components/WelcomeScreen';
import { Database, MessageSquare, Search, Sun, Moon } from 'lucide-react';

const API_URL = 'http://localhost:8000';

function App() {
  const [isIndexed, setIsIndexed] = useState(false);
  const [activeTab, setActiveTab] = useState('chat');
  const [showWelcome, setShowWelcome] = useState(true);
  const [theme, setTheme] = useState('light');

  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    document.documentElement.setAttribute('data-theme', newTheme);
  };

  useEffect(() => {
    // Check if backend already has documents indexed
    axios.get(`${API_URL}/status`)
      .then(res => setIsIndexed(res.data.isIndexed))
      .catch(err => console.error("Could not check status", err));
  }, []);

  return (
    <>
      {showWelcome && <WelcomeScreen onFinish={() => setShowWelcome(false)} />}
      <div className="app-container">
        {/* On Mobile this is top, on Desktop this is sidebar */}
        <aside className="sidebar">
          <div className="brand" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
            <div className="brand-group" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <Database size={28} />
              <span className="brand-text">Enterprise AI</span>
              <span className="mobile-only-inline" style={{ opacity: 0.7, fontSize: '0.8rem', marginLeft: '0.5rem', paddingLeft: '0.5rem', borderLeft: '1px solid var(--border-color)' }}>
                {activeTab === 'chat' ? 'Assistant' : 'Semantic Search'}
              </span>
            </div>
            
            <div className="theme-switch-wrapper mobile-only">
              <div className="theme-switch">
                <input type="checkbox" id="checkbox-mobile" onChange={toggleTheme} checked={theme === 'dark'} />
                <label className="slider" htmlFor="checkbox-mobile">
                  <Sun className="slider-icon" />
                  <Moon className="slider-icon" />
                </label>
              </div>
            </div>
          </div>
          
          <DocumentUpload onUploadSuccess={() => setIsIndexed(true)} />
          
          <div className="nav-menu desktop-only" style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '1.5rem' }}>
            <button 
              className={`nav-btn ${activeTab === 'chat' ? 'active' : ''}`}
              onClick={() => setActiveTab('chat')}
              style={{ padding: '0.75rem', borderRadius: '8px', border: activeTab === 'chat' ? 'none' : '1px solid var(--border-color)', background: activeTab === 'chat' ? 'var(--primary)' : 'transparent', color: activeTab === 'chat' ? 'white' : 'var(--text-main)', cursor: 'pointer', textAlign: 'left', fontWeight: '500' }}
            >
              <MessageSquare size={18} style={{ marginRight: '0.5rem' }} /> QA Chat
            </button>
            <button 
              className={`nav-btn ${activeTab === 'search' ? 'active' : ''}`}
              onClick={() => setActiveTab('search')}
              style={{ padding: '0.75rem', borderRadius: '8px', border: activeTab === 'search' ? 'none' : '1px solid var(--border-color)', background: activeTab === 'search' ? 'var(--primary)' : 'transparent', color: activeTab === 'search' ? 'white' : 'var(--text-main)', cursor: 'pointer', textAlign: 'left', fontWeight: '500' }}
            >
              <Search size={18} style={{ marginRight: '0.5rem' }} /> Semantic Search
            </button>
          </div>
          
          <div className="sidebar-footer desktop-only" style={{ marginTop: 'auto', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            <p>This assistant uses RAG to answer questions based on your uploaded company documents.</p>
          </div>
        </aside>
        
        <main className="main-chat">
          <header className="chat-header desktop-only-flex">
            <h1>{activeTab === 'chat' ? 'Knowledge Assistant' : 'Semantic Search'}</h1>
            <div className="theme-switch-wrapper">
              <div className="theme-switch">
                <input type="checkbox" id="checkbox" onChange={toggleTheme} checked={theme === 'dark'} />
                <label className="slider" htmlFor="checkbox">
                  <Sun className="slider-icon" />
                  <Moon className="slider-icon" />
                </label>
              </div>
            </div>
          </header>
          
          <div className="content-scroller">
            {activeTab === 'chat' ? (
              <ChatUI isIndexed={isIndexed} />
            ) : (
              <SearchUI isIndexed={isIndexed} />
            )}
          </div>

          {/* Mobile Bottom Navigation */}
          <div className="mobile-nav" style={{ padding: '1.5rem', borderTop: '1px solid var(--border-color)', display: 'flex', gap: '0.5rem' }}>
            <button 
              className={`nav-btn ${activeTab === 'chat' ? 'active' : ''}`}
              onClick={() => setActiveTab('chat')}
              style={{ flex: 1, padding: '1rem', borderRadius: '12px', border: activeTab === 'chat' ? 'none' : '1px solid var(--border-color)', background: activeTab === 'chat' ? 'var(--primary)' : 'var(--bg-card)', color: activeTab === 'chat' ? 'white' : 'var(--text-main)', fontWeight: '600' }}
            >
              QA Chat
            </button>
            <button 
              className={`nav-btn ${activeTab === 'search' ? 'active' : ''}`}
              onClick={() => setActiveTab('search')}
              style={{ flex: 1, padding: '1rem', borderRadius: '12px', border: activeTab === 'search' ? 'none' : '1px solid var(--border-color)', background: activeTab === 'search' ? 'var(--primary)' : 'var(--bg-card)', color: activeTab === 'search' ? 'white' : 'var(--text-main)', fontWeight: '600' }}
            >
              Semantic Search
            </button>
          </div>
        </main>
      </div>
    </>
  );
}

export default App;
