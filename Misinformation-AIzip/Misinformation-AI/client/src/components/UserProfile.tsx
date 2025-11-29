import React, { useState } from "react";
import { useUser } from "../context/UserContext";

export default function UserProfile() {
  const { user, createUser, logout } = useUser();
  const [showForm, setShowForm] = useState(false);
  const [username, setUsername] = useState("");

  const handleCreateUser = () => {
    if (username.trim()) {
      createUser(username);
      setUsername("");
      setShowForm(false);
    }
  };

  if (!user) {
    return (
      <div className="user-profile">
        {!showForm ? (
          <button
            className="user-login-btn"
            onClick={() => setShowForm(true)}
            title="Create profile"
          >
            👤 Login
          </button>
        ) : (
          <div className="user-form">
            <input
              type="text"
              placeholder="Enter username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && handleCreateUser()}
            />
            <button onClick={handleCreateUser}>Create</button>
            <button onClick={() => setShowForm(false)}>Cancel</button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="user-profile">
      <span className="user-name">👤 {user.username}</span>
      <button className="user-logout-btn" onClick={logout} title="Logout">
        ✕
      </button>
    </div>
  );
}
