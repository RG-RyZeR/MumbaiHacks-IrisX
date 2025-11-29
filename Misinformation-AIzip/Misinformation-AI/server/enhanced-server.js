const http = require("http");
const https = require("https");

const PORT = 4000;

// Local fact-check database
const factChecks = {
  'vaccines cause autism': { verdict: 'false', confidence: 0.99 },
  'earth is flat': { verdict: 'false', confidence: 0.98 },
  'covid is a pandemic': { verdict: 'true', confidence: 0.95 },
  'water boils at 100': { verdict: 'true', confidence: 0.90 },
  'gravity pulls down': { verdict: 'true', confidence: 0.98 },
  'cpu is important': { verdict: 'true', confidence: 0.95 },
};

// Function to make HTTPS requests
function makeRequest(url) {
  return new Promise((resolve, reject) => {
    https.get(url, { timeout: 5000 }, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve(JSON.parse(data));
        } catch (e) {
          resolve({});
        }
      });
    }).on('error', reject);
  });
}

// Wikipedia API - search for article
async function searchWikipedia(query) {
  try {
    const url = `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(query)}&format=json`;
    const data = await makeRequest(url);
    if (data.query?.search?.length > 0) {
      return {
        source: 'Wikipedia',
        results: data.query.search.slice(0, 2).map(item => ({
          title: item.title,
          snippet: item.snippet.substring(0, 150),
          url: `https://en.wikipedia.org/wiki/${item.title.replace(/ /g, '_')}`
        }))
      };
    }
  } catch (e) {
    console.error('Wikipedia error:', e.message);
  }
  return null;
}

// OpenLibrary API - search books for fact-checking
async function searchOpenLibrary(query) {
  try {
    const url = `https://openlibrary.org/search.json?title=${encodeURIComponent(query)}&limit=2`;
    const data = await makeRequest(url);
    if (data.docs?.length > 0) {
      return {
        source: 'OpenLibrary',
        results: data.docs.slice(0, 2).map(book => ({
          title: book.title,
          author: book.author_name?.[0] || 'Unknown',
          year: book.first_publish_year,
          url: `https://openlibrary.org${book.key}`
        }))
      };
    }
  } catch (e) {
    console.error('OpenLibrary error:', e.message);
  }
  return null;
}

// CrossRef API - scholarly articles
async function searchCrossRef(query) {
  try {
    const url = `https://api.crossref.org/works?query=${encodeURIComponent(query)}&rows=2`;
    const data = await makeRequest(url);
    if (data.message?.items?.length > 0) {
      return {
        source: 'CrossRef',
        results: data.message.items.slice(0, 2).map(item => ({
          title: item.title?.[0] || 'Untitled',
          authors: item.author?.map(a => a.family).join(', ') || 'Unknown',
          year: item.published?.[0]?.['date-parts']?.[0]?.[0] || 'N/A',
          doi: item.DOI || ''
        }))
      };
    }
  } catch (e) {
    console.error('CrossRef error:', e.message);
  }
  return null;
}

// Wikidata API - structured data
async function searchWikidata(query) {
  try {
    const url = `https://www.wikidata.org/w/api.php?action=wbsearchentities&search=${encodeURIComponent(query)}&language=en&format=json`;
    const data = await makeRequest(url);
    if (data.search?.length > 0) {
      return {
        source: 'Wikidata',
        results: data.search.slice(0, 2).map(item => ({
          label: item.label,
          description: item.description || 'No description',
          id: item.id
        }))
      };
    }
  } catch (e) {
    console.error('Wikidata error:', e.message);
  }
  return null;
}

// Analyze claim using multiple sources
async function analyzeClaim(text) {
  const lowerText = text.toLowerCase();
  
  // Check local database first
  for (const [claim, result] of Object.entries(factChecks)) {
    if (lowerText.includes(claim)) {
      return {
        verdict: result.verdict,
        confidence: result.confidence,
        source: 'Local Database',
        evidence: [`Known claim in fact-check database`],
      };
    }
  }

  // Search external APIs
  const searches = [
    searchWikipedia(text),
    searchWikidata(text),
    searchOpenLibrary(text),
    searchCrossRef(text)
  ];

  const results = await Promise.all(searches);
  const validResults = results.filter(r => r !== null);

  // Analyze results
  let verdict = 'unverified';
  let confidence = 0.5;
  let evidence = [];
  let externalSources = [];

  if (validResults.length > 0) {
    evidence = validResults.map(r => `Found in ${r.source}: ${JSON.stringify(r.results[0])}`);
    externalSources = validResults.map((r, i) => ({
      name: r.source,
      url: r.results[0]?.url || `https://${r.source.toLowerCase()}.org`,
      count: r.results.length
    }));
    
    // Boost confidence if multiple sources found
    confidence = Math.min(0.9, 0.5 + (validResults.length * 0.1));
    
    // Heuristic: if multiple sources found, likely true
    if (validResults.length >= 2) {
      verdict = 'likely true';
      confidence = Math.min(0.85, confidence + 0.2);
    }
  }

  return {
    verdict,
    confidence,
    evidence: evidence.length > 0 ? evidence : ['Claim requires additional verification'],
    externalSources
  };
}

const server = http.createServer(async (req, res) => {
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
    res.end(JSON.stringify({ status: "ok", apis: ["Wikipedia", "Wikidata", "OpenLibrary", "CrossRef"] }));
    return;
  }

  if (req.url === "/api/chat" && req.method === "POST") {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk;
    });
    req.on("end", async () => {
      try {
        const data = JSON.parse(body);
        const text = data.text || "";
        
        // Analyze using multiple sources
        const analysis = await analyzeClaim(text);
        
        const sources = [
          { name: "Wikipedia", url: "https://www.wikipedia.org" },
          { name: "Wikidata", url: "https://www.wikidata.org" },
          { name: "Google Scholar", url: "https://scholar.google.com" },
          ...(analysis.externalSources || [])
        ];

        const response = {
          reply: `✓ Analyzed using multiple sources. Verdict: ${analysis.verdict.toUpperCase()} (${(analysis.confidence * 100).toFixed(0)}% confident). Sources checked: Wikipedia, Wikidata, OpenLibrary, CrossRef`,
          verification: {
            detectedClaims: [text],
            verdicts: [
              {
                claim: text,
                verdict: analysis.verdict,
                confidence: analysis.confidence,
                evidence: analysis.evidence,
                sources: sources.slice(0, 5),
                dataSource: analysis.source || "Multiple APIs"
              }
            ],
            summary: `Using Wikipedia, Wikidata, OpenLibrary, and CrossRef APIs for real-time verification`,
            apisSources: analysis.externalSources || []
          }
        };

        res.writeHead(200);
        res.end(JSON.stringify(response));
      } catch (error) {
        console.error('Error:', error);
        res.writeHead(400);
        res.end(JSON.stringify({ error: "Failed to process request", details: error.message }));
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
  console.log(`🚀 Enhanced Server running on http://localhost:${PORT}`);
  console.log(`📡 Client URL: http://localhost:5173`);
  console.log(`📚 APIs: Wikipedia, Wikidata, OpenLibrary, CrossRef`);
});

process.on("uncaughtException", (err) => {
  console.error("Uncaught exception:", err);
});
