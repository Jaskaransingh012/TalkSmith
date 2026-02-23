# Backend Workflow (Server Architecture)

Complete documentation of the backend architecture, data flow, grading pipeline, and all three phases of implementation (Core Evaluation, Product Intelligence, and Security).

---

## 1. High-Level Runtime Architecture

### 1.1 Server Bootstrap

```
process.start()
  ↓
src/server.js (entry point)
  - Load .env via dotenv
  - Load app from src/app.js
  ↓
src/app.js (Express bootstrap)
  - Apply middleware (helmet, JSON parser, cookie parser)
  - Apply safety middleware (URL validation, GET body check, port mismatch warning)
  - Mount routes (/api/auth, /api/users, /api/interview, /api/interview/session)
  - Mount health check (/)
  - Mount 404 handler
  - Mount centralized error middleware (catches all errors)
  ↓
src/config/db.js (mongoose.connect)
  - Connect MongoDB via MONGODB_URI
  ↓
Server listening on PORT (default: 8080)
```

### 1.2 Request Flow

```
HTTP Request
  ↓
routes/* (Express Router)
  ↓
middlewares/* (validation, auth, rate limit, think-time, ownership)
  ↓
controllers/* (business logic)
  ↓
services/* (analysis engines, database operations, external APIs)
  ↓
src/models/* (MongoDB Mongoose schemas)
  ↓
MongoDB (persistence)
  ↓
Response JSON (sanitized, typed)
```

---

## 2. Folder & File Responsibilities

### 2.1 `src/`

| File | Responsibility |
|------|-----------------|
| **server.js** | Node.js entry point; loads env, starts Express, binds port |
| **app.js** | Express app setup; middleware + routes + error handler |
| **config/db.js** | MongoDB connection via Mongoose |
| **config/jwtConfig.js** | JWT secret loading + expiry config; fail-fast on missing `JWT_SECRET` |
| **config/skillCatalog.js** | Skill taxonomy (~20 competencies) + validator |
| **config/roleThresholds.js** | Role-specific requirements (Intern/Junior/Mid) + readiness gates |
| **models/User.js** | User schema (name, email, password, role, credits); bcrypt pre-save hook |
| **models/InterviewSession.js** | Session schema + answers array + difficulty + followUpCount + metadata |
| **models/Question.js** | Question schema + skill mapping + difficulty enum |

### 2.2 `routes/`

| File | Endpoints | Purpose |
|------|-----------|---------|
| **auth.routes.js** | `POST /register`, `POST /login`, `POST /logout` | User authentication flow |
| **user.routes.js** | `GET /`, `POST /test` | User CRUD (register removed; unified to auth) |
| **interview.routes.js** | `POST /transcribe` | Audio transcription + analysis (multipart) |
| **interviewSession.routes.js** | `POST /start`, `GET /:id/question`, `POST /:id/answer`, `GET /:id/summary` | Session lifecycle |

### 2.3 `controllers/`

| File | Methods | Purpose |
|------|---------|---------|
| **auth.controller.js** | `register`, `login`, `logout` | Auth handlers; token generation + cookie setting |
| **user.controller.js** | `getUsers`, `createTestUser` | Legacy user CRUD (responses sanitized) |
| **interview.controller.js** | `transcribeInterview` | Audio → STT → speech metrics + content analysis → aggregated score |
| **interviewSession.controller.js** | `startInterview`, `fetchCurrentQuestion`, `submitAnswer`, `getInterviewSummary` | Session lifecycle; deterministic grading; readiness evaluation |

### 2.4 `middlewares/`

| File | Behavior |
|------|----------|
| **auth.middleware.js** | Validates JWT cookie; extracts user ID + role; returns 401 if invalid |
| **ownership.middleware.js** | Validates session ownership; returns 403 if user is not session owner |
| **userRateLimit.middleware.js** | Per-user rate limit (10 req/min); returns 429 if exceeded |
| **rateLimit.middleware.js** | Per-route/per-IP rate limit; returns 429 if exceeded |
| **thinkTime.middleware.js** | Enforces minimum 3s between question serve (`lastQuestionAt`) and answer submit; returns 429 if too fast |

### 2.5 `services/`

