# Quick Start Guide

## 🚀 Get Started in 2 Minutes

### Prerequisites
- Node.js 18+ installed
- npm installed
- Port 4000 and 5173 available

### Step 1: Install Dependencies

```powershell
cd "c:\Misinformation AI\server"
npm install

cd "c:\Misinformation AI\client"
npm install
```

### Step 2: Build & Start Backend

```powershell
cd "c:\Misinformation AI\server"
npm run build
npm start
```

You should see:
```
🚀 Server running on http://localhost:4000
📡 Client URL: http://localhost:5173
```

### Step 3: Start Frontend (New Terminal)

```powershell
cd "c:\Misinformation AI\client"
npm run dev
```

You should see:
```
VITE v5.4.21  ready in XXX ms
➜  Local:   http://localhost:5173/
```

### Step 4: Open Browser

Navigate to **http://localhost:5173**

### Step 5: Test with Claims

Try any of these:
- "Vaccines cause autism according to research"
- "All computers crash at extreme temperatures"
- "The Civil War was caused by Northern governments"
- "Coffee causes cancer"
- "Vitamin C prevents all diseases"

## 📊 What You'll See

For each claim, the system shows:
- **Verdict**: FALSE ⚠️ | TRUE ✅ | MIXED 🔀 | UNVERIFIED ❓
- **Confidence**: 0-100% scale
- **Evidence**: Supporting information
- **Sources**: Hyperlinked to official sites

## 🧪 Quick API Test

```powershell
$body = '{"text":"Vaccines contain mercury that causes autism."}'

Invoke-WebRequest `
  -Uri "http://localhost:4000/api/chat" `
  -Method POST `
  -ContentType "application/json" `
  -Body $body | Select-Object -ExpandProperty Content
```

Expected response:
```json
{
  "reply": "✓ Analyzed 1 claim(s). ⚠️ 1 likely FALSE. See details below with sources.",
  "verification": {
    "detectedClaims": ["Vaccines contain mercury that causes autism"],
    "verdicts": [{
      "claim": "Vaccines contain mercury that causes autism",
      "verdict": "false",
      "confidence": 0.88,
      "sources": [{"name": "CDC.gov", "url": "https://www.cdc.gov"}, ...]
    }]
  }
}
```

## 🔧 Troubleshooting

### Port 4000 Already in Use
```powershell
# Find and kill the process
Get-Process node | Stop-Process -Force
```

### Dependencies Not Installed
```powershell
# Clear and reinstall
rm node_modules package-lock.json
npm install
```

### TypeScript Errors
```powershell
# Rebuild
npm run build
```

### Frontend Not Loading
```powershell
# Clear browser cache or use incognito mode
# Hard refresh: Ctrl+Shift+R
```

## 📚 Learn More

- **How It Works**: See `UNIVERSAL_CLAIMS_GUIDE.md`
- **Database Details**: See `FACT_CHECKING.md`
- **Testing**: See `TESTING_GUIDE.md`
- **Full Summary**: See `PROJECT_SUMMARY.md`

## ✨ System Features

✅ **Universal Claim Detection**  
Works for health, tech, history, and any other domain

✅ **Pattern-Based Analysis**  
12 red flags, 7 green flags, 5 logical fallacies

✅ **Hyperlinked Sources**  
40+ authoritative sources

✅ **Confidence Scoring**  
Evidence-based confidence 0-100%

✅ **Fast Processing**  
10-30ms per request

✅ **Professional UI**  
ChatGPT-inspired dark theme

## 🎯 Common Tasks

### Check if Server is Running
```powershell
Invoke-WebRequest http://localhost:4000/health
```

### View Server Logs
Check terminal where server is running

### Reset Everything
```powershell
Get-Process node | Stop-Process -Force
cd "c:\Misinformation AI\server"
npm run build
npm start
```

### Test Multiple Claims
```powershell
@(
  '{"text":"Vaccines cause autism"}',
  '{"text":"5G spreads COVID"}',
  '{"text":"Masks cause brain damage"}'
) | ForEach-Object {
  Invoke-WebRequest -Uri "http://localhost:4000/api/chat" `
    -Method POST -ContentType "application/json" -Body $_
}
```

---

**Ready to detect misinformation? Start the servers and open http://localhost:5173** 🚀
