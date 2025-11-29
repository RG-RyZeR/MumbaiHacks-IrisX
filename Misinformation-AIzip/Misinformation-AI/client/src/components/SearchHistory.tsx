import React, { useState, useEffect } from "react";
import { ChatMessage } from "../types";

interface SearchHistoryItem {
  id: string;
  query: string;
  timestamp: number;
  verdict?: string;
}

interface Props {
  onSelectHistory: (query: string) => void;
}

export default function SearchHistory({ onSelectHistory }: Props) {
  const [history, setHistory] = useState<SearchHistoryItem[]>([]);
  const [showHistory, setShowHistory] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("searchHistory");
    if (saved) {
      setHistory(JSON.parse(saved));
    }
  }, []);

  const addToHistory = (query: string, verdict?: string) => {
    const newItem: SearchHistoryItem = {
      id: `search-${Date.now()}`,
      query,
      timestamp: Date.now(),
      verdict,
    };
    const updated = [newItem, ...history].slice(0, 20);
    setHistory(updated);
    localStorage.setItem("searchHistory", JSON.stringify(updated));
  };

  const clearHistory = () => {
    setHistory([]);
    localStorage.removeItem("searchHistory");
  };

  const deleteItem = (id: string) => {
    const updated = history.filter((item) => item.id !== id);
    setHistory(updated);
    localStorage.setItem("searchHistory", JSON.stringify(updated));
  };

  return (
    <div className="search-history-widget">
      <button
        className="history-toggle"
        onClick={() => setShowHistory(!showHistory)}
        title="Search history"
      >
        ⏱️ {history.length > 0 ? `(${history.length})` : ""}
      </button>

      {showHistory && (
        <div className="history-panel">
          <div className="history-header">
            <span>Recent Searches ({history.length})</span>
            {history.length > 0 && (
              <button
                className="clear-history-btn"
                onClick={clearHistory}
                title="Clear all history"
              >
                ✕
              </button>
            )}
          </div>
          {history.length === 0 ? (
            <div className="history-empty">No search history</div>
          ) : (
            <div className="history-list">
              {history.map((item) => (
                <div key={item.id} className="history-item">
                  <button
                    className="history-item-text"
                    onClick={() => {
                      onSelectHistory(item.query);
                      setShowHistory(false);
                    }}
                  >
                    <span className="query-text">{item.query}</span>
                    {item.verdict && (
                      <span className={`verdict-badge verdict-badge-${item.verdict}`}>
                        {item.verdict.toUpperCase()}
                      </span>
                    )}
                  </button>
                  <button
                    className="delete-history-item"
                    onClick={() => deleteItem(item.id)}
                    title="Delete"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