#### Auth & Session Management
| File | Key Functions |
|------|----------------|
| **auth.service.js** | `registerUser`, `validateCredentials`, `generateToken` |
| **interviewSession.service.js** | `createInterviewSession`, `getCurrentQuestion`, `updateSessionStatus` |
| **interviewSummary.service.js** | `generateInterviewSummary` (aggregates scores, computes readiness, trend analysis) |

#### Question Management
| File | Key Functions |
|------|----------------|
| **interviewBlueprint.service.js** | `generateSessionBlueprint` (select question set, shuffle) |
| **questionGenerator.service.js** | `generateQuestionSet` (filter by focus, sample by role) |
| **followUpGenerator.service.js** | `generateFollowUpQuestion` (contextual follow-ups based on weakness; max 2/session) |
| **questionBank.js** | Question pool utilities, keyword mappings |

#### Speech & Delivery Analysis
| File | Key Functions |
|------|----------------|
| **speechToText.service.js** | `transcribeAudio` (ElevenLabs STT API) → transcript + word timing |
| **speechMetrics.service.js** | Compute WPM, pauses, silence ratio, filler count, speech signals |
| **confidenceEngine.service.js** | Confidence scoring from delivery metrics |
| **clarityStructureEngine.service.js** | Analyze answer organization, coherence |
| **starAnalysis.service.js** | Detect STAR framework adherence |
| **speechFeedback.service.js** | Generate delivery-focused feedback |
| **interviewAnalysis.service.js** | Orchestrator: coordinate speech analysis pipeline |

#### Content & Semantic Analysis
| File | Key Functions |
|------|----------------|
| **hfRelevance.service.js** | HuggingFace NLI → relevance label (ENTAILMENT/NEUTRAL/CONTRADICTION) + confidence |
| **hfScoring.service.js** | HuggingFace MNLI → semantic similarity score (0–1) |
| **semanticRelevance.service.js** | Helper for semantic analysis |
| **semanticAnswerAnalysis.service.js** | Deep semantic analysis |
| **aiScoring.service.js** | Keyword + heuristic scoring; deterministic grade assignment |
| **answerQuality.service.js** | Quality analysis (depth, examples, vagueness detection) |
| **answerFeedback.service.js** | Content-focused feedback generation |
| **finalInterviewScore.service.js** | Compute weighted final score (45% delivery + 40% content + 15% STAR) |

#### Product Intelligence
| File | Key Functions |
|------|----------------|
| **skillAggregator.js** | Aggregate skill scores; rolling history; trend computation |
| **readinessEngine.js** | Role-aware readiness evaluation with hard gates + confidence safeguards |
| **trendAnalyzer.js** | Detect skill improvement/decline over sessions |
| **difficultyEngine.js** | Adaptive difficulty progression (easy/medium/hard) |
| **adaptiveFollowup.service.js** | (Legacy) Contextual follow-up generation |

#### Logging & Support
| File | Key Functions |
|------|----------------|
| **logger.service.js** | `logInterviewEvent` (structured JSON events) |

### 2.6 `utils/`

| File | Purpose |
|------|---------|
| **sanitizeUser.js** | Safe response helper (removes password + sensitive fields) |
| **skillValidator.js** | Validates skill tags against catalog |
| **interviewQuestions.js** | Question sets by focus area |
| **questionKeywords.js** | Keyword→question mappings |

### 2.7 `ai/`

| File | Purpose |
|------|---------|
| **relevance.js** | ESM-style relevance inference module |
| **scoring.js** | ESM-style scoring logic module |
| **agreement.js** | ESM-style agreement policy module |

---

## 3. Phase 1: Core Evaluation Workflow

### 3.1 Session-Based Interview Flow

#### Step 1: Start Interview
```
POST /api/interview/start
  ↓
Controller: startInterview
  - Validate: { focus, numQuestions, userRole }
  - Call: interviewBlueprint.generateSessionBlueprint
  - Create: InterviewSession record (status=ASKING, questions shuffled, currentQuestionIndex=0)
  - Return: { sessionId, questions, currentQuestion }
```

#### Step 2: Fetch Current Question
```
GET /api/interview/:sessionId/question
  ↓
Middleware: protect (JWT auth), enforceSessionOwnership (verify ownership)
  ↓
Controller: fetchCurrentQuestion
  - Get: session.questions[session.currentQuestionIndex]
  - Update: session.lastQuestionAt = now
  - Return: { questionText, difficulty, skills, index }
```

