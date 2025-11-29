import axios from "axios";
import * as cheerio from "cheerio";

interface WebSearchResult {
  title: string;
  url: string;
  snippet: string;
  source: string;
}

const MAJOR_NEWS_SOURCES = [
  "https://www.bbc.com",
  "https://www.reuters.com",
  "https://apnews.com",
  "https://www.cnn.com",
  "https://www.theguardian.com",
  "https://www.aljazeera.com",
  "https://www.nytimes.com",
];

export async function searchMultipleSources(query: string): Promise<WebSearchResult[]> {
  try {
    console.log(`[searchMultipleSources] Searching for: "${query}"`);
    
    // Use DuckDuckGo as fallback for web search (no API key needed)
    const searchUrl = `https://duckduckgo.com/html/?q=${encodeURIComponent(query)}`;
    
    const response = await axios.get(searchUrl, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"
      },
      timeout: 10000
    });

    const $ = cheerio.load(response.data);
    const results: WebSearchResult[] = [];

    $(".result").each((_, element) => {
      const $el = $(element);
      const title = $el.find(".result__title").text().trim();
      const url = $el.find(".result__url").attr("href") || "";
      const snippet = $el.find(".result__snippet").text().trim();
      
      if (title && url && snippet) {
        results.push({
          title,
          url,
          snippet,
          source: new URL(url).hostname || "unknown"
        });
      }
    });

    console.log(`[searchMultipleSources] Found ${results.length} results`);
    return results.slice(0, 8);
  } catch (error) {
    console.error("[searchMultipleSources] Error:", error);
    return [];
  }
}

export async function analyzeSearchResults(
  claim: string,
  results: WebSearchResult[]
): Promise<{
  verdict: "true" | "false" | "mixed" | "unverified";
  confidence: number;
  evidence: string[];
  supportingCount: number;
  contradictingCount: number;
}> {
  try {
    if (results.length === 0) {
      return {
        verdict: "unverified",
        confidence: 0.3,
        evidence: ["No search results found for verification"],
        supportingCount: 0,
        contradictingCount: 0
      };
    }

    console.log(`[analyzeSearchResults] Analyzing ${results.length} results for claim: "${claim}"`);

    const claimLower = claim.toLowerCase();
    const snippets = results.map(r => r.snippet.toLowerCase()).join(" ");

    // Simple keyword matching to determine verdict
    const supportingKeywords = ["confirm", "true", "verified", "yes", "correct", "accurate", "true"];
    const contradictingKeywords = ["false", "not", "deny", "incorrect", "wrong", "no", "hoax", "fake"];

    let supportingCount = 0;
    let contradictingCount = 0;

    results.forEach(result => {
      const snippetLower = result.snippet.toLowerCase();
      
      supportingKeywords.forEach(keyword => {
        if (snippetLower.includes(keyword)) supportingCount++;
      });
      
      contradictingKeywords.forEach(keyword => {
        if (snippetLower.includes(keyword)) contradictingCount++;
      });
    });

    let verdict: "true" | "false" | "mixed" | "unverified" = "unverified";
    let confidence = 0.5;

    if (supportingCount > contradictingCount * 2) {
      verdict = "true";
      confidence = Math.min(0.95, 0.5 + (supportingCount / results.length) * 0.45);
    } else if (contradictingCount > supportingCount * 2) {
      verdict = "false";
      confidence = Math.min(0.95, 0.5 + (contradictingCount / results.length) * 0.45);
    } else if (supportingCount > 0 && contradictingCount > 0) {
      verdict = "mixed";
      confidence = 0.65;
    } else {
      verdict = "unverified";
      confidence = 0.4;
    }

    const evidence = results
      .slice(0, 3)
      .map(r => `${r.source}: ${r.snippet}`)
      .filter(e => e.trim().length > 0);

    console.log(
      `[analyzeSearchResults] Verdict: ${verdict}, Confidence: ${confidence}, Supporting: ${supportingCount}, Contradicting: ${contradictingCount}`
    );

    return {
      verdict,
      confidence,
      evidence: evidence.length > 0 ? evidence : ["Analyzed across multiple news sources"],
      supportingCount,
      contradictingCount
    };
  } catch (error) {
    console.error("[analyzeSearchResults] Error:", error);
    return {
      verdict: "unverified",
      confidence: 0.3,
      evidence: ["Error analyzing search results"],
      supportingCount: 0,
      contradictingCount: 0
    };
  }
}

export function extractSourcesFromResults(results: WebSearchResult[]): Array<{ name: string; url: string }> {
  const sourceMap = new Map<string, string>();
  
  results.forEach(result => {
    if (!sourceMap.has(result.source)) {
      sourceMap.set(result.source, result.url);
    }
  });

  return Array.from(sourceMap.entries())
    .map(([name, url]) => ({ name, url }))
    .slice(0, 5);
}
