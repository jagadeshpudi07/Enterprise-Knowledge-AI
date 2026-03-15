import React, { useState } from 'react';
import axios from 'axios';
import { Search, FileText } from 'lucide-react';

const API_URL = 'http://localhost:8000';

export default function SearchUI({ isIndexed }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const handleSearch = async (e) => {
    e?.preventDefault();
    if (!query.trim() || !isIndexed) return;

    setIsLoading(true);
    setHasSearched(true);
    try {
      const response = await axios.post(`${API_URL}/search`, {
        query: query,
        k: 5
      });
      setResults(response.data.results || []);
    } catch (error) {
      console.error("Search error:", error);
      setResults([]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="search-container">
      <form onSubmit={handleSearch} className="search-form">
        <div className="search-input-group">
          <input
            type="text"
            className="search-input"
            placeholder="Search documents semantically..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            disabled={!isIndexed}
          />
          <button 
            type="submit" 
            className="search-btn"
            disabled={!query.trim() || isLoading || !isIndexed}
          >
            <Search size={18} />
          </button>
        </div>
      </form>

      {!isIndexed && (
        <div className="search-message text-muted text-center mt-4">
          Please upload a document to enable semantic search.
        </div>
      )}

      {isLoading && (
        <div className="search-loading">Searching...</div>
      )}

      {!isLoading && hasSearched && results.length === 0 && (
        <div className="search-message text-center mt-4 text-muted">No results found.</div>
      )}

      {!isLoading && results.length > 0 && (
        <div className="search-results no-internal-scroll">
          <h3 className="results-title">Semantic Matches:</h3>
          <div className="results-list">
            {results.map((res, idx) => (
              <div key={idx} className="result-card">
                <div className="result-header">
                  <FileText size={16} color="var(--primary)" />
                  <span className="result-source">
                    {res.metadata?.source ? res.metadata.source.split('\\').pop().split('/').pop() : `Source ${idx+1}`}
                    {res.metadata?.page ? ` (Page ${res.metadata.page})` : ''}
                  </span>
                </div>
                <div className="result-content">
                  {res.content}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