#### Step 3: Submit Answer
```
POST /api/interview/:sessionId/answer
  ↓
Middleware: protect → ownership → userRateLimit → thinkTime (3s min)
  ↓
Controller: submitAnswer
  - Validate: { answer, audioUrl? }
  - Call grading pipeline:
    1) Relevance stage: hfRelevance → label + confidence
    2) Semantic stage: hfScoring → similarity score
    3) Grading policy: decide grade (NO_GRADE / LOW_CONFIDENCE / FULL)
    4) If FULL: aiScoring → subscores + feedback
  - Persist: answer payload to session.answers[]
  - Increment: currentQuestionIndex
  - Check: if currentQuestionIndex >= questions.length → status = COMPLETED
  - Generate: contextual follow-up (if applicable; max 2/session)
  - Update: difficulty for next question (adaptive engine)
  - Return: { score, grade, feedback, nextQuestion, generatedFollowUp, difficulty }
```

#### Step 4: Get Summary
```
GET /api/interview/:sessionId/summary
  ↓
Controller: getInterviewSummary
  - Call: generateInterviewSummary (service)
  - Compute:
    - Final interview score (0–100)
    - Skill aggregation + trending
    - Readiness status (role-aware)
    - Performance breakdown
    - Recommendations
  - Return: Summary JSON
```

### 3.2 Deterministic Grading Policy

```
Input: HF NLI output (label, confidence_score)
       HF Semantic score (0–1)
       Question context

Decision Tree:
  IF label = CONTRADICTION:
    grade = NO_GRADE (no credit)
  ELSE IF confidence_score < 0.6:
    grade = LOW_CONFIDENCE (partial credit)
  ELSE IF confidence_score ≥ 0.6 AND semantic_score ≥ 0.7:
    grade = FULL (full credit; compute subscores + feedback)
  ELSE:
    grade = LOW_CONFIDENCE (partial credit; conservative default)

Output: grade_type ∈ {NO_GRADE, LOW_CONFIDENCE, FULL}
```

### 3.3 Final Interview Score Calculation

```
delivery_score = (confidence + clarity + speech_quality) / 3
content_score = (relevance + semantic_similarity + keyword_depth) / 3
star_score = STAR_alignment_percentage / 100

final_score = (delivery_score × 0.45) + (content_score × 0.40) + (star_score × 0.15)
normalized_final_score = CLAMP(final_score × 100, 0, 100)

Output: final_interview_score ∈ [0, 100]
```

---

## 4. Phase 2: Product Intelligence Workflow

### 4.1 Skill Catalog & Role Thresholds

```
config/skillCatalog.js:
{
  problem_solving: "Ability to solve complex problems",
  system_design: "Database and architecture design",
  communication: "Clear verbal and written communication",
  ...
}

config/roleThresholds.js:
{
  intern: { minSkillScore: 2, minConfidence: 60, minFinalScore: 50 },
  junior: { minSkillScore: 3, minConfidence: 70, minFinalScore: 60 },
  mid: { minSkillScore: 4, minConfidence: 85, minFinalScore: 75 }
}
```

### 4.2 Skill Aggregation & Trending

```
After each answer:
  skill = answer.skill
  score = answer.finalScore
  
Append to: User.performanceHistory[skill][]

Compute (every answer):
  skill_avg = AVERAGE(performanceHistory[skill][-3:])  // last 3
  trend = trend_analyzer(performanceHistory[skill][-3:])
  
Weak skills: skill_avg < roleThresholds[role].minSkillScore
```

### 4.3 Readiness Engine

```
readinessEngine.calculateReadiness({ role, skills_map, confidence, final_score }):
  
  FOR each skill IN skills_map:
    agg_score[skill] = AVERAGE(performanceHistory[skill])
    
  Check gates:
    ✓ all agg_score[skill] ≥ roleThresholds[role].minSkillScore
    ✓ confidence ≥ roleThresholds[role].minConfidence
    ✓ final_score ≥ roleThresholds[role].minFinalScore
    
  IF all gates pass:
    readiness_status = READY
  ELIF close to passing:
    readiness_status = NEEDS_WORK
    gap_analysis = { which_skills_short, by_how_much }
  ELSE:
    readiness_status = NOT_READY
    
  Return: { readiness_status, gap_analysis, weak_skills, strong_skills }
```

### 4.4 Adaptive Difficulty Engine

