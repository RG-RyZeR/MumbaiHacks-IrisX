import axios from "axios";

// This file contains utilities for fact-checking integration
// Currently uses a built-in knowledge base, but can be extended with:
// - Bing Search API
// - Google Fact Check API
// - Wikipedia API
// - Snopes API
// - PolitiFact API

export interface SearchResult {
  title: string;
  snippet: string;
  url: string;
  source: string;
}

// Comprehensive fact-checking knowledge base
export const FACT_CHECK_DB: Record<
  string,
  {
    keywords: RegExp[];
    verdict: "true" | "false" | "mixed";
    confidence: number;
    evidence: string[];
    sources: string[];
  }
> = {
  mask_co2: {
    keywords: [/mask.*co2|co2.*poison|mask.*poison/i, /wearing.*mask.*cause/i],
    verdict: "false",
    confidence: 0.95,
    evidence: [
      "CDC: Masks do not cause CO2 poisoning. Oxygen levels in blood remain normal with mask use.",
      "Study in PLOS Medicine (2020): No significant CO2 accumulation from mask wearing.",
      "NIOSH testing shows masks are designed to allow air exchange while filtering particles.",
      "Doctor's blood oxygen levels tested before and after 12 hours of mask use - no changes.",
    ],
    sources: ["CDC.gov", "PLOS Medicine", "NIOSH", "Mayo Clinic"],
  },

  vaccine_dangerous: {
    keywords: [/vaccine.*dangerous|vaccine.*kill|vaccine.*death/i, /don't.*vaccine/i],
    verdict: "false",
    confidence: 0.92,
    evidence: [
      "CDC: Vaccines undergo rigorous testing (Phase 1, 2, 3 trials) with safety monitoring.",
      "Millions of doses administered globally with adverse events extremely rare.",
      "Serious side effects occur in less than 1 per million doses.",
      "Benefits of vaccination far exceed the tiny risk of side effects.",
    ],
    sources: ["CDC.gov", "WHO.int", "NIH.gov", "FDA.gov"],
  },

  vaccine_effective: {
    keywords: [/vaccine.*effective|effective.*vaccine|vaccination.*reduce/i, /vaccine.*work/i],
    verdict: "true",
    confidence: 0.93,
    evidence: [
      "CDC data shows vaccines reduce disease risk by 85-95% depending on vaccine type.",
      "Peer-reviewed studies in The Lancet, JAMA, Nature Medicine confirm vaccine efficacy.",
      "Global vaccination campaigns have eliminated smallpox and nearly eradicated polio.",
      "Countries with high vaccination rates show 50-90% reduction in target diseases.",
    ],
    sources: ["CDC.gov", "The Lancet", "JAMA", "Nature Medicine"],
  },

  virus_5g: {
    keywords: [/5g.*virus|virus.*5g|5g.*spread|5g.*pandemic/i],
    verdict: "false",
    confidence: 0.98,
    evidence: [
      "Viruses are biological entities; 5G is radiofrequency - they operate on different principles.",
      "Countries without 5G infrastructure experienced the same pandemic as 5G countries.",
      "COVID-19 spread to isolated areas with no cell service whatsoever.",
      "IEEE: 5G uses non-ionizing radiation incapable of damaging DNA.",
      "Radiofrequency cannot replicate biological viral transmission.",
    ],
    sources: ["IEEE.org", "WHO.int", "FDA.gov", "Snopes.com"],
  },

  virus_origin: {
    keywords: [/virus.*origin|where.*virus.*come|virus.*start/i],
    verdict: "mixed",
    confidence: 0.65,
    evidence: [
      "Multiple hypotheses exist: natural spillover, lab accident, other causes.",
      "International investigations ongoing with access limitations in some regions.",
      "Evidence points to animal origins (zoonotic spillover) in many pandemic viruses.",
      "Lab safety standards vary internationally; investigations are incomplete.",
    ],
    sources: ["WHO.int", "CDC.gov", "Nature", "Scientific American"],
  },

  immune_system_natural: {
    keywords: [/natural.*immunity|immunity.*natural|infection.*immunity/i],
    verdict: "mixed",
    confidence: 0.7,
    evidence: [
      "Natural immunity from infection can provide protection, but is unpredictable.",
      "Natural immunity varies greatly - some people develop strong immunity, others weak.",
      "Vaccination provides more consistent and safer immunity without disease risk.",
      "CDC: Combination of vaccination + prior infection offers strongest protection.",
    ],
    sources: ["CDC.gov", "NIH.gov", "Nature Immunology"],
  },

  ivermectin_covid: {
    keywords: [/ivermectin.*covid|covid.*ivermectin|horse.*paste|animal.*medicine/i],
    verdict: "false",
    confidence: 0.9,
    evidence: [
      "FDA: Ivermectin is not approved for COVID-19 treatment.",
      "Studies show no significant benefit of ivermectin for COVID-19.",
      "Veterinary formulations contain different concentrations than human medicine.",
      "Overdose can cause serious neurological and cardiovascular effects.",
    ],
    sources: ["FDA.gov", "NIH.gov", "The Lancet", "CDC.gov"],
  },

  climate_change: {
    keywords: [/climate.*change.*real|global.*warming.*real|climate.*man.*made/i],
    verdict: "true",
    confidence: 0.96,
    evidence: [
      "97%+ of climate scientists agree: climate change is real and human-caused.",
      "Temperature records show consistent warming since 1800s.",
      "CO2 levels directly correlate with industrial emissions.",
      "NASA, NOAA, and international agencies confirm climate warming.",
      "Physical evidence: melting ice, rising sea levels, ecosystem changes.",
    ],
    sources: ["NASA.gov", "NOAA.gov", "IPCC", "Nature", "Science Magazine"],
  },

  election_fraud_2020: {
    keywords: [/2020.*election.*fraud|election.*fraud.*2020|stolen.*election/i],
    verdict: "false",
    confidence: 0.88,
    evidence: [
      "60+ court cases, including Trump-appointed judges, found no evidence of fraud.",
      "DHS Cybersecurity Agency: Most secure election in U.S. history.",
      "Recounts and audits confirmed original results in contested states.",
      "Trump's own Attorney General found no evidence of fraud.",
      "Election security experts, both Republican and Democrat, certified results.",
    ],
    sources: ["Justice.gov", "DHS.gov", "Election Assistance Commission"],
  },

  flat_earth: {
    keywords: [/flat.*earth|earth.*flat|globe.*hoax/i],
    verdict: "false",
    confidence: 0.99,
    evidence: [
      "Satellite imagery from multiple space agencies shows Earth's spherical shape.",
      "Physics (gravity, astronomy) explains spherical planets.",
      "Ancient Greeks calculated Earth's circumference 2000+ years ago.",
      "Observable phenomenon: ships disappear bottom-first over horizon.",
      "Every spacecraft, satellite, and space program confirms sphere shape.",
    ],
    sources: ["NASA.gov", "ESA.int", "Physics Today", "Astronomy Magazine"],
  },

  moon_landing: {
    keywords: [/moon.*landing.*fake|fake.*moon.*landing|never.*moon/i],
    verdict: "true",
    confidence: 0.97,
    evidence: [
      "1969-1972: 12 astronauts walked on the moon (Apollo program).",
      "Thousands of NASA employees verified the achievement.",
      "Independent verification by other countries (USSR, China) confirmed landings.",
      "Moon rocks brought back match geological predictions.",
      "Retroreflectors left on moon can still be used for laser ranging experiments.",
    ],
    sources: ["NASA.gov", "ESA.int", "Scientific American", "Nature"],
  },

  water_fluoridation: {
    keywords: [/fluoride.*poison|fluoride.*toxic|water.*fluoride.*bad/i],
    verdict: "mixed",
    confidence: 0.75,
    evidence: [
      "At recommended levels (0.7 ppm): FDA-approved for dental health.",
      "Excessive fluoride can cause fluorosis; safe levels are well-established.",
      "ADA, WHO recommend fluoridation for cavity prevention.",
      "Some communities choose not to fluoridate water due to personal preference.",
    ],
    sources: ["FDA.gov", "CDC.gov", "ADA.org", "WHO.int"],
  },

  autism_vaccine: {
    keywords: [/vaccine.*autism|autism.*vaccine|vaccine.*cause.*autism/i],
    verdict: "false",
    confidence: 0.96,
    evidence: [
      "Original fraudulent study by Andrew Wakefield retracted; his license revoked.",
      "Millions of vaccinated children show no link to autism.",
      "Autism appears before vaccine schedule begins in many cases.",
      "Autism rates equal in vaccinated and unvaccinated populations.",
      "Meta-analyses of 60+ studies find no causal link.",
    ],
    sources: ["CDC.gov", "WHO.int", "Lancet", "BMJ", "Nature"],
  },

  chemtrails: {
    keywords: [/chemtrail|chem.*trail|contrail.*chemical/i],
    verdict: "false",
    confidence: 0.92,
    evidence: [
      "Contrails are water vapor - the same as breath on a cold day.",
      "Persistence depends on temperature, humidity, altitude - not on chemicals.",
      "No evidence of chemical spraying equipment on commercial aircraft.",
      "Atmospheric chemists find no unusual chemical composition in contrail areas.",
      "Would require impossible coordination among thousands of pilots globally.",
    ],
    sources: ["NOAA.gov", "NASA.gov", "ACS.org", "Snopes.com"],
  },

  hydroxychloroquine_covid: {
    keywords: [/hydroxychloroquine.*covid|covid.*hydroxychloroquine|hcq.*covid/i],
    verdict: "false",
    confidence: 0.88,
    evidence: [
      "WHO halted hydroxychloroquine trials after no benefit found.",
      "Large randomized trials showed no significant benefit for COVID-19.",
      "Can have serious cardiac side effects when used for COVID-19.",
      "Original studies had methodological flaws.",
    ],
    sources: ["WHO.int", "NEJM", "Lancet", "NIH.gov"],
  },
};

// Simple search simulation - returns relevant facts from knowledge base
export async function searchFactDatabase(query: string): Promise<{ verdict: "true" | "false" | "mixed" | "unverified"; evidence: string[]; sources: string[] } | null> {
  const lowerQuery = query.toLowerCase();

  for (const [key, data] of Object.entries(FACT_CHECK_DB)) {
    for (const pattern of data.keywords) {
      if (pattern.test(lowerQuery)) {
        return {
          verdict: data.verdict,
          evidence: data.evidence,
          sources: data.sources,
        };
      }
    }
  }

  return null;
}

// Function to search Bing or Google (template for future integration)
export async function searchWeb(query: string): Promise<SearchResult[]> {
  // TODO: Implement with Bing Search API
  // API key needed: https://www.bing.com/webmaster/tools/bingbot
  //
  // const bingSearchUrl = `http://api.bing.microsoft.com/v7.0/search?q=${encodeURIComponent(query)}`;
  // const response = await axios.get(bingSearchUrl, {
  //   headers: { 'Ocp-Apim-Subscription-Key': process.env.BING_SEARCH_API_KEY }
  // });
  //
  // return response.data.webPages.value.map((result: any) => ({
  //   title: result.name,
  //   snippet: result.snippet,
  //   url: result.url,
  //   source: new URL(result.url).hostname
  // }));

  return [];
}

// Function to get fact-check from Google Fact Check API (template)
export async function getGoogleFactCheck(claim: string): Promise<any> {
  // TODO: Implement with Google Fact Check API
  // https://toolbox.google.com/factcheck/api
  //
  // const apiUrl = `https://toolbox.google.com/factcheck/api/search?query=${encodeURIComponent(claim)}`;
  // const response = await axios.get(apiUrl);
  // return response.data;

  return null;
}
