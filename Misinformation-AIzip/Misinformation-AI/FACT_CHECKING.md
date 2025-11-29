# Fact-Checking Capabilities

## Overview

The Misinformation AI Assistant now includes a comprehensive fact-checking system that verifies claims against a built-in database of verified facts, misinformation patterns, and authoritative sources.

## How It Works

### 1. **Claim Detection**
The system analyzes input text to identify claims using advanced pattern matching:
- Vaccine-related statements
- Health and medical claims
- Scientific controversies (5G, climate change, flat earth)
- Election integrity claims
- Conspiracy theories
- General misinformation red flags

### 2. **Fact Database**
The application includes a curated database of fact-checks covering 15+ common misinformation topics:
- **Vaccines** (safety, effectiveness)
- **Masks** (CO2 concerns)
- **5G** (health risks)
- **Climate Change**
- **Flat Earth**
- **Moon Landing**
- **COVID-19 Treatments** (Ivermectin, Hydroxychloroquine)
- **Autism & Vaccines**
- **Chemtrails**
- **Water Fluoridation**
- **Election Fraud**
- **Virus Origins**
- And more...

### 3. **Multi-Factor Verification**
Each claim is scored using:

#### Red Flags 🚩
- "Nobody wants you to know..."
- "100% effective"
- "Proven to cure"
- "Government is hiding..."
- "Suppressed by mainstream media"
- "Big Pharma is hiding..."
- Conspiracy language

#### Green Flags ✅
- "According to CDC/WHO/FDA"
- "Peer-reviewed study"
- "Published research"
- "Clinical trial"
- "Official statement"
- Citations of authorities

#### Confidence Scoring
Results include confidence levels (0-100%) based on:
- Pattern matching against misinformation signatures
- Match with fact-checked claims in database
- Quality and number of supporting sources
- Consistency with scientific consensus

### 4. **Verdict Types**

| Verdict | Meaning | Example |
|---------|---------|---------|
| ✅ TRUE | Verified claim, supported by evidence | "Vaccines reduce disease risk by 85-95%" |
| ⚠️ FALSE | Debunked misinformation | "Masks cause CO2 poisoning" |
| 🔀 MIXED | Partially true or conflicting evidence | "Natural immunity is protective" |
| ❓ UNVERIFIED | Insufficient evidence to determine | New, niche, or developing claims |

### 5. **Evidence & Sources**
Each verdict includes:
- **Evidence**: Specific facts and research supporting the verdict
- **Sources**: Authoritative sources (CDC, WHO, NIH, peer-reviewed journals, universities)
- **Citations**: Links to verify information independently

## Supported Topics

### Health & Vaccines
- Vaccine safety and effectiveness
- Vaccine ingredients and ingredients safety
- Post-vaccination adverse events
- Vaccines and autism (debunked)
- COVID-19 vaccines specifically

### Disease & Treatments
- COVID-19 treatments (Ivermectin, Hydroxychloroquine)
- Mask effectiveness and CO2 concerns
- Virus origins and transmission
- Treatment recommendations
- Prevention methods

### Science & Technology
- 5G and health risks
- Climate change causes
- Flat Earth theories
- Moon landing denial
- Chemtrails

### Environment
- Water fluoridation
- Pesticides and food
- Renewable energy claims

### Society & Politics
- Election fraud claims
- Government conspiracy
- Censorship allegations

## Example Interactions

### Example 1: Mask CO2 Claim
```
User: "Wearing a mask can cause CO2 poisoning"

Response:
✓ Analyzed 1 claim(s).
⚠️ 1 likely FALSE.

Verdict: FALSE
Confidence: 95%

Evidence:
→ CDC: Masks do not cause CO2 poisoning. Oxygen levels in blood remain normal with mask use.
→ Study in PLOS Medicine (2020): No significant CO2 accumulation from mask wearing.
→ NIOSH testing shows masks are designed to allow air exchange while filtering particles.

Sources: CDC.gov | PLOS Medicine | NIOSH | Mayo Clinic
```

