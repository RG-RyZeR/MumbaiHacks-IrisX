import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import { analyzeText } from "./services/aiService";
import { setupAuth, isAuthenticated } from "./replitAuth";
import {
  getAllEvents,
  getCategories,
  searchEventsByKeyword,
  getEventsByCategory,
  getEventsByDateRange,
  RECENT_EVENTS_DB,
} from "./services/recentEventsDb";

dotenv.config({ path: path.resolve(__dirname, "../.env") });

const app = express();
const PORT = process.env.PORT ? Number(process.env.PORT) : 4000;

// Middleware
app.use(cors({
  origin: "*",
  credentials: true
}));
app.use(express.json());

// Setup authentication (async, doesn't block server start)
setupAuth(app).catch(err => console.error("Auth setup error:", err));

// Health check
app.get("/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// Auth endpoint
app.get("/api/auth/user", isAuthenticated, async (req: any, res) => {
  try {
    const user = req.user;
    if (!user || !user.claims) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    res.json({
      id: user.claims.sub,
      email: user.claims.email,
      firstName: user.claims.first_name,
      lastName: user.claims.last_name,
      profileImageUrl: user.claims.profile_image_url,
    });
  } catch (error) {
    console.error("Error fetching user:", error);
    res.status(500).json({ message: "Failed to fetch user" });
  }
});

// Chat endpoint - handles both fact-checking and conversations
app.post("/api/chat", async (req, res) => {
  try {
    const { text } = req.body;
    
    if (!text || typeof text !== "string") {
      return res.status(400).json({
        reply: "Please provide a claim to fact-check or a question to ask.",
        verification: {
          detectedClaims: [],
          verdicts: [],
          summary: "No text provided",
        },
        interactionType: "claim_verification",
      });
    }
    const result = await analyzeText(text);
    res.json(result);
  } catch (error) {
    console.error("Error in /api/chat:", error);
    res.status(500).json({
      reply: "Error processing your request. Please try again.",
      verification: {
        detectedClaims: [],
        verdicts: [],
        summary: "Error",
      },
      interactionType: "claim_verification",
    });
  }
});

// Get all verified events and internet data
app.get("/api/events", (req, res) => {
  try {
    const events = getAllEvents();
    res.json({
      totalEvents: events.length,
      lastUpdated: "2025-11-28",
      events: events,
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch events" });
  }
});

// Get events by category
app.get("/api/events/category/:category", (req, res) => {
  try {
    const { category } = req.params;
    const events = getEventsByCategory(category);
    res.json({
      category,
      count: events.length,
      events,
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch events" });
  }
});

// Get available categories
app.get("/api/categories", (req, res) => {
  try {
    const categories = getCategories();
    res.json({
      categories,
      count: categories.length,
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch categories" });
  }
});

// Search events by keyword
app.get("/api/search", (req, res) => {
  try {
    const { query } = req.query;

    if (!query || typeof query !== "string") {
      return res.status(400).json({ error: "Please provide a search query" });
    }

    const results = searchEventsByKeyword(query);
    res.json({
      query,
      found: results.length,
      results,
    });
  } catch (error) {
    res.status(500).json({ error: "Search failed" });
  }
});

// Get events by date range
app.get("/api/events/date-range", (req, res) => {
  try {
    const { start, end } = req.query;

    if (!start || !end || typeof start !== "string" || typeof end !== "string") {
      return res.status(400).json({
        error: "Please provide start and end dates (YYYY-MM-DD format)",
      });
    }

    const events = getEventsByDateRange(start, end);
    res.json({
      dateRange: { start, end },
      found: events.length,
      events,
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch events" });
  }
});

// Database statistics
app.get("/api/stats", (req, res) => {
  try {
    const categories = getCategories();
    const categoryStats: Record<string, number> = {};

    categories.forEach((cat) => {
      categoryStats[cat] = getEventsByCategory(cat).length;
    });

    res.json({
      totalEvents: RECENT_EVENTS_DB.length,
      totalCategories: categories.length,
      lastUpdated: "2025-11-28",
      categoryBreakdown: categoryStats,
      dateRange: {
        earliest: "2024-10-30",
        latest: "2025-11-28",
      },
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch statistics" });
  }
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`✓ Server running on http://0.0.0.0:${PORT}`);
  console.log(`✓ Fact-checking API ready at POST /api/chat`);
  console.log(`✓ Database endpoints available:`);
  console.log(`  - GET /api/events (all events)`);
  console.log(`  - GET /api/categories (list categories)`);
  console.log(`  - GET /api/events/category/:category`);
  console.log(`  - GET /api/search?query=...`);
  console.log(`  - GET /api/events/date-range?start=...&end=...`);
  console.log(`  - GET /api/stats (database statistics)`);
  console.log(`✓ Database: ${RECENT_EVENTS_DB.length} verified events`);
});
