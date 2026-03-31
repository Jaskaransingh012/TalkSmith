# 04: Testing Guide & Postman Collection

**Last Updated:** March 31, 2026

---

## 📋 Quick Reference

- **Backend URL:** `http://localhost:4000`
- **Postman Collection:** See attachments or import from repo
- **Backend Core Test Time:** ~1 minute
- **Realtime Test Time:** ~1 minute
- **Success Rate Target:** 100% (all checks pass)

---

## 🚀 Setup (Prerequisites)

```bash
# Terminal 1: Start Backend
cd server
npm install
npm start

# Expected:
# ✅ MongoDB connected to mongodb://localhost:27017/talksmith
# 🚀 TalkSmith backend running on port 4000
```

---

## ✅ Fast Verification (Recommended)

Run these from `server/`:

```bash
node verify-backend.js
node verify-realtime.js
```

Expected:
- `verify-backend.js`: 5/5 core checks passed
- `verify-realtime.js`: join auth, ordering, reconnect, and latency checks passed

---

## Realtime Backend Verification

`verify-realtime.js` validates the production-critical realtime path:

1. WebSocket join auth with JWT
2. Session ownership on join
3. Event ordering around evaluation cycle
4. Reconnect and session resume behavior
5. Answer-to-evaluation latency payload

Sample success output:

```text
Realtime verification starting...
Session created: <sessionId>
Join auth passed
Latency (answer -> evaluation): <n> ms
Reconnect behavior passed
Realtime verification passed
```

---

## 📥 Import Postman Collection

1. **Open Postman** (v10.0+)
2. Click **Import** (top-left)
3. Select: `server/postman_collection.json`
4. Click **Import**

---

## 🧪 Test Sequence (9 Tests)

Run these in order. Each test auto-saves variables for the next.

| # | Test | Expected | Time |
|---|------|----------|------|
| 1️⃣ | **Health Check** | 200, `{ status: "ok" }` | < 100ms |
| 2️⃣ | **Register User** | 201, user object with `id` | < 500ms |
| 3️⃣ | **Login** | 200, JWT cookie saved | < 500ms |
| 4️⃣ | **Create Session** | 201, `sessionId` generated | < 1s |
| 5️⃣ | **Get Question** | 200, question object | < 500ms |
| 6️⃣ | **Good Answer (78)** | 200, `score: 78`, `grade: FULL` | < 3s |
| 7️⃣ | **Poor Answer (25)** | 200, `score: 25`, `grade: LOW_CONFIDENCE` | < 3s |
| 8️⃣ | **Off-Topic (0)** | 200, `score: 0`, `grade: NO_GRADE` | < 3s |
| 9️⃣ | **Get Report** | 200, final score + readiness | < 2s |

**Total Time:** ~15 seconds

Note: Postman validates REST behavior. Use `verify-realtime.js` for WebSocket behavior.

---

## ✅ Success Checklist

After running all 9 tests:

- [ ] All requests returned 200/201 (no 4xx/5xx errors)
- [ ] User registration created unique user
- [ ] Login stored JWT in httpOnly cookie
- [ ] Session created with valid `sessionId`
- [ ] Questions loaded and formatted
- [ ] Good answer scored 70+
- [ ] Poor answer scored < 50
- [ ] Off-topic scored 0 with NO_GRADE
- [ ] Report generated with:
  - [ ] `finalInterviewScore` (0-100)
  - [ ] `readinessStatus` (READY/NEEDS_WORK/NOT_READY)
  - [ ] `weakSkills` array (not empty)
  - [ ] `strongSkills` array (not empty)
  - [ ] `recommendations` array (not empty)

---

## 🎯 Detailed Test Scenarios

### Test 1: Health Check ✅
```
GET http://localhost:4000/health

Expected:
{
  "status": "ok",
  "ts": "2026-03-31T10:30:00Z"
}
```

### Test 2: Register User 📝
```
POST http://localhost:4000/api/auth/register
Content-Type: application/json

Body:
{
  "name": "Test User {{$timestamp}}",
  "email": "test{{$timestamp}}@interview.com",
  "password": "password123",
  "role": "junior"
}

Expected (201):
{
  "message": "Registration successful",
  "user": {
    "id": "67a1b2c3d4e5f6g7h8i9",
    "name": "Test User ...",
    "email": "test@interview.com",
    "role": "junior"
  }
}

Saved Variables:
- {{userId}} = user.id
- {{userEmail}} = user.email
```

### Test 3: Login 🔐
```
POST http://localhost:4000/api/auth/login
Content-Type: application/json

Body:
{
  "email": "{{userEmail}}",
  "password": "password123"
}

Expected (200):
{
  "message": "Login successful",
  "user": { ... }
}

JWT Cookie:
- Stored as httpOnly (cannot be accessed by JS)
- Automatically sent with subsequent requests
```

