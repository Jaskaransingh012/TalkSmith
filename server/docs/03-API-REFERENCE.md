# 03: API Reference — REST + WebSocket

**Last Updated:** March 31, 2026

---

## REST API Endpoints

### Authentication

#### Register User
```
POST /api/auth/register
Content-Type: application/json

Request:
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "securePassword123",
  "role": "junior"  // "intern" | "junior" | "mid" | "senior"
}

Response (200):
{
  "message": "Registration successful",
  "user": {
    "id": "67a1b2c3d4e5f6g7h8i9",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "junior"
  }
}

Errors:
- 400: Email already exists
- 400: Invalid email
- 400: Weak password
```

#### Login
```
POST /api/auth/login
Content-Type: application/json

Request:
{
  "email": "john@example.com",
  "password": "securePassword123"
}

Response (200):
{
  "message": "Login successful",
  "user": {
    "id": "67a1b2c3d4e5f6g7h8i9",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "junior"
  }
}
// JWT stored in httpOnly cookie "authToken"

Errors:
- 401: Invalid credentials
- 404: User not found
```

---

### Sessions

#### Create Interview Session
```
POST /api/sessions
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json

Request:
{
  "userId": "67a1b2c3d4e5f6g7h8i9",
  "role": "junior"
}

Response (201):
{
  "sessionId": "67b2c3d4e5f6g7h8i9j0",
  "userId": "67a1b2c3d4e5f6g7h8i9",
  "state": "SESSION_CREATED",
  "startedAt": "2026-03-31T10:00:00Z",
  "currentQuestionIndex": 0,
  "questions": [
    {
      "id": "q1",
      "text": "Design a URL shortener...",
      "difficulty": "medium",
      "skill": "system_design"
    }
  ]
}

Errors:
- 401: Unauthorized (no JWT)
- 403: Not owner of session
- 429: Rate limit exceeded (5 sessions/day)
```

#### Get Session
```
GET /api/sessions/:sessionId
Authorization: Bearer <JWT_TOKEN>

Response (200):
{
  "sessionId": "67b2c3d4e5f6g7h8i9j0",
  "userId": "67a1b2c3d4e5f6g7h8i9",
  "state": "CONCEPT_QUESTIONS",
  "currentQuestionIndex": 2,
  "currentDifficulty": "hard",
  "followUpCount": 1,
  "answers": [
    {
      "questionIndex": 0,
      "score": 78,
      "grade": "FULL",
      "feedback": "Good answer...",
      "submittedAt": "2026-03-31T10:01:30Z"
    }
  ],
  "costLedger": {
    "ttsCallCount": 1,
    "sttCallCount": 3,
    "estimatedCost": 0.15
  }
}

Errors:
- 401: Unauthorized
- 403: Not owner of session
- 404: Session not found
```

---

### Reports

#### Get Final Report
```
GET /api/reports/:sessionId
Authorization: Bearer <JWT_TOKEN>

Response (200):
{
  "sessionId": "67b2c3d4e5f6g7h8i9j0",
  "userId": "67a1b2c3d4e5f6g7h8i9",
  "finalInterviewScore": 74,
  "readinessStatus": "NEEDS_WORK",
  "startedAt": "2026-03-31T10:00:00Z",
  "completedAt": "2026-03-31T10:15:30Z",
  "duration": 930,  // seconds
  "questionsAnswered": 6,
  "skills": {
    "system_design": {
      "avgScore": 62,
      "trend": "improving",
      "rank": "weak"
    },
    "problem_solving": {
      "avgScore": 82,
      "trend": "stable",
      "rank": "strong"
    },
    "communication": {
      "avgScore": 71,
      "trend": "neutral",
      "rank": "medium"
    }
  },
  "weakSkills": ["system_design", "testing"],
  "strongSkills": ["problem_solving", "algorithm_optimization"],
  "feedback": [
    "Your system design explanations lack depth in scalability discussion",
    "Excellent problem-solving approach with clear step-by-step logic"
  ],
  "recommendations": [
    "Study distributed systems and database optimization",
    "Practice explaining trade-offs in architecture decisions",
    "Work on code review and testing strategies"
  ],
  "answers": [
    {
      "questionIndex": 0,
      "question": "Design a URL shortener...",
      "transcript": "I would use a hash function...",
      "score": 78,
      "grade": "FULL",
      "feedback": "Great approach..."
    },
    // ... more answers
  ]
}

Errors:
- 401: Unauthorized
- 403: Not owner of session
- 404: Session not found
- 409: Session still in progress
```

---

## WebSocket Events

### Connecting
```javascript
const io = require('socket.io-client');
const socket = io('http://localhost:4000', {
  extraHeaders: {
    'Authorization': 'Bearer <JWT_TOKEN>'
  }
});
```

### Client → Server Events

#### Join Session
```javascript
socket.emit('join_session', {
  sessionId: "67b2c3d4e5f6g7h8i9j0",
  userId: "67a1b2c3d4e5f6g7h8i9"
});
```

#### Start Interview
```javascript
socket.emit('start_interview', {
  sessionId: "67b2c3d4e5f6g7h8i9j0"
});
```

#### Stream Audio Chunk (Real-time)
```javascript
// Called every 100-200ms as user speaks
socket.emit('audio_chunk', {
  sessionId: "67b2c3d4e5f6g7h8i9j0",
  chunk: audioBuffer,  // Raw audio bytes
  timestamp: Date.now()
});
```

#### Submit Answer (Manual)
```javascript
socket.emit('submit_answer', {
  sessionId: "67b2c3d4e5f6g7h8i9j0",
  questionIndex: 1,
  transcript: "My answer is...",
  duration: 45  // seconds
});
```

#### Request Next Question
```javascript
socket.emit('request_next_question', {
  sessionId: "67b2c3d4e5f6g7h8i9j0"
});
```

---

### Server → Client Events

#### Question with Audio
```javascript
socket.on('question_audio', (data) => {
  console.log(data);
  // {
  //   questionIndex: 1,
  //   text: "Design a URL shortener...",
  //   audio: "base64-mp3-audio",
  //   timeLimit: 120  // seconds
  // }
});
```

#### Partial Transcription (Streaming)
```javascript
socket.on('partial_transcript', (data) => {
  console.log(data);
  // {
  //   text: "I would use a hash",
  //   confidence: 0.92,
  //   timestamp: 1711875630000,
  //   isFinal: false
  // }
});
```

#### Final Transcription
```javascript
socket.on('transcription_complete', (data) => {
  console.log(data);
  // {
  //   text: "I would use a hash function to map URLs...",
  //   confidence: 0.95,
  //   duration: 45,
  //   isFinal: true
  // }
});
```

#### Metrics Update (Live)
```javascript
socket.on('metrics_update', (data) => {
  console.log(data);
  // {
  //   wpm: 145,
  //   confidence: 72,
  //   pauses: 3,
  //   relevance: "on-topic",
  //   clarity: 81
  // }
});
```

#### Answer Evaluated
```javascript
socket.on('answer_evaluated', (data) => {
  console.log(data);
  // {
  //   score: 78,
  //   grade: "FULL",
  //   feedback: "Great answer with good structure",
  //   nextDifficulty: "hard",
  //   generatedFollowUp: {
  //     text: "How would you handle...",
  //     isFollowUp: true
  //   }
  // }
});
```

#### Interview Complete
```javascript
socket.on('interview_complete', (data) => {
  console.log(data);
  // {
  //   finalScore: 74,
  //   readinessStatus: "NEEDS_WORK",
  //   skills: { ... },
  //   recommendations: [ ... ]
  // }
});
```

#### Error
```javascript
socket.on('error', (error) => {
  console.error(error);
  // {
  //   code: "STT_ERROR",
  //   message: "Transcription service unavailable",
  //   recoverable: true
  // }
});
```

---

## Rate Limiting

- **Per IP:** 100 requests/minute
- **Per User:** 5 sessions per day
- **Per Session:** 1 request per 3 seconds (think time)

Response when rate limited:
```
HTTP 429 Too Many Requests
{
  "error": "Rate limit exceeded",
  "retryAfter": 60  // seconds
}
```

---

## Error Codes

| Code | HTTP | Meaning |
|------|------|---------|
| OK | 200 | Success |
| CREATED | 201 | Resource created |
| BAD_REQUEST | 400 | Invalid request |
| UNAUTHORIZED | 401 | Missing/invalid JWT |
| FORBIDDEN | 403 | Not authorized for resource |
| NOT_FOUND | 404 | Resource not found |
| CONFLICT | 409 | Conflict (e.g., session in progress) |
| RATE_LIMITED | 429 | Too many requests |
| SERVER_ERROR | 500 | Server error |

---

## Testing with Postman

Import `Mockr/server/postman_collection.json` for pre-configured requests.

See [04-TESTING-GUIDE.md](04-TESTING-GUIDE.md) for step-by-step testing instructions.

---

**Next Doc:** [04-TESTING-GUIDE.md](04-TESTING-GUIDE.md) — Complete testing guide
