# Misinformation AI Detection System - Deployment Instructions

## Quick Start

### Prerequisites
- Node.js 18+ (v25.1.0 tested)
- npm 9+

### Installation & Running

1. **Install dependencies for both client and server:**
```bash
cd server
npm install
npm run build

cd ../client
npm install
```

2. **Start the backend server:**
```bash
cd server
npm start
# Server runs on http://localhost:4000
```

3. **Start the frontend (in another terminal):**
```bash
cd client
npm run dev
# Client runs on http://localhost:5173
```

4. **Access the application:**
Open browser to `http://localhost:5173`

## Project Structure

```
├── server/                    # Express.js backend
│   ├── src/
│   │   ├── index.ts          # Express server setup
│   │   ├── controllers/
│   │   │   └── chatController.ts
│   │   ├── routes/
│   │   │   └── chat.ts
│   │   ├── services/
│   │   │   └── aiService.ts  # Core AI logic (24 patterns)
│   │   ├── utils/
│   │   │   ├── factCheckDB.ts # 50+ fact-checks
│   │   │   └── sourceUrls.ts  # Source mappings
│   │   └── types/
│   │       └── index.ts
│   ├── dist/                 # Compiled JavaScript
│   ├── package.json
│   └── tsconfig.json
│
├── client/                    # React Vite frontend
│   ├── src/
│   │   ├── App.tsx           # Main app component
│   │   ├── components/
│   │   │   ├── ChatWindow.tsx
│   │   │   ├── Composer.tsx
│   │   │   └── MessageItem.tsx
│   │   ├── context/
│   │   │   └── ChatContext.tsx
│   │   ├── hooks/
│   │   │   └── useChat.ts
│   │   ├── pages/
│   │   │   └── Home.tsx
│   │   ├── utils/
│   │   │   └── api.ts
│   │   └── styles/
│   │       └── globals.css
│   ├── package.json
│   └── vite.config.ts
│
└── shared/                   # Shared types
    └── types/
        └── index.ts
```

## Features

### Core Capabilities
- **Universal Claim Detection**: Works across health, technology, history, and general topics
- **24 Misinformation Patterns**: Red flags, green flags, and logical fallacies detection
- **50+ Fact-Check Database**: Verified claims with verdicts and evidence
- **Pattern Analysis**: Scores claims based on language patterns and structure
- **Hyperlinked Sources**: Direct links to verification sources

### Claim Analysis Includes
- Verdict: TRUE, FALSE, MIXED, or UNVERIFIED
- Confidence Score: 0-100%
- Detected Patterns: Red flags and logical fallacies found
- Evidence: Supporting or contradicting information
- Sources: Links to authoritative sources for verification

## Technology Stack

### Backend
- **Node.js** with TypeScript
- **Express.js** for REST API
- **Axios** for HTTP requests
- **Natural** NLP library
- **Cheerio** for HTML parsing

### Frontend
- **React 18** with TypeScript
- **Vite** build tool
- **Axios** for API calls
- **Dark Theme UI** inspired by ChatGPT

## API Endpoints

### POST /api/chat
Analyze a claim for misinformation

**Request:**
```json
{
  "text": "Your claim or statement here"
}
```

**Response:**
```json
{
  "reply": "Analysis summary",
  "verification": {
    "detectedClaims": ["claim1", "claim2"],
    "verdicts": [
      {
        "claim": "claim text",
        "verdict": "true|false|mixed|unverified",
        "confidence": 0.85,
        "evidence": ["supporting facts"],
        "sources": [
          {
            "name": "Wikipedia",
            "url": "https://..."
          }
        ]
      }
    ],
    "summary": "Overall assessment"
  }
}
```

## Pushing to GitHub

Since the code is already tracked in git, to push to your new repository:

1. **Create a new empty repository on GitHub** (do not initialize with README)

2. **Set the new remote URL:**
```bash
cd "c:\Misinformation AI"
git remote set-url origin https://github.com/YourUsername/YourNewRepo.git
```

3. **Push all commits:**
```bash
git push -u origin main
```

You may be prompted for authentication. Use:
- GitHub username and personal access token (not password)
- Or configure SSH keys for passwordless authentication

## Environment Variables

Create a `.env` file in the server directory if you want to customize:

```env
PORT=4000
CLIENT_URL=http://localhost:5173
GEMINI_API_KEY=your_gemini_api_key_here  # Optional for advanced features
```

## Development

### Build TypeScript (server)
```bash
cd server
npm run build
```

### Run in development mode with hot reload
```bash
cd server
npm run dev  # Uses ts-node-dev
```

## Troubleshooting

**Server won't start:**
- Check if port 4000 is already in use
- Ensure all npm dependencies are installed: `npm install`
- Rebuild: `npm run build`

**Frontend can't connect to backend:**
- Verify backend is running on http://localhost:4000
- Check CORS settings in server/src/index.ts
- Ensure CLIENT_URL matches frontend URL

**Claims not being detected:**
- Verify the text contains keywords from domain (health, tech, history, etc.)
- Add more patterns to detectMisinformationPatterns() in aiService.ts

## Future Enhancements

- [ ] Gemini API integration for web search
- [ ] Real-time fact-checking from any website
- [ ] Machine learning model training
- [ ] Database persistence (MongoDB/PostgreSQL)
- [ ] User authentication
- [ ] API key management
- [ ] Advanced analytics dashboard
- [ ] Multi-language support

## License

This project is open source and available under the MIT License.

## Support

For issues or questions, please check the GitHub repository issues section.
