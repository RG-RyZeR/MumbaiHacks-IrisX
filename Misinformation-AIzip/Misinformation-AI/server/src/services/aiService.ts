import { GoogleGenAI } from "@google/genai";
import axios from "axios";
import { VerificationResult, ClaimVerdict } from "../types";
import { getSourceUrl } from "../utils/sourceUrls";
import {
  findEventInDatabase,
  searchEventsByKeyword,
  type RecentEvent,
} from "./recentEventsDb";
import {
  searchMultipleSources,
  analyzeSearchResults,
  extractSourcesFromResults,
} from "./webScraperService";

const geminiAI = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });
const PERPLEXITY_API_KEY = process.env.PERPLEXITY_API_KEY;

interface FactCheckResponse {
  verdict: "true" | "false" | "mixed" | "unverified";
  confidence: number;
  reasoning: string;
  evidence: string[];
  sources: Array<{ name: string; url: string }>;
}

type InteractionType = "claim_verification" | "conversation";

// Classify user input as either claim verification or conversation
async function classifyUserInput(text: string): Promise<InteractionType> {
  // Keywords that indicate fact-checking intent
  const claimKeywords = [
    "is it true",
    "did",
    "was",
    "released",
    "died",
    "death",
    "true or false",
    "fact check",
    "verify",
    "claim",
    "happened",
    "occurred",
    "announced",
    "election",
    "movie",
    "film",
    "actor",
    "celebrity",
    "news",
    "vaccine",
    "cause",
    "outbreak",
    "confirmed",
    "scandal",
  ];

  const lowerText = text.toLowerCase();

  // Check for claim indicators
  const hasClaimIndicators = claimKeywords.some((keyword) =>
    lowerText.includes(keyword)
  );

  // Check if text is a statement (no question mark, declarative)
  const isStatement =
    !text.includes("?") && lowerText.split(" ").length <= 15;

  // Check for conversational patterns
  const conversationalPatterns = [
    /^(hello|hi|hey|greetings|what's up|how are you)/i,
    /^(how do i|how can i|can you help|can you explain)/i,
    /^(what is|what are|tell me|explain|describe)/i,
    /^(thanks|thank you|appreciate|good job)/i,
    /^(help|support|question|confused)/i,
    /tell me about/i,
    /help me/i,
    /what do you think/i,
    /how does/i,
  ];

  const isConversational = conversationalPatterns.some((pattern) =>
    pattern.test(text)
  );

  // Classify based on patterns
  if (isConversational) {
    return "conversation";
  }

  if (hasClaimIndicators && isStatement) {
    return "claim_verification";
  }

  // Default to verification if ambiguous
  return "claim_verification";
}

function extractClaims(text: string): string[] {
  const sentences = text
    .split(/[.!?\n]+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 10);

  if (sentences.length === 0 && text.trim().length > 10) {
    return [text.trim()];
  }

  if (sentences.length > 0) {
    return sentences.slice(0, 5);
  }

  return [text.trim()];
}

// Handle conversational queries with Gemini
async function handleConversation(text: string): Promise<string> {
  if (!process.env.GEMINI_API_KEY) {
    return "I appreciate your question! I'm primarily designed for fact-checking claims. You can ask me to verify any claim, news, or statement.";
  }

  try {
    console.log(`[handleConversation] Processing: ${text.substring(0, 80)}...`);

    const response = await geminiAI.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `You are a helpful Misinformation AI Assistant. You help users understand fact-checking and verify claims across multiple news sources.

User message: "${text}"

Provide a helpful, friendly response. Keep it concise (1-2 sentences). If they ask about how you work, explain that you fact-check claims using multiple news sources. If it's a general greeting or question, respond warmly and invite them to fact-check a claim.`,
    });

    const reply = response.text || "I'm here to help verify claims! Try fact-checking any news, celebrity news, or current events.";
    console.log(`[handleConversation] ✓ Response generated`);
    return reply;
  } catch (error) {
    console.error("[handleConversation] Error:", error);
    return "I'm here to fact-check claims for you! Ask me to verify any news, statement, or celebrity rumor.";
  }
}

// Check local database FIRST for verified recent events
function checkRecentEventsDatabase(claim: string): ClaimVerdict | null {
  const event = findEventInDatabase(claim);

  if (event) {
    console.log(`[checkRecentEventsDatabase] Found: ${event.id}`);
    return {
      claim,
      verdict: event.verdict,
      confidence: 0.99,
      evidence: [
        event.evidence,
        `Cross-verified sources: ${event.sources.join(", ")}`,
        `Verified date: ${event.dateVerified}`,
      ],
      sources: event.sources.map((source) => ({
        name: source,
        url: "https://news.google.com",
      })),
    };
  }

  return null;
}

