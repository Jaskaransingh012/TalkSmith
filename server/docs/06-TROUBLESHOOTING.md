# 06: Troubleshooting & FAQ

**Last Updated:** March 31, 2026

---

## 🔴 Backend Won't Start

### Error: "Cannot find module 'express'"
```
Solution:
npm install
npm start
```

### Error: "Port 4000 already in use"
```
Solution Option 1: Kill process on port 4000
# Windows (PowerShell)
netstat -ano | findstr :4000
taskkill /PID <PID> /F

# Mac/Linux
lsof -i :4000
kill -9 <PID>

Solution Option 2: Use different port
PORT=5000 npm start
```

### Error: "Cannot connect to MongoDB"
```
Checklist:
- [ ] MongoDB running locally
  # Start MongoDB:
  # Windows: mongod or use MongoDB Atlas
  # Mac: brew services start mongodb-community
  
- [ ] MONGO_URI correct in .env
  # Local: mongodb://localhost:27017/talksmith
  # Cloud: mongodb+srv://user:pass@...
  
- [ ] IP Whitelist (if using MongoDB Atlas)
  # Atlas → Network Access → Add IP
  # Add 0.0.0.0/0 for development
```

### Error: "HuggingFace models not loading"
```
Solution:
This is NORMAL on first run. Models download automatically.
Wait 2-5 minutes, then try again. Large files ~500 MB.

To pre-download:
node -e "require('@xenova/transformers').pipeline('zero-shot-classification')"
```

---

## 🟡 Authentication Issues

### Error: "JWT is invalid" (401)
```
Cause: JWT token missing or expired
Fix:
1. Run login test BEFORE other tests
2. Check httpOnly cookie is being set
   Postman → Manage Cookies → Check "authToken" exists
3. Try fresh login
```

### Error: "Unauthorized" (401)
```
Cause: Missing Authorization header
Fix:
1. Ensure JWT middleware in place
2. Check middleware order in index.js
   auth.middleware MUST come before routes
3. Cookie parser must be before routes
```

### Error: "Not owner of session" (403)
```
Cause: Accessing someone else's session
Fix:
1. Use same userId that created session
2. Check ownership.middleware checks userId
3. Verify JWT contains correct userId
```

---

## 🟡 Data & Database Issues

### Error: "Session not found" (404)
```
Cause: SessionId doesn't exist
Fix:
1. Check session was created (Test 4)
2. Verify sessionId variable saved in Postman
3. SessionId might have expired (30 min timeout)
4. Create new session and retry
```

### Error: "Duplicate key error" (duplicate email registration)
```
Cause: Email already exists
Fix:
1. Use unique email (add timestamp)
   test-{{$timestamp}}@interview.com
2. Or delete user from database
   db.users.deleteOne({ email: "..." })
```

### Error: "Score is always 0"
```
Cause: Models loading or relevance check failing
Fix:
1. Check HF models loaded (see above)
2. Ensure answer text is not empty
3. Check answer is somewhat on-topic
4. Review logs for errors
```

---

## 🟡 Performance Issues

### Slow Response Times (> 5s)
```
Cause: Usually ML model inference
Diagnostic:
1. Check which endpoint is slow
2. Evaluate answers slow? (HF models)
   → Normal: 2-3 sec on first run
   → Cache results if repeated
3. Generate report slow? (Aggregation)
   → Normal: 1-2 sec
4. Get question slow? (TTS)
   → Normal: 0.5-1 sec (ElevenLabs API)

Fix:
1. Upgrade server resources
2. Add caching layer (Redis)
3. Pre-generate some responses
4. Use smaller models if available
```

### API Timeout (no response after 30sec)
```
Cause: Long-running operation
Fix:
1. Increase timeout in Postman/client
   Postman → Settings → General → Request timeout: 60000
2. Check server logs for stuck process
3. Restart backend
4. Check resource limits (memory)
```

### High CPU Usage
```
Cause: Multiple concurrent requests or model inference
Fix:
1. Check number of concurrent sessions
2. Reduce worker processes if PM2
3. Upgrade server resources
4. Enable caching
```

---

