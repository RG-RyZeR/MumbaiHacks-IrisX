const express = require("express");
const app = express();

process.on("uncaughtException", (err) => {
  console.error("❌ UNCAUGHT EXCEPTION:", err.message);
  console.error(err.stack);
});

process.on("unhandledRejection", (reason) => {
  console.error("❌ UNHANDLED REJECTION:", reason);
});

app.use(express.json());

app.get("/health", (req, res) => {
  console.log("[TEST] Health check");
  res.json({ status: "ok" });
});

app.post("/api/chat", (req, res) => {
  console.log("[TEST] Chat endpoint hit with body:", JSON.stringify(req.body));
  res.json({ reply: "Test response" });
});

const server = app.listen(4000, () => {
  console.log("✅ Test server running on port 4000");
  setTimeout(() => {
    console.log("Server still alive");
  }, 30000);
});

server.on("error", (err) => {
  console.error("❌ SERVER ERROR:", err.message);
});
