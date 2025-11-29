import React, { useState } from "react";
import { ChatMessage } from "../types";

interface Props {
  message: ChatMessage;
  isOpen: boolean;
  onClose: () => void;
}

export default function ShareModal({ message, isOpen, onClose }: Props) {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const shareUrl = `${window.location.origin}?share=${encodeURIComponent(
    JSON.stringify({
      claim: message.text,
      verification: message.verification,
      timestamp: message.timestamp,
    })
  )}`;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCopyText = () => {
    const text = `Fact-Check: ${message.text}\n\n${message.verification?.summary || ""}`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="share-overlay" onClick={onClose}>
      <div className="share-modal" onClick={(e) => e.stopPropagation()}>
        <div className="share-header">
          <h3>Share This Verification</h3>
          <button className="close-btn" onClick={onClose}>✕</button>
        </div>
        <div className="share-options">
          <button className="share-btn" onClick={handleCopyLink}>
            🔗 Copy Link
          </button>
          <button className="share-btn" onClick={handleCopyText}>
            📋 Copy Text
          </button>
          <button
            className="share-btn"
            onClick={() => window.print()}
          >
            🖨️ Print
          </button>
        </div>
        {copied && <div className="share-feedback">Copied!</div>}
        <div className="share-link">
          <small>Share link:</small>
          <input type="text" value={shareUrl} readOnly />
        </div>
      </div>
    </div>
  );
}
