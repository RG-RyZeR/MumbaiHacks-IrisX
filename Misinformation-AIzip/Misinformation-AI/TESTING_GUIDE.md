# Testing Guide: Misinformation AI Assistant

## Quick Test Claims

Here are claims you can test to see the fact-checking in action:

### Test 1: False Claim - Mask CO2 Poisoning
```
Claim: "Wearing a mask can cause CO2 poisoning"
Expected Result: ⚠️ FALSE (95% confidence)
Evidence: CDC guidelines on mask safety
```

### Test 2: True Claim - Vaccine Effectiveness  
```
Claim: "Vaccines reduce disease risk by 85-95%"
Expected Result: ✅ TRUE (93% confidence)
Evidence: CDC data and peer-reviewed studies
```

### Test 3: False Claim - 5G and Virus Spread
```
Claim: "5G spreads viruses"
Expected Result: ⚠️ FALSE (98% confidence)
Evidence: Physics shows 5G cannot transmit biological viruses
```

### Test 4: False Claim - Autism and Vaccines
```
Claim: "Vaccines cause autism"
Expected Result: ⚠️ FALSE (96% confidence)
Evidence: Retracted fraudulent study; millions of studies show no link
```

### Test 5: Mixed Claim - Natural Immunity
```
Claim: "Natural immunity is better than vaccination"
Expected Result: 🔀 MIXED (70% confidence)
Evidence: Natural immunity unpredictable; vaccination safer
```

### Test 6: False Claim - Moon Landing
```
Claim: "The moon landing was faked"
Expected Result: ⚠️ FALSE (97% confidence)
Evidence: Satellite imagery, moon rocks, laser ranging
```

### Test 7: True Claim - Climate Change
```
Claim: "Climate change is caused by human activity"
Expected Result: ✅ TRUE (96% confidence)
Evidence: 97% scientific consensus, CO2 correlates with emissions
```

### Test 8: False Claim - Flat Earth
```
Claim: "The Earth is flat"
Expected Result: ⚠️ FALSE (99% confidence)
Evidence: Physics, astronomy, satellite imagery
```

### Test 9: False Claim - Chemtrails
```
Claim: "Planes are spraying chemicals called chemtrails"
Expected Result: ⚠️ FALSE (92% confidence)
Evidence: Contrails are water vapor, coordinated global conspiracy impossible
```

### Test 10: False Claim - Ivermectin for COVID
```
Claim: "Ivermectin cures COVID-19"
Expected Result: ⚠️ FALSE (88% confidence)
Evidence: FDA not approved; clinical trials show no benefit
```

## How to Test

1. **Open the Application**
   - Navigate to http://localhost:5173 in your browser
   
2. **Paste a Test Claim**
   - Copy one of the test claims above
   - Paste into the text input box

3. **Click Send**
   - Press Enter or click the "Send" button
   - Wait for analysis (usually < 2 seconds)

4. **Review Results**
   - Check the verdict (✅ TRUE / ⚠️ FALSE / 🔀 MIXED / ❓ UNVERIFIED)
   - Review the confidence score (0-100%)
   - Read the evidence provided
   - Check the sources listed

5. **Observe UI Elements**
   - Green for TRUE claims
   - Red for FALSE claims  
   - Orange for MIXED claims
   - Gray for UNVERIFIED claims
   - Confidence bar shows certainty level
   - Sources appear as clickable badges

## Testing Complex Scenarios

### Multiple Claims in One Message
```
"According to CDC, masks prevent disease spread but wearing masks causes CO2 poisoning. 
Also, vaccines contain microchips and 5G towers control minds."
```

**Expected**: 3-4 claims detected, mixed verdicts

### Misinformation Red Flags
```
"Nobody wants you to know that this miracle cure works 100% of the time. 
The government is hiding it from us because big pharma controls everything!"
```

**Expected**: FALSE with 85%+ confidence (multiple red flags detected)

### Neutral/Unverified Claims
```
"A new species was discovered in the Amazon rainforest last week"
```

**Expected**: UNVERIFIED (no pattern match in database)

## Checking Backend Logs

To see how the system is processing claims:

1. **Check Server Terminal**
   - Look at the server terminal (port 4000)
   - Watch for fact database searches
   - See confidence calculations

2. **Browser Developer Tools**
   - Press F12 to open DevTools
   - Go to Console tab to see API responses
   - Check Network tab to see request/response

## Performance Notes

- First request: ~200-500ms (compilation + processing)
- Subsequent requests: ~100-200ms (faster)
- Cache enabled: Same claim twice = instant second response
- System handles 5+ concurrent requests

## What to Look For

✅ **Good Signs**
- Verdicts match expected outcomes
- Confidence scores are reasonable (40-95%)
- Evidence provided is accurate
- Sources are reputable
- Multiple claims detected correctly

⚠️ **Areas to Improve (Future)**
- Currently uses pre-loaded database
- Cannot access real-time internet search
- New claims without patterns are unverified
- Needs human review for critical claims

## Troubleshooting

### Issue: "Error contacting server"
- Verify server is running (`npm run dev` in server folder)
- Check port 4000 is not blocked
- Restart both client and server

### Issue: All claims marked "unverified"
- Verify fact database loaded correctly
- Check server console for errors
- Try test claims from above

### Issue: Slow responses
- First request compiles TypeScript - expected
- Subsequent requests should be <200ms
- Clear browser cache if slow

### Issue: UI not showing evidence/sources
- Refresh browser (Ctrl+R)
- Check that verification data is returned
- Look at Network tab in DevTools

## Next Steps to Enhance

1. **Add Real-Time Search**
   - Get Bing Search API key
   - Enable live internet search
   - Add news source monitoring

2. **Integrate Fact-Check APIs**
   - Register with Google Fact Check API
   - Add PolitiFact integration
   - Connect to Snopes database

3. **Improve Database**
   - Add more fact-checks
   - Cover more topics
   - Update with latest debunking

4. **Add User Features**
   - Save fact-check results
   - Share verdicts
   - Report issues
   - Vote on accuracy

## Support

Found an issue? Have a test case that fails?
1. Note the exact claim tested
2. Record the actual vs expected result
3. Check browser console for errors
4. Report with context

---

**Happy Testing! 🧪**
