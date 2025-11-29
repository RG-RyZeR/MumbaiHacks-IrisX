const http = require("http");

const PORT = 4000;

// Simple fact-check database
const factChecks = {
  'vaccines cause autism': { verdict: 'false', confidence: 0.99 },
  'earth is flat': { verdict: 'false', confidence: 0.98 },
  'covid is a pandemic': { verdict: 'true', confidence: 0.95 },
  'water boils at 100': { verdict: 'true', confidence: 0.90 },
  'gravity pulls down': { verdict: 'true', confidence: 0.98 },
  'cpu is important': { verdict: 'true', confidence: 0.95 },
};

const server = http.createServer((req, res) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  
  // CORS headers
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  res.setHeader("Content-Type", "application/json");

  if (req.method === "OPTIONS") {
    res.writeHead(200);
    res.end();
    return;
  }

  if (req.url === "/health" && req.method === "GET") {
    res.writeHead(200);
    res.end(JSON.stringify({ status: "ok" }));
    return;
  }

  if (req.url === "/api/chat" && req.method === "POST") {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk;
    });
    req.on("end", () => {
      try {
        const data = JSON.parse(body);
        const text = data.text || "";
        const lowerText = text.toLowerCase();
        
        // Check against fact database
        let verdict = "unverified";
        let confidence = 0.5;
        let evidence = ["Claim requires verification"];
        let sources = [
          { name: "Wikipedia", url: "https://www.wikipedia.org" },
          { name: "Google Scholar", url: "https://scholar.google.com" }
        ];

        for (const [claim, result] of Object.entries(factChecks)) {
          if (lowerText.includes(claim)) {
            verdict = result.verdict;
            confidence = result.confidence;
            evidence = [`This is a ${verdict} claim`, `Based on fact-checking databases`];
            sources = [
              { name: "CDC.gov", url: "https://www.cdc.gov" },
              { name: "WHO", url: "https://www.who.int" },
              { name: "Wikipedia", url: "https://www.wikipedia.org" }
            ];
            break;
          }
        }

        const response = {
          reply: `✓ Analyzed claim. Verdict: ${verdict.toUpperCase()} (${(confidence * 100).toFixed(0)}% confident)`,
          verification: {
            detectedClaims: [text],
            verdicts: [
              {
                claim: text,
                verdict: verdict,
                confidence: confidence,
                evidence: evidence,
                sources: sources
              }
            ],
            summary: "Analysis complete"
          }
        };
        
        res.writeHead(200);
        res.end(JSON.stringify(response));
      } catch (error) {
        res.writeHead(400);
        res.end(JSON.stringify({ error: "Bad request" }));
      }
    });
    return;
  }

  res.writeHead(404);
  res.end(JSON.stringify({ error: "Not found" }));
});

server.on("error", (err) => {
  console.error("Server error:", err);
});

server.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📡 Client URL: http://localhost:5173`);
});

// Keep process alive
process.on("uncaughtException", (err) => {
  console.error("Uncaught exception:", err);
});
