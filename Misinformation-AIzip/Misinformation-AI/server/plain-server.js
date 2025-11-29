const http = require("http");

const server = http.createServer((req, res) => {
  console.log(`[HTTP] ${req.method} ${req.url}`);
  
  if (req.url === "/api/chat" && req.method === "POST") {
    console.log("[HTTP] POST /api/chat received");
    let body = '';
    req.on('data', chunk => {
      body += chunk.toString();
    });
    req.on('end', () => {
      console.log("[HTTP] Request body:", body);
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ reply: "Hello from plain Node HTTP" }));
    });
  } else {
    res.writeHead(404);
    res.end("Not found");
  }
});

server.listen(4000, () => {
  console.log("✅ Plain HTTP server on port 4000");
  setTimeout(() => console.log("Still alive"), 30000);
});

server.on("error", (err) => {
  console.error("Server error:", err);
});

process.on("uncaughtException", (err) => {
  console.error("Uncaught:", err);
});
