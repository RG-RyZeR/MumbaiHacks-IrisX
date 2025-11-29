const http = require("http");

const server = http.createServer((req, res) => {
  console.log(`[REQUEST] ${req.method} ${req.url}`);
  res.writeHead(200, { "Content-Type": "application/json" });
  res.end(JSON.stringify({ ok: true }));
});

server.listen(4000, "localhost", () => {
  console.log("✅ Server listening on port 4000");
  
  // Make a request from within Node
  setTimeout(() => {
    console.log("[CLIENT] Making internal request...");
    const options = {
      hostname: "localhost",
      port: 4000,
      path: "/health",
      method: "GET"
    };
    
    const req = http.request(options, (res) => {
      console.log("[CLIENT] Response status:", res.statusCode);
      res.on("data", (chunk) => {
        console.log("[CLIENT] Response:", chunk.toString());
      });
    });
    
    req.on("error", (e) => {
      console.error("[CLIENT] Error:", e.message);
    });
    
    req.end();
  }, 1000);
});

process.on("uncaughtException", (e) => {
  console.error("[UNCAUGHT]", e.message);
});