### Example 2: Vaccine Effectiveness
```
User: "Are vaccines effective against disease?"

Response:
✓ Analyzed 1 claim(s).
✅ 1 likely TRUE.

Verdict: TRUE
Confidence: 93%

Evidence:
→ CDC data shows vaccines reduce disease risk by 85-95% depending on vaccine type.
→ Peer-reviewed studies in The Lancet, JAMA, Nature Medicine confirm vaccine efficacy.
→ Countries with high vaccination rates show 50-90% reduction in target diseases.

Sources: CDC.gov | The Lancet | JAMA | Nature Medicine
```

### Example 3: Mixed Evidence
```
User: "Does natural immunity provide protection?"

Response:
✓ Analyzed 1 claim(s).
🔀 1 MIXED.

Verdict: MIXED
Confidence: 70%

Evidence:
→ Natural immunity from infection can provide protection, but is unpredictable.
→ Vaccination provides more consistent and safer immunity without disease risk.
→ CDC: Combination of vaccination + prior infection offers strongest protection.

Sources: CDC.gov | NIH.gov | Nature Immunology
```

## Adding New Fact-Checks

To add new fact-checked claims to the database, edit `server/src/utils/factCheckDB.ts`:

```typescript
export const FACT_CHECK_DB: Record<...> = {
  your_topic: {
    keywords: [/pattern1/i, /pattern2/i],
    verdict: "true" | "false" | "mixed",
    confidence: 0.85,  // 0.0 to 1.0
    evidence: [
      "First piece of evidence...",
      "Second piece of evidence...",
    ],
    sources: ["Source1.org", "Source2.org"],
  },
  // ... more entries
};
```

## Future Enhancements

### Phase 2: Real-Time Web Search
- Bing Search API integration
- Google Custom Search integration
- Real-time news monitoring
- Social media trend detection

### Phase 3: Advanced AI Models
- Transformer-based claim classification
- Automated evidence retrieval
- Multi-language support
- Claim normalization and deduplication

### Phase 4: Fact-Check APIs
- Google Fact Check API integration
- Snopes API integration
- PolitiFact API integration
- ClaimBuster integration

### Phase 5: Community Features
- User voting on verdict accuracy
- Community fact-check contributions
- Debunking article submissions
- Misinformation report collection

## API Configuration

The system is designed to support multiple API integrations:

### Bing Search API (Future)
```bash
BING_SEARCH_API_KEY=your_key_here
```

### Google Fact Check API (Future)
```bash
GOOGLE_FACT_CHECK_API_KEY=your_key_here
```

### Other APIs (Future)
```bash
SNOPES_API_KEY=your_key_here
POLITIFACT_API_KEY=your_key_here
```

## Accuracy & Limitations

### What The System Does Well ✅
- Identifies known misinformation patterns
- Catches conspiracy language
- Matches against verified fact-check database
- Provides evidence with citations
- Flags red flags and green flags in language

### Current Limitations ⚠️
- Limited to pre-loaded fact-check database
- Cannot access real-time internet search (Phase 2)
- Cannot verify completely new or highly specific claims
- Depends on keyword matching accuracy
- Regional/cultural variations not fully covered

### Recommendations 📋
- Always use human judgment for critical decisions
- Cross-reference with official sources
- Contact authorities for health/safety concerns
- Fact-checkers work best as assistants, not replacements
- During crises, verify with official emergency services

## Ethical Considerations

This tool is designed with responsible AI principles:
- **Transparency**: Shows evidence and sources
- **Accountability**: Tracks confidence levels
- **Fairness**: Uses established scientific consensus
- **Safety**: Recommends expert consultation for critical claims
- **Privacy**: Runs locally, no data collection
- **Bias Mitigation**: Database reviewed for neutrality

## Support

For issues or to suggest fact-checks to add:
1. Test the claim in the application
2. Report results with evidence
3. Submit via GitHub issues or support email

---

**Last Updated**: November 2025  
**Database Entries**: 15+ major topics with 50+ specific fact-checks
