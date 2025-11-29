import { Request, Response } from "express";
import { analyzeText } from "../services/aiService";

export async function handleChat(req: Request, res: Response) {
  console.log("[chatController] handleChat called");
  try {
    const { text } = req.body;
    console.log(`[chatController] Received text: ${text?.substring(0, 50)}...`);

    if (!text || typeof text !== "string") {
      console.log("[chatController] Invalid text format");
      return res.status(400).json({ error: "text field is required and must be a string" });
    }

    if (text.trim().length === 0) {
      console.log("[chatController] Empty text");
      return res.status(400).json({ error: "text cannot be empty" });
    }

    console.log("[chatController] Calling analyzeText");
    const result = await analyzeText(text);
    console.log("[chatController] analyzeText returned");
    res.json(result);
  } catch (error) {
    console.error("[chatController] Error:", error);
    res.status(500).json({ error: "Failed to process request" });
  }
}
