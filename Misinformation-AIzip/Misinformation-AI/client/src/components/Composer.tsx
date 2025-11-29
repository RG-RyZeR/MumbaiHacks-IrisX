import React, { useState } from "react";

interface Props {
  onSend: (text: string) => void;
  disabled: boolean;
}

export default function Composer({ onSend, disabled }: Props) {
  const [input, setInput] = useState("");

  function handleSend() {
    if (input.trim()) {
      onSend(input);
      setInput("");
    }
  }

  function handleExampleClick(example: string) {
    setInput(example);
  }

  function handleKeyPress(e: React.KeyboardEvent) {
    if (e.key === "Enter" && !e.shiftKey && !disabled) {
      e.preventDefault();
      handleSend();
    }
  }

  return (
    <div className="composer">
      <div className="composer-input-wrapper">
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="🔍 Enter a claim to verify... (e.g., 'Did movie X release?', 'Is celebrity Y alive?')"
          disabled={disabled}
          rows={3}
        />
        <div className="composer-buttons">
          <button 
            onClick={handleSend} 
            disabled={disabled || !input.trim()}
            className="send-button"
          >
            {disabled ? (
              <>
                <span className="spinner"></span> Analyzing...
              </>
            ) : (
              <>
                Send <span className="send-icon">→</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
