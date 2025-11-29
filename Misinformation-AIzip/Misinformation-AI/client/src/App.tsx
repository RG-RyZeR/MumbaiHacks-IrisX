import React, { useState } from "react";
import ChatWindow from "./components/ChatWindow";
import ThemeToggle from "./components/ThemeToggle";
import UserProfile from "./components/UserProfile";
import Login from "./components/Login";
import { useTheme } from "./context/ThemeContext";
import { useAuth } from "./hooks/useAuth";

export default function App() {
  const { theme } = useTheme();
  const { isAuthenticated, isLoading } = useAuth();
  const [skipLogin, setSkipLogin] = useState(false);

  if (isLoading) {
    return (
      <div className={`app theme-${theme}`} style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "100vh" }}>
        <div style={{ textAlign: "center" }}>
          <p style={{ color: "#a855f7", fontSize: "18px" }}>Loading...</p>
        </div>
      </div>
    );
  }

  if (!skipLogin && !isAuthenticated) {
    return <Login onSkip={() => setSkipLogin(true)} />;
  }

  return (
    <div className={`app theme-${theme}`}>
      <header className="app-header">
        <div className="header-content">
          <div className="header-logo">🔍</div>
          <div className="header-text">
            <h1>Misinformation AI Assistant</h1>
            <p>Real-time fact-checking with multi-source verification</p>
          </div>
        </div>
        <div className="header-controls">
          <div className="header-info">
            ✅ Verified to November 28, 2025 • Multi-source cross-check • 30+ verified events
            {!isAuthenticated && " • Guest Mode"}
          </div>
          <div className="header-buttons">
            <ThemeToggle />
            {isAuthenticated ? (
              <UserProfile />
            ) : (
              <a href="/api/login" className="login-header-btn">
                Login
              </a>
            )}
          </div>
        </div>
      </header>
      <main className="app-main">
        <ChatWindow isAuthenticated={isAuthenticated} isLoading={isLoading} />
      </main>
    </div>
  );
}