## 🟡 WebSocket Issues

### Error: "WebSocket connection failed"
```
Cause: Client can't connect to Socket.IO
Fix:
1. Check backend running on port 4000
2. Check CORS configured for your frontend domain
3. Check Socket.IO middleware auth
4. Use test-websocket.js to debug
```

### Error: "Permission denied" (WebSocket error)
```
Cause: JWT validation failing in gateway
Fix:
1. Ensure JWT token passed in headers
2. Check auth middleware in gateway
3. Verify token not expired
4. Check gateway listening to correct namespace
```

### Partial transcriptions not arriving
```
Cause: STT provider lag or network
Fix:
1. Check STT provider API (ElevenLabs status)
2. Verify audio quality and format
3. Check WebSocket buffer size
4. Test with test-websocket.js
```

---

## 🟡 Third-Party API Issues

### Error: "ElevenLabs API key invalid"
```
Fix:
1. Verify API key in .env
   ELEVENLABS_API_KEY=...
2. Check key hasn't been rotated
3. Try generating new key in ElevenLabs dashboard
4. Verify key has correct permissions
```

### Error: "OpenAI API quota exceeded"
```
Cause: Used up free credits or rate limited
Fix:
1. Add payment method to OpenAI account
2. Check usage in dashboard
3. Reduce model calls or add caching
4. Use cheaper model (gpt-3.5-turbo)
```

### Error: "HuggingFace rate limited" (429)
```
Cause: Too many API calls
Fix:
1. Add HF_API_KEY to .env (higher limits)
2. Implement request caching
3. Use local models (@xenova/transformers)
4. Reduce inference frequency
```

---

## 🟢 Testing Issues

### Postman tests not running
```
Solution:
1. Check collection imported correctly
2. Verify environment selected
3. Run tests one-by-one instead of all
4. Check pre-request scripts enabled
5. Clear cookies: Postman → Manage Cookies → Delete all
```

### Variables not saving between requests
```
Solution:
1. Check Test Scripts section:
   pm.environment.set("userId", pm.response.json().user.id)
2. Verify variables are in scope
3. Try running requests manually in order
4. Check Environments tab has correct values
```

---

## 🟢 Deployment Issues

### "Heroku: No web processes running"
```
Solution:
heroku ps:scale web=1
heroku ps
```

### "Build fails on Heroku"
```
Solution:
1. Check Node version: heroku config:set NODE_ENGINES=18
2. Check Procfile exists
3. Check package.json has required scripts
4. Clear buildpack cache: heroku builds:cache:purge
```

### "Cannot connect to production database"
```
Solution:
1. Check MONGO_URI in Heroku config
   heroku config | grep MONGO
2. Add production IP to MongoDB Atlas whitelist
3. Test connection locally with same URI
4. Check database credentials (user/pass)
```

---

## 📞 Getting Help

### Check Logs

**Local:**
```bash
# View full backend logs
npm start

# Or with PM2:
pm2 logs talksmith
```

**Heroku:**
```bash
heroku logs --tail
heroku logs --source app,router
```

**Docker:**
```bash
docker logs -f container-id
```

### Debug Mode

```javascript
// In any file:
const logger = require('./utils/logger');
logger.debug('Variable:', variable);  // Will show in logs
logger.info('Info message');
logger.error('Error!', error);
```

### Check MongoDB

```bash
# Connect to MongoDB
mongosh mongodb://localhost:27017/talksmith

# List sessions
db.interviewsessions.find().limit(5)

# Check user
db.users.findOne({ email: "test@example.com" })

# Count sessions
db.interviewsessions.countDocuments()
```

---

## 🆘 Still Stuck?

1. **Check backend logs** for actual error messages
2. **Review .env** for typos in KEYS
3. **Test isolated** - try each endpoint separately
4. **Create new session** - old ones might be corrupted
5. **Clear browser cookies** - might have stale JWT
6. **Restart everything** - sometimes fixes strange issues
7. **Check GitHub issues** - someone might have had same problem

---

**Questions or bugs?** Open an issue on GitHub with:
- Error message (full text)
- Command you ran
- Output/logs
- Steps to reproduce
