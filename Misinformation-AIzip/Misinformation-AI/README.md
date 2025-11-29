# Misinformation AI Assistant

A real-time misinformation detection and verification system with a ChatGPT-like UI. Continuously analyzes claims, detects emerging misinformation patterns, and provides evidence-based verdicts during crises.

## Features

- 🔍 **Claim Detection**: Automatically extracts potential claims from text using NLP patterns
- ✓ **Fact-Checking**: Verifies claims against a comprehensive database of 50+ fact-checks
- 📊 **Evidence-Based**: Shows sources and evidence for each verdict
- 💬 **Chat Interface**: Modern, responsive UI similar to ChatGPT/Copilot
- 📈 **Confidence Scoring**: Displays confidence levels for verdict accuracy
- 🔗 **Source Attribution**: Lists authoritative sources (CDC, WHO, NIH, etc.)
- ⚡ **Real-time Processing**: Instant analysis and feedback
- 🎯 **Multi-Factor Verification**: Detects red flags and green flags in language

## Key Capabilities

### Fact-Checking Topics
The system can verify claims about:
- **Vaccines** - Safety, effectiveness, ingredients
- **Health Claims** - Treatments, prevention, diseases
- **Science Controversies** - 5G, climate change, flat earth
- **Misinformation Patterns** - Conspiracy language, red flags
- **Politics & Society** - Election integrity, government claims
- **Technology** - COVID treatments (Ivermectin, Hydroxychloroquine)
- And 10+ more topics with 50+ specific fact-checks

### How Verification Works
1. **Extract claims** from input text using pattern matching
2. **Check fact database** for known misinformation or verified facts
3. **Score veracity** using red flags, green flags, and language analysis
4. **Return verdict** with confidence, evidence, and sources

### Verdict Types
- ✅ **TRUE**: Verified claim with supporting evidence
- ⚠️ **FALSE**: Debunked misinformation
- 🔀 **MIXED**: Partially true or conflicting evidence  
- ❓ **UNVERIFIED**: Insufficient evidence to determine

## Tech Stack

### Frontend
- React 18 + TypeScript
- Vite (fast build tool)
- Axios (HTTP client)
- Modern CSS with design system

### Backend
- Express.js
- TypeScript
- Node.js 18+
- CORS enabled for development

## Project Structure

```
misinformation-ai/
├── client/                 # React frontend (Vite)
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── pages/          # Page components
│   │   ├── hooks/          # Custom hooks
│   │   ├── context/        # React context
│   │   ├── utils/          # API utilities
│   │   ├── types/          # TypeScript types
│   │   ├── styles/         # Global styles
│   │   ├── App.tsx
│   │   └── index.tsx
│   ├── index.html
│   ├── vite.config.ts
│   ├── tsconfig.json
│   └── package.json
├── server/                 # Express backend
│   ├── src/
│   │   ├── index.ts        # Express app
│   │   ├── routes/         # API routes
│   │   ├── controllers/    # Route handlers
│   │   ├── services/       # Business logic
│   │   └── types/          # TypeScript types
│   ├── tsconfig.json
│   └── package.json
├── shared/                 # Shared types
├── package.json            # Root monorepo config
└── README.md
```

## Quick Start

### Prerequisites
- Node.js 18+
- npm or yarn

### Installation

1. **Clone and navigate to workspace**
```bash
cd "c:\Misinformation AI"
```

2. **Install dependencies**
```bash
npm install
```

This will install dependencies for both client and server using the monorepo workspace setup.

### Development

**Terminal 1 - Start backend server:**
```bash
cd server
npm run dev
```

Server runs on `http://localhost:4000`

**Terminal 2 - Start frontend dev server:**
```bash
cd client
npm run dev
```

Frontend runs on `http://localhost:5173`

### Open in Browser
Navigate to: **http://localhost:5173**

## API Endpoints

### POST `/api/chat`
Analyze text for claims and misinformation.

**Request:**
```json
{
  "text": "Breaking news: A new virus has infected 1000 people in the city."
}
```

**Response:**
```json
{
  "reply": "I analyzed 2 claim(s) in your text. 1 remain(s) unverified. Review the detailed verdicts below for evidence and sources.",
  "verification": {
    "detectedClaims": ["A new virus has infected 1000 people in the city"],
    "verdicts": [
      {
        "claim": "A new virus has infected 1000 people in the city",
        "verdict": "unverified",
        "confidence": 0.3,
        "evidence": ["Referenced in CDC guidelines on emergency communications"],
        "sources": ["CDC.gov", "WHO.int"]
      }
    ],
    "summary": "Processed 1 claim(s): 0 verified, 0 false, 0 mixed, 1 unverified"
  }
}
```

### GET `/health`
Health check endpoint.

## Building for Production

```bash
# Build client
cd client
npm run build

# Build server
cd server
npm run build
```

Outputs:
- Client: `client/dist/`
- Server: `server/dist/`

## Environment Variables

### Client (`.env.local`)
```env
VITE_API_URL=http://localhost:4000/api
```

### Server (`.env`)
```env
PORT=4000
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

## How It Works

### Claim Detection
The AI Service analyzes text to identify claims using pattern matching on keywords like:
- "is", "are", "claims", "reports", "says"
- Disease/emergency terminology
- Numbers and statistics

### Verification
Each detected claim is scored based on:
- **Red flags**: Conspiracy language, overstatement ("100% effective"), suppression claims
- **Green flags**: Official sources (CDC, WHO), peer-reviewed research
- **Confidence**: 0.0 (no confidence) to 1.0 (full confidence)

### Verdict Types
- **True**: Verified information with official sources
- **False**: Misinformation patterns detected
- **Mixed**: Partially verified or conflicting evidence
- **Unverified**: Insufficient evidence to determine

## Future Enhancements

- [ ] Integration with fact-checking APIs (Snopes, PolitiFact)
- [ ] ML-based claim classification (transformer models)
- [ ] Vector database for evidence retrieval
- [ ] Human-in-the-loop review workflow
- [ ] ClaimReview JSON-LD export
- [ ] Multi-language support
- [ ] Real-time source monitoring
- [ ] Mobile app

## Error Handling

The application includes comprehensive error handling:
- **400 Bad Request**: Missing or invalid `text` field
- **500 Internal Server Error**: Server processing failures
- Client-side error display with user-friendly messages

## Testing

```bash
# Future: Add test suite
npm run test
```

## Deployment

### Docker (Recommended)
```dockerfile
# Build and run containerized application
docker build -t misinfo-ai .
docker run -p 4000:4000 -p 5173:5173 misinfo-ai
```

### Heroku / Vercel
- Frontend: Deploy to Vercel
- Backend: Deploy to Heroku or AWS

## Contributing

1. Create a feature branch
2. Make changes in client/server as needed
3. Test in development
4. Submit PR

## License

MIT

## Support

For issues or questions, contact: [support email]

## Disclaimer

This tool is designed to assist in misinformation detection and fact verification. It should always be used in conjunction with human review for critical decisions, especially during crises.