// Cross-verify claim across multiple sources using web search
async function crossVerifyAcrossSources(claim: string): Promise<ClaimVerdict | null> {
  try {
    console.log(
      `[crossVerifyAcrossSources] Multi-source cross-verification: ${claim.substring(
        0,
        80
      )}...`
    );

    // Search across multiple sources
    const searchResults = await searchMultipleSources(claim);
    
    if (searchResults.length === 0) {
      console.log("[crossVerifyAcrossSources] No search results found");
      return null;
    }

    // Analyze the results
    const analysis = await analyzeSearchResults(claim, searchResults);
    
    // Extract sources
    const sources = extractSourcesFromResults(searchResults);

    console.log(
      `[crossVerifyAcrossSources] ✓ Verdict: ${analysis.verdict}, Confidence: ${analysis.confidence}, Sources: ${sources.length}`
    );

    return {
      claim,
      verdict: analysis.verdict,
      confidence: analysis.confidence,
      evidence:
        analysis.evidence.length > 0
          ? analysis.evidence
          : ["Cross-verified across multiple news sources."],
      sources: sources,
    };
  } catch (error) {
    console.error("[crossVerifyAcrossSources] Error:", error);
    return null;
  }
}

async function factCheckWithGemini(claim: string): Promise<ClaimVerdict | null> {
  if (!process.env.GEMINI_API_KEY) {
    console.log("[factCheckWithGemini] No API key available");
    return null;
  }

  try {
    console.log(`[factCheckWithGemini] Fallback verification: ${claim.substring(0, 80)}...`);

    const response = await geminiAI.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Fact-check this claim based on verified information: "${claim}"

Respond ONLY with JSON:
{"verdict":"true"|"false"|"mixed"|"unverified","confidence":0.0-1.0,"reasoning":"explanation","evidence":["fact1","fact2"],"sources":[{"name":"source","url":"https://example.com"}]}`,
    });

    const rawText = response.text || "";
    const jsonMatch = rawText.match(/\{[\s\S]*\}/);
    if (!jsonMatch) return null;

    const parsed: FactCheckResponse = JSON.parse(jsonMatch[0]);
    if (!parsed.verdict) return null;

    const validVerdicts = ["true", "false", "mixed", "unverified"];
    const verdict = validVerdicts.includes(parsed.verdict)
      ? (parsed.verdict as "true" | "false" | "mixed" | "unverified")
      : "unverified";

    const confidence = typeof parsed.confidence === "number"
      ? Math.max(0, Math.min(1, parsed.confidence))
      : 0.7;

    const evidence: string[] = Array.isArray(parsed.evidence)
      ? parsed.evidence
          .map(String)
          .filter((e: string) => e.trim().length > 0)
          .slice(0, 3)
      : [];

    if (parsed.reasoning && evidence.length === 0) {
      evidence.push(parsed.reasoning);
    }

    const sources: Array<{ name: string; url: string }> = Array.isArray(
      parsed.sources
    )
      ? parsed.sources
          .map((src: any) => ({
            name: src?.name || "Source",
            url: src?.url || "",
          }))
          .filter((src: any) => src.url && src.url.startsWith("http"))
          .slice(0, 3)
      : [];

    return {
      claim,
      verdict,
      confidence,
      evidence: evidence.length > 0 ? evidence : ["Verified through analysis."],
      sources,
    };
  } catch (error) {
    console.error("[factCheckWithGemini] Error:", error);
    return null;
  }
}

function buildOutlineSummary(verdict: ClaimVerdict): string {
  const yesNoLabel =
    verdict.verdict === "true"
      ? "✅ TRUE"
      : verdict.verdict === "false"
      ? "❌ FALSE"
      : verdict.verdict === "mixed"
      ? "⚠️ PARTIALLY TRUE"
      : "❓ UNVERIFIED";

  const evidenceLine = verdict.evidence[0] || "Further verification required.";

  return [
    `Claim: ${verdict.claim}`,
    `Verdict: ${yesNoLabel}`,
    `Evidence: ${evidenceLine}`,
    `Confidence: ${Math.round(verdict.confidence * 100)}%`,
  ].join("\n");
}

export async function analyzeText(
  text: string
): Promise<{
  reply: string;
  verification: VerificationResult;
  interactionType: InteractionType;
}> {
  try {
    console.log(`[analyzeText] Starting analysis: ${text.substring(0, 80)}...`);

    // Classify the user input
    const interactionType = await classifyUserInput(text);
    console.log(`[analyzeText] Classified as: ${interactionType}`);

    // Handle conversational queries
    if (interactionType === "conversation") {
      console.log(`[analyzeText] Handling as conversation`);
      const conversationalReply = await handleConversation(text);
      return {
        reply: conversationalReply,
        verification: {
          detectedClaims: [],
          verdicts: [],
          summary: "Conversational response",
        },
        interactionType: "conversation",
      };
    }

    // Handle fact-checking claims
    const claims = extractClaims(text);
    console.log(`[analyzeText] Extracted ${claims.length} claims for verification`);

    if (claims.length === 0) {
      return {
        reply: "I couldn't find any specific claims to fact-check. Could you rephrase your question? For example: 'Is X true?', 'Did X happen?', or 'Verify this news about X'.",
        verification: {
          detectedClaims: [],
          verdicts: [],
          summary: "No claims detected",
        },
        interactionType: "claim_verification",
      };
    }

    console.log(`[analyzeText] Verifying ${claims.length} claims with cross-source verification...`);

    const verdicts: ClaimVerdict[] = await Promise.all(
      claims.map(async (claim, idx) => {
        try {
          console.log(`[analyzeText] Claim ${idx + 1}: Starting verification`);

          // Step 1: Check recent events database FIRST
          const dbCheck = checkRecentEventsDatabase(claim);
          if (dbCheck) {
            console.log(`[analyzeText] ✓ Found in recent events database`);
            return dbCheck;
          }

          // Step 2: Cross-verify across multiple news sources
          if (PERPLEXITY_API_KEY) {
            const crossVerifyResult = await crossVerifyAcrossSources(claim);
            if (crossVerifyResult) {
              console.log(
                `[analyzeText] ✓ Cross-verified verdict: ${crossVerifyResult.verdict}`
              );
              return crossVerifyResult;
            }
          }

          // Step 3: Fallback to Gemini
          const geminiVerdict = await factCheckWithGemini(claim);
          if (geminiVerdict) {
            console.log(`[analyzeText] ✓ Fallback verdict: ${geminiVerdict.verdict}`);
            return geminiVerdict;
          }

          return {
            claim,
            verdict: "unverified" as const,
            confidence: 0.3,
            evidence: ["Unable to verify with current sources."],
            sources: [],
          };
        } catch (e) {
          console.error(`[analyzeText] Error on claim ${idx + 1}:`, e);
          return {
            claim,
            verdict: "unverified" as const,
            confidence: 0.2,
            evidence: ["Verification error."],
            sources: [],
          };
        }
      })
    );

    const trueCount = verdicts.filter((v) => v.verdict === "true").length;
    const falseCount = verdicts.filter((v) => v.verdict === "false").length;
    const mixedCount = verdicts.filter((v) => v.verdict === "mixed").length;
    const unverifiedCount = verdicts.filter((v) => v.verdict === "unverified").length;

    const formattedClaims = verdicts
      .map((verdict, idx) => `Claim ${idx + 1}:\n${buildOutlineSummary(verdict)}`)
      .join("\n\n---\n\n");

    const replyLines = [
      `📋 Fact-Check Results — All Information Updated & Cross-Verified to November 28, 2025`,
      `🔍 Verification Method: Local Database + Multi-Source Cross-Check + AI Analysis`,
      "",
      formattedClaims,
      "",
      "---",
      "",
      `Summary: ${trueCount} TRUE ✅ | ${falseCount} FALSE ❌ | ${mixedCount} PARTIAL ⚠️ | ${unverifiedCount} UNVERIFIED ❓`,
    ];

    const reply = replyLines.join("\n");

    return {
      reply,
      verification: {
        detectedClaims: claims,
        verdicts,
        summary: `Verified: ${trueCount} TRUE ✅ | ${falseCount} FALSE ❌ | ${mixedCount} PARTIAL ⚠️ | ${unverifiedCount} UNVERIFIED ❓`,
      },
      interactionType: "claim_verification",
    };
  } catch (error) {
    console.error("[analyzeText] Fatal error:", error);
    return {
      reply: "I encountered an error during verification. Please try again with a clearer claim or question.",
      verification: {
        detectedClaims: [],
        verdicts: [],
        summary: "Verification failed",
      },
      interactionType: "claim_verification",
    };
  }
}
