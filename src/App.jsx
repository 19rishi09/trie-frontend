import { useState, useEffect, useRef } from "react";
import axios from "axios";
import "./App.css";

function App() {
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);
  const debounceRef = useRef(null);

  useEffect(() => {
    if (!query.trim()) {
      setSuggestions([]);
      return;
    }

    // Debounce — 300ms baad API call
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await axios.get(`/api/autocomplete?prefix=${encodeURIComponent(query)}`);
        setSuggestions(res.data.suggestions || []);
      } catch {
        setStatus("⚠️ Server se connect nahi ho pa raha");
      } finally {
        setLoading(false);
      }
    }, 300);
  }, [query]);

  const handleSelect = async (word) => {
    setQuery(word);
    setSuggestions([]);
    setStatus(`✅ Searched: "${word}"`);
    await axios.post("/api/autocomplete/search", { word });
  };

  const handleSearch = async () => {
    if (!query.trim()) return;
    setStatus(`✅ Searched: "${query}"`);
    setSuggestions([]);
    await axios.post("/api/autocomplete/search", { word: query });
  };

  const handleClear = () => {
    setQuery("");
    setSuggestions([]);
    setStatus("");
  };

  return (
    <div className="container">
      <h1>🔍 AutoSearch</h1>

      <div className="search-wrapper">
        <input
          type="text"
          className="search-input"
          placeholder="Start typing to search..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSearch()}
          autoComplete="off"
        />

        {loading && <div className="loader" />}

        {suggestions.length > 0 && (
          <ul className="suggestions">
            {suggestions.map((s, i) => (
              <li key={i} className="suggestion-item" onClick={() => handleSelect(s.word)}>
                <span className="icon">🔍</span>
                <span>{s.word}</span>
                {s.frequency > 0 && (
                  <span className="badge">{s.frequency} searches</span>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="buttons">
        <button className="btn" onClick={handleSearch}>Search</button>
        <button className="btn" onClick={handleClear}>Clear</button>
      </div>

      {status && <p className="status">{status}</p>}
    </div>
  );
}

export default App;