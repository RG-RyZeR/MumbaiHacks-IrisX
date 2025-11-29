import React, { useState, useEffect } from "react";

interface TrendingItem {
  claim: string;
  count: number;
  verdict: string;
  lastVerified: number;
}

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export default function TrendingDashboard({ isOpen, onClose }: Props) {
  const [trending, setTrending] = useState<TrendingItem[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem("searchHistory");
    if (saved) {
      const history = JSON.parse(saved);
      const counts: Record<string, { count: number; verdict: string; timestamp: number }> = {};

      history.forEach((item: any) => {
        counts[item.query] = {
          count: (counts[item.query]?.count || 0) + 1,
          verdict: item.verdict || "unverified",
          timestamp: item.timestamp,
        };
      });

      const trending = Object.entries(counts)
        .map(([claim, data]: [string, any]) => ({
          claim,
          count: data.count,
          verdict: data.verdict,
          lastVerified: data.timestamp,
        }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 10);

      setTrending(trending);
    }
  }, []);

  if (!isOpen) return null;

  return (
    <div className="trending-overlay" onClick={onClose}>
      <div className="trending-modal" onClick={(e) => e.stopPropagation()}>
        <div className="trending-header">
          <h2>Trending Claims</h2>
          <button className="close-btn" onClick={onClose}>✕</button>
        </div>
        <div className="trending-list">
          {trending.length === 0 ? (
            <p className="trending-empty">No trending claims yet</p>
          ) : (
            trending.map((item, idx) => (
              <div key={idx} className="trending-item">
                <span className="trending-rank">#{idx + 1}</span>
                <div className="trending-content">
                  <p className="trending-claim">{item.claim}</p>
                  <span className="trending-count">Checked {item.count}x</span>
                </div>
                <span className={`verdict-badge verdict-badge-${item.verdict}`}>
                  {item.verdict.toUpperCase()}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