```
Start: difficulty = "medium"

After each answer (rolling):
  rolling_avg = AVERAGE([answer[-2].score, answer[-1].score])
  
  IF rolling_avg ≥ 75:
    difficulty = "hard"
  ELSE IF rolling_avg ≥ 50:
    difficulty = "medium"
  ELSE:
    difficulty = "easy"
    
Persist: session.currentDifficulty = difficulty
Apply: next question served at this difficulty
```

### 4.5 Follow-Up Generation (Supplemental Metadata)

```
generateFollowUpQuestion({ previousQuestion, answer, weakSkills, diff }):
  
  IF session.followUpCount ≥ MAX_FOLLOW_UPS_PER_SESSION (2):
    return null  // cap reached
    
  targetSkill = weakSkills[0] || question.primarySkill
  
  IF gradeType = NO_GRADE:
    text = "Your previous answer was not aligned. Explain the core concept..."
  ELSE IF answer_length < 20 words:
    text = "Can you expand your answer with implementation details..."
  ELSE IF answer contains reasoning words:
    text = "Good reasoning. What trade-offs would you consider..."
  ELSE:
    text = "Can you relate this to a real production scenario..."
    
  Return: {
    type: "generated_follow_up",
    generated: true,
    skill: targetSkill,
    text: text
  }
  
  Attach: questionItem.followUps.push(followUp)
  Increment: session.followUpCount += 1
```

---

## 5. Phase 3: Security & Authentication Workflow

### 5.1 User Registration & Login

#### Registration
```
POST /api/auth/register
  ↓
Controller: register
  - Validate: { name, email, password, role }
  - Call: auth.service.registerUser
    - Check: user already exists
    - Hash: password via bcrypt (pre-save hook)
    - Create: User record
  - Call: generateToken (JWT)
  - Set: res.cookie(COOKIE_NAME, token, { httpOnly, secure, sameSite })
  - Return: { message, user: sanitizeUser(user) }
```

#### Login
```
POST /api/auth/login
  ↓
Controller: login
  - Validate: { email, password }
  - Call: auth.service.validateCredentials
    - Fetch: user (with select("+password"))
    - Compare: bcrypt.compare(password, user.password)
  - Call: generateToken (JWT)
  - Set: res.cookie(COOKIE_NAME, token, { httpOnly, secure, sameSite })
  - Return: { message, user: sanitizeUser(user) }
```

### 5.2 Access Control Middleware Chain

```
Route Protection:
  app.use('/api/protected/*', protect, [ownership], [rateLimit], [thinkTime], controller)
  
protect middleware:
  - Read: req.cookies[COOKIE_NAME]
  - Verify: jwt.verify(token, JWT_SECRET)
  - Extract: user ID + role
  - Attach: req.user = { id, role }
  - Next: proceed or 401

enforceSessionOwnership middleware:
  - Read: req.user.id, req.params.sessionId
  - Fetch: session
  - Validate: session.userId === req.user.id
  - Next: proceed or 403

userRateLimit middleware:
  - Track: requests per user in last 60s
  - Check: count < threshold (10 req/min)
  - Next: proceed or 429

thinkTime middleware:
  - Read: session.lastQuestionAt
  - Calculate: elapsed = now - lastQuestionAt
  - Check: elapsed ≥ 3000ms
  - Next: proceed or 429
```

### 5.3 Centralized Error Middleware

```
app.use((err, req, res, next) => {
  console.error("[Error]", { name, message, status, path, method, timestamp })
  
  const status = err.status || err.statusCode || 500
  const message = (status === 500 && production) 
    ? "Internal Server Error" 
    : err.message
    
  res.status(status).json({
    message,
    ...(dev && { error: err.name })
  })
})
```

### 5.4 User Sanitization Pattern

```
Function: sanitizeUser(user)
  Return: {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role
  }
  
// NO password, NO hash, NO credits, NO timestamps
// Applied to ALL API responses returning users

User.js schema:
  password: {
    type: String,
    required: true,
    select: false  // Never included by default; required to explicitly .select("+password")
  }
```

---

## 6. Request Flow Examples

### Example 1: Complete Interview Session

