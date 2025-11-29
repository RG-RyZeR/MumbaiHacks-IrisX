import React, { useState, useRef, useEffect } from "react";
import { ChatMessage as ChatMsgType, VerificationResult } from "../types";
import { sendChatMessage } from "../utils/api";
import Composer from "./Composer";
import MessageItem from "./MessageItem";
import SearchHistory from "./SearchHistory";
import TrendingDashboard from "./TrendingDashboard";
import ShareModal from "./ShareModal";

interface ChatWindowProps {
  isAuthenticated?: boolean;
  isLoading?: boolean;
}

export default function ChatWindow({ isAuthenticated = false, isLoading = false }: ChatWindowProps) {
  const [messages, setMessages] = useState<ChatMsgType[]>([]);
  const [loading, setLoading] = useState(false);
  const [showTrending, setShowTrending] = useState(false);
  const [shareMessage, setShareMessage] = useState<ChatMsgType | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function handleSendMessage(text: string) {
    if (!text.trim()) return;

    const userMsg: ChatMsgType = {
      id: `msg-${Date.now()}`,
      role: "user",
      text,
      timestamp: Date.now(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setLoading(true);

    try {
      const result = await sendChatMessage(text);
      const assistantMsg: ChatMsgType = {
        id: `msg-${Date.now()}-assistant`,
        role: "assistant",
        text: result.reply,
        timestamp: Date.now(),
        verification: result.verification,
      };
      setMessages((prev) => [...prev, assistantMsg]);
      
      // Only save to history if authenticated
      if (isAuthenticated) {
        const firstVerdict = result.verification?.verdicts[0]?.verdict || "unverified";
        const history = JSON.parse(localStorage.getItem("searchHistory") || "[]");
        const newItem = {
          id: `search-${Date.now()}`,
          query: text,
          timestamp: Date.now(),
          verdict: firstVerdict,
        };
        const updated = [newItem, ...history].slice(0, 20);
        localStorage.setItem("searchHistory", JSON.stringify(updated));
      }
    } catch (error) {
      const errorMsg: ChatMsgType = {
        id: `msg-${Date.now()}-error`,
        role: "assistant",
        text: "Error contacting server. Please try again.",
        timestamp: Date.now(),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  }

  const handleHistorySelect = (query: string) => {
    handleSendMessage(query);
  };

  return (
    <div className="chat-window">
      <div className="chat-toolbar">
        <SearchHistory onSelectHistory={handleHistorySelect} />
        <button
          className="trending-btn"
          onClick={() => setShowTrending(true)}
          title="View trending claims"
        >
          🔥 Trending
        </button>
      </div>

      <div className="messages-container">
        {messages.length === 0 && (
          <div className="welcome-message">
            <div className="welcome-icon">🔍</div>
            <h2>Fact-Check Any Claim</h2>
            <p>Enter a claim, news story, or celebrity news to verify. Our system searches across multiple news platforms and provides evidence-based verdicts.</p>
            
            <div className="examples-section">
              <strong>📋 Try These Examples:</strong>
              <div className="example-cards">
                <div className="example-card" onClick={() => handleSendMessage("De De Pyaar De 2 released on November 14, 2025")}>
                  <span className="example-label">Movie Release</span>
                  <span className="example-text">"De De Pyaar De 2 released on November 14, 2025"</span>
                </div>
                <div className="example-card" onClick={() => handleSendMessage("Dharmendra died")}>
                  <span className="example-label">Celebrity News</span>
                  <span className="example-text">"Dharmendra died"</span>
                </div>
                <div className="example-card" onClick={() => handleSendMessage("Trump won US 2024 election")}>
                  <span className="example-label">Political Event</span>
                  <span className="example-text">"Trump won US 2024 election"</span>
                </div>
              </div>
            </div>

            <div className="features-section">
              <strong>✨ How It Works:</strong>
              <ul>
                <li><span className="feature-icon">🌐</span> <strong>Multi-Platform Check:</strong> Searches BBC, Reuters, AP, CNN, NYT, Guardian & 12+ major news sources</li>
                <li><span className="feature-icon">⚡</span> <strong>Real-Time Verification:</strong> Instant fact-checking with latest information</li>
                <li><span className="feature-icon">📊</span> <strong>Confidence Scoring:</strong> Shows reliability percentage (0-100%)</li>
                <li><span className="feature-icon">🔗</span> <strong>Source Links:</strong> Direct access to original articles for verification</li>
                <li><span className="feature-icon">✓</span> <strong>Evidence-Based:</strong> Clear facts and reasoning for every verdict</li>
              </ul>
            </div>

            <div className="verdicts-guide">
              <strong>📝 Understanding Verdicts:</strong>
              <div className="verdict-guide-items">
                <div className="verdict-guide-item">
                  <span className="verdict-badge verdict-badge-true">✅ TRUE</span> - Confirmed by multiple sources
                </div>
                <div className="verdict-guide-item">
                  <span className="verdict-badge verdict-badge-false">❌ FALSE</span> - Contradicted by sources
                </div>
                <div className="verdict-guide-item">
                  <span className="verdict-badge verdict-badge-mixed">⚠️ MIXED</span> - Partially true or conflicting info
                </div>
                <div className="verdict-guide-item">
                  <span className="verdict-badge verdict-badge-unverified">❓ UNVERIFIED</span> - No definitive info found
                </div>
              </div>
            </div>
          </div>
        )}
        {messages.map((msg) => (
          <div key={msg.id} className="message-with-actions">
            <MessageItem message={msg} />
            {msg.role === "assistant" && msg.verification && (
              <div className="message-actions">
                <button
                  className="action-btn copy-btn"
                  onClick={() => {
                    navigator.clipboard.writeText(msg.text);
                  }}
                  title="Copy result"
                >
                  📋 Copy
                </button>
                <button
                  className="action-btn print-btn"
                  onClick={() => {
                    window.print();
                  }}
                  title="Print result"
                >
                  🖨️ Print
                </button>
                <button
                  className="action-btn share-btn"
                  onClick={() => setShareMessage(msg)}
                  title="Share result"
                >
                  🔗 Share
                </button>
              </div>
            )}
          </div>
        ))}
        {loading && (
          <div className="message assistant-message">
            <div className="bubble loading">
              <span></span><span></span><span></span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <Composer onSend={handleSendMessage} disabled={loading} />
      <TrendingDashboard isOpen={showTrending} onClose={() => setShowTrending(false)} />
      {shareMessage && (
        <ShareModal
          message={shareMessage}
          isOpen={!!shareMessage}
          onClose={() => setShareMessage(null)}
        />
      )}
    </div>
  );
}
