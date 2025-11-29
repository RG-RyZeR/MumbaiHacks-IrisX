import React from "react";
import { ChatMessage, ClaimVerdict } from "../types";

type ProbabilityBreakdown = {
  fact: number;
  lie: number;
  rumor: number;
};

function getProbabilityBreakdown(verdict: ClaimVerdict["verdict"], confidence: number): ProbabilityBreakdown {
  const remaining = Math.max(0, 1 - confidence);

  switch (verdict) {
    case "true":
      return {
        fact: confidence,
        lie: remaining * 0.35,
        rumor: remaining * 0.65,
      };
    case "false":
      return {
        fact: remaining * 0.35,
        lie: confidence,
        rumor: remaining * 0.65,
      };
    case "mixed":
      return {
        fact: confidence * 0.5,
        lie: confidence * 0.5,
        rumor: remaining,
      };
    case "unverified":
    default:
      const rumorBias = Math.max(confidence, 0.6);
      const leftover = Math.max(0, 1 - rumorBias);
      return {
        fact: leftover * 0.4,
        lie: leftover * 0.6,
        rumor: rumorBias,
      };
  }
}

interface Props {
  message: ChatMessage;
}

export default function MessageItem({ message }: Props) {
  const isAssistant = message.role === "assistant";

  return (
    <div className={`message ${isAssistant ? "assistant-message" : "user-message"}`}>
      <div className="message-avatar">
        {isAssistant ? "🤖" : "👤"}
      </div>
      <div className="message-content">
        <div className="bubble">{message.text}</div>
        {message.verification && message.verification.verdicts.length > 0 && (
          <div className="verification-panel">
            <div className="verdicts-header">
              <strong>📋 Verification Results</strong>
              <span className="claims-count">{message.verification.verdicts.length} claim(s) analyzed</span>
            </div>
            <div className="verdicts">
              {message.verification.verdicts.map((v, idx) => (
                <div key={idx} className={`verdict verdict-${v.verdict}`}>
                  {(() => {
                    const probabilities = getProbabilityBreakdown(v.verdict, v.confidence);
                    return (
                      <div className="probability-graph">
                        <div className="probability-title">Probability (Fact • Lie • Rumor)</div>
                        <div className="probability-bars">
                          {(["fact", "lie", "rumor"] as const).map((labelKey) => (
                            <div key={labelKey} className="probability-bar">
                              <div className="probability-bar-header">
                                <span>
                                  {labelKey === "fact" ? "Fact" : labelKey === "lie" ? "Lie" : "Rumor"}
                                </span>
                                <span>{Math.round(probabilities[labelKey] * 100)}%</span>
                              </div>
                              <div className="probability-track">
                                <div
                                  className={`probability-fill probability-${labelKey}`}
                                  style={{ width: `${probabilities[labelKey] * 100}%` }}
                                ></div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })()}
                  <div className="verdict-header">
                    <strong className="verdict-claim">{v.claim}</strong>
                    <span className={`verdict-badge verdict-badge-${v.verdict}`}>
                      {v.verdict === "true"
                        ? "✅ TRUE"
                        : v.verdict === "false"
                        ? "⚠️ FALSE"
                        : v.verdict === "mixed"
                        ? "🔀 MIXED"
                        : "❓ UNVERIFIED"}
                    </span>
                  </div>

                  <div className="confidence">
                    <div className="confidence-label">Confidence:</div>
                    <div className="confidence-bar">
                      <div
                        className={`confidence-fill confidence-${v.verdict}`}
                        style={{ width: `${v.confidence * 100}%` }}
                      ></div>
                      <span className="confidence-text">{(v.confidence * 100).toFixed(0)}%</span>
                    </div>
                  </div>

                  {v.evidence.length > 0 && (
                    <div className="evidence">
                      <strong className="evidence-title">📚 Evidence:</strong>
                      <ul className="evidence-list">
                        {v.evidence.slice(0, 3).map((e, i) => (
                          <li key={i}>{e}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {v.sources.length > 0 && (
                    <div className="sources">
                      <strong className="sources-title">🔗 Sources:</strong>
                      <div className="sources-list">
                        {v.sources.slice(0, 4).map((s, i) => (
                          <a
                            key={i}
                            href={s.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="source-badge"
                            title={`Visit ${s.name}`}
                          >
                            {s.name} ↗
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
            {message.verification.summary && (
              <div className="verification-summary">{message.verification.summary}</div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