### Test 4: Create Session 🎬
```
POST http://localhost:4000/api/sessions
Content-Type: application/json
Authorization: Bearer {{jwtToken}}  (auto-added from cookie)

Body:
{
  "userId": "{{userId}}",
  "role": "junior"
}

Expected (201):
{
  "sessionId": "67b2c3d4e5f6g7h8i9j0",
  "userId": "67a1b2c3d4e5f6g7h8i9",
  "state": "SESSION_CREATED",
  "startedAt": "2026-03-31T10:00:00Z",
  "currentQuestionIndex": 0,
  "questions": [ ... ]
}

Saved Variables:
- {{sessionId}} = sessionId
```

### Test 5: Get Question ❓
```
GET http://localhost:4000/api/sessions/{{sessionId}}/question
Authorization: Bearer {{jwtToken}}

Expected (200):
{
  "questionIndex": 0,
  "text": "Tell me about a system you designed...",
  "difficulty": "medium",
  "skill": "system_design"
}
```

### Test 6: Good Answer 💬 (78/100)
```
POST http://localhost:4000/api/sessions/{{sessionId}}/answer
Authorization: Bearer {{jwtToken}}
Content-Type: application/json

Body:
{
  "questionIndex": 0,
  "answer": "I would design a microservices architecture with 
            separate services for auth, payments, and notifications. 
            Each service has its own database for data isolation. 
            Services communicate via REST APIs and message queues. 
            I would use API Gateway for routing and load balancing."
}

Expected (200):
{
  "score": 78,
  "grade": "FULL",
  "feedback": "Great! Your answer demonstrates...",
  "nextDifficulty": "hard",
  "sessionStatus": "ASKING"
}
```

### Test 7: Poor Answer 💬 (25/100)
```
POST http://localhost:4000/api/sessions/{{sessionId}}/answer
Authorization: Bearer {{jwtToken}}
Content-Type: application/json

Body:
{
  "questionIndex": 1,
  "answer": "I would put everything in a database. 
            Maybe use some servers. 
            Not really sure about the details."
}

Expected (200):
{
  "score": 25,
  "grade": "LOW_CONFIDENCE",
  "feedback": "Your answer was too vague...",
  "nextDifficulty": "easy",
  "sessionStatus": "ASKING"
}
```

### Test 8: Off-Topic Answer 💬 (0/100)
```
POST http://localhost:4000/api/sessions/{{sessionId}}/answer
Authorization: Bearer {{jwtToken}}
Content-Type: application/json

Body:
{
  "questionIndex": 2,
  "answer": "I like pizza and coffee. 
            The weather is nice today. 
            I enjoy watching football."
}

Expected (200):
{
  "score": 0,
  "grade": "NO_GRADE",
  "feedback": "Your answer was not on topic...",
  "sessionStatus": "ASKING"
}
```

### Test 9: Get Report 📊
```
GET http://localhost:4000/api/reports/{{sessionId}}
Authorization: Bearer {{jwtToken}}

Expected (200):
{
  "finalInterviewScore": 65,
  "readinessStatus": "NEEDS_WORK",
  "skills": {
    "system_design": { "avgScore": 67, "trend": "stable", "rank": "weak" },
    "problem_solving": { "avgScore": 92, "trend": "strong", "rank": "strong" }
  },
  "weakSkills": ["system_design"],
  "strongSkills": ["problem_solving"],
  "recommendations": [
    "Study microservices architecture patterns",
    "Practice system design with larger-scale problems"
  ]
}
```

---

## 🔴 Common Issues & Fixes

| Issue | Fix |
|-------|-----|
| **"Cannot POST /api/sessions"** | Backend not running - run `npm start` |
| **"JWT is invalid"** | Login test didn't run first - run tests in order |
| **"Session not found"** | `sessionId` variable not saved - check Test 4 passed |
| **"All answers score 0"** | HF models not loaded - check logs, they auto-download first time |
| **"Connection refused (port 4000)"** | Port occupied - restart backend or use different port |
| **Postman won't connect** | CORS issue - check env.js CORS_ORIGIN or disable in browser |

---

## 🧪 WebSocket Testing

For real-time features (audio streaming, live transcription):

```bash
# Terminal 2: Run WebSocket test
node server/test-websocket.js --session {{sessionId}} --user {{userId}}

# Interactive menu:
> join              # Join session
> status            # Check connection
> test1             # Full flow test with audio
> exit              # Disconnect
```

---

## 📈 Performance Benchmarks

Expected latencies (from production):

| Operation | Target | Actual |
|-----------|--------|--------|
| Register | < 1s | ~600ms |
| Login | < 1s | ~400ms |
| Create Session | < 2s | ~800ms |
| Get Question | < 500ms | ~300ms |
| Evaluate Answer | < 5s | ~3s |
| Generate Report | < 5s | ~2s |

---

## ✨ Success = All Green

When all 9 tests pass with correct responses:

✅ Backend is production-ready  
✅ Database connectivity verified  
✅ Authentication working  
✅ Core evaluation pipeline functional  
✅ Ready for frontend integration  

---

**Next Doc:** [05-DEPLOYMENT.md](05-DEPLOYMENT.md) — Production deployment guide