```
1) User registers
   POST /api/auth/register
   → Saves user, returns sanitized user + JWT cookie

2) User starts interview
   POST /api/interview/start
   → Creates session with shuffled questions, returns sessionId

3) User fetches question 1
   GET /api/interview/:sessionId/question
   → Returns question 0 with difficulty

4) User submits answer 1
   POST /api/interview/:sessionId/answer { answer: "..." }
   → Grading pipeline
   → Persist answer + grade + feedback
   → Increment counter
   → Adjust difficulty for next question
   → Return score + feedback + next question

5) User fetches question 2
   GET /api/interview/:sessionId/question
   → Returns question 1 (with new difficulty)

6) User submits answer 2
   POST /api/interview/:sessionId/answer { answer: "..." }
   → Same as step 4

... repeat for all questions ...

7) User fetches summary
   GET /api/interview/:sessionId/summary
   → Aggregate all answers
   → Compute skill scores, trends, readiness
   → Return comprehensive summary
```

### Example 2: Audio Transcription + Analysis

```
POST /api/interview/transcribe (form-data)
  audio: <file>
  question: "Tell me about a recent project"
  
→ Controller: transcribeInterview
  - Extract audio file
  - Call: speechToText.transcribeAudio (ElevenLabs STT)
    → transcript + word timings
  - Call: interviewAnalysis (speech pipeline)
    → WPM, pauses, confidence, clarity, STAR
  - Call: answerQuality + semantics
    → relevance, keyword match, depth
  - Call: finalInterviewScore
    → weighted composite (0–100)
  - Return: { transcript, analysis: { delivery, content, feedback, score } }
```

---

## 7. Data Contracts & Schemas

### InterviewSession Schema

```javascript
{
  userId: ObjectId,
  status: "ASKING" | "COMPLETED",
  startedAt: Date,
  endedAt: Date,
  lastQuestionAt: Date,
  currentQuestionIndex: Number,
  currentDifficulty: "easy" | "medium" | "hard",
  followUpCount: Number,
  questions: [
    {
      _id: ObjectId,
      text: String,
      skills: [String],
      difficulty: String,
      followUps: []
    }
  ],
  answers: [
    {
      questionId: ObjectId,
      questionDifficulty: String,
      transcript: String,
      text: String,
      relevance: { label: String, confidence: Number },
      semanticScore: Number,
      aiScore: Number,
      gradeType: "NO_GRADE" | "LOW_CONFIDENCE" | "FULL",
      finalScore: Number,
      feedback: String,
      generatedFollowUp: Boolean,
      behavioralMeta: { responseTime: Number, silenceDuration: Number },
      createdAt: Date
    }
  ]
}
```

### Answer Payload (POST /answer)

```javascript
{
  score: Number (0–100),
  grade: "NO_GRADE" | "LOW_CONFIDENCE" | "FULL",
  feedback: String,
  generatedFollowUp: Object | null,
  nextQuestion: Object | null,
  currentDifficulty: String,
  sessionStatus: "ASKING" | "COMPLETED"
}
```

### Summary Payload (GET /summary)

```javascript
{
  finalInterviewScore: Number (0–100),
  readinessStatus: "READY" | "NEEDS_WORK" | "NOT_READY",
  skills: {
    skill_name: { avgScore: Number, trend: String, rank: String },
    ...
  },
  weakSkills: [String],
  strongSkills: [String],
  feedback: [String],
  recommendations: [String],
  duration: Number (seconds),
  answeredQuestionsCount: Number,
  accuracy: Number (% correct answers)
}
```

---

## 8. Key Design Principles

1. **Deterministic Grading:** ML signals inform, but don't dictate; deterministic logic makes decisions
2. **Role-Aware:** All gates, thresholds, difficulty differ by user role (Intern/Junior/Mid)
3. **Safety First:** Soft abort for abuse; centralized error handling; fail-fast on config errors
4. **Sanitization:** No sensitive fields in API responses; `sanitizeUser()` enforces this
5. **Logging:** All interview events logged structurally for audit + compliance
6. **Ownership:** Session data strictly owned by creating user; enforced at middleware level
7. **Adaptive:** Difficulty, follow-ups, and feedback all context-aware and personalized

---

## 9. Future Enhancements

- [ ] Real-time feedback during interview (WebSocket streaming)
- [ ] Multi-language support (STT + analysis)
- [ ] Interview replay + annotations
- [ ] Peer comparison + benchmarking
- [ ] AI coaching assistant (follow-up Q suggestions)
- [ ] Video interview support (+ facial expression analysis)
- [ ] Integration with ATS systems

---

**Last Updated:** February 23, 2026  
**Backend Status:** ✅ Production Ready
