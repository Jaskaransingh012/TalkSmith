# TalkSmith 🎤🤖  
**Enterprise-Grade AI-Powered Interview Evaluation Platform**

TalkSmith is an intelligent interview analysis system that evaluates **spoken interview answers** through deterministic grading, behavioral analysis, skill aggregation, and adaptive difficulty progression. It combines **speech-to-text, delivery metrics, semantic relevance, content quality assessment, and role-based readiness evaluation** to produce a comprehensive interview score (0–100) with actionable feedback and skill trend analysis.

Beyond basic speech transcription, TalkSmith analyzes **how candidates speak**, **what they say**, **their skill coverage**, and **their interview readiness** — replicating how enterprise interviewers assess candidates at scale.

---

## 🎯 Platform Overview

**TalkSmith** is organized into three implementation phases:

1. **Phase 1: Core Evaluation** — Speech analysis + answer grading + STAR method detection ✅
2. **Phase 2: Product Intelligence** — Skill catalog, role thresholds, readiness engine, trend analysis, confidence refinement ✅
3. **Phase 3: Security & Scale** — JWT auth, ownership enforcement, rate limiting, role-based access, abort safety gates ✅

---

## ✨ Phase 1: Core Evaluation Features

### 🎙 Audio → Text (Speech-to-Text)
- **Integration:** ElevenLabs STT API with word-level timestamps
- **Output:** Clean transcript + word timing data (for pause detection, WPM calculation)
- **Contract:** Standardized `transcript` field across API surfaces
- **Resilience:** Handles audio up to 50 MB

### 🗣 Delivery & Speech Metrics
Analyzes *how you speak*:
- **Speaking Rate:** WPM (words per minute) with trend analysis over session
- **Silence & Hesitation:** Long pause detection, silence ratio, filler word usage
- **Confidence Scoring:** Start/finish confidence, hesitation patterns, momentum detection
- **Clarity & Structure:** Answer coherence, logical flow, structured vs rambling detection
- **Speech Trends:** Performance trajectory across multiple questions
- **Behavioral Metadata:** Response time per question, silence duration, nervous signature signals

### ⭐ STAR Method Detection & Structure Analysis
Automatically evaluates answer framework:
- **Situation:** Context establishment quality
- **Task:** Task definition and scope clarity
- **Action:** Concrete steps and decision documentation
- **Result:** Outcome metrics and learning extraction

Categorizes answers as: **strong STAR** (80%+), **partial structure** (50-79%), or **rambling** (<50%).

### 🧠 Answer Quality & Semantic Analysis
Analyzes *what you say*:
- **Relevance Classification:** HuggingFace NLI (Neutral/Entailment/Contradiction with %confidence)
- **Semantic Similarity:** MNLI-style scoring (0–1 scale with alignment percentile)
- **Content Depth:** Keyword coverage (target vs present), examples, specificity measure
- **Keyword Matching:** Question-answer alignment score
- **Vagueness Detection:** Automatic penalty for generic/incomplete answers

### 🧾 Feedback Generation
- **Multi-Channel Feedback:**
  - Delivery feedback (pace, confidence, clarity, structure recommendations)
  - Content feedback (relevance, depth, keyword gaps, example suggestions)
  - STAR methodology feedback (framework adherence score)
  - Improvement suggestions (specific, actionable coaching tips)
- **Tone:** Interview-coach friendly, encouraging, growth-focused

### 📊 Deterministic Grading Policy
Converts ML signals into production-safe grades – **no arbitrary ML scores exposed to users**.

### 🎯 Final Interview Score (0–100)
Weighted composite: 45% Delivery + 40% Content + 15% Structure

---

## 🚀 Phase 2: Product Intelligence Features

### 💼 Skill Catalog & Taxonomy
- ~20 core competencies + role-specific skill requirements
- **Readiness gates:** Role-differentiated thresholds (Intern/Junior/Mid)
- **Follow-up generation:** Max 2 per session, contextual + skill-targeted
- **Weak skill detection:** Auto-flagged below threshold

### 📈 Readiness Engine
Role-aware interview readiness with:
- Hard gates (non-negotiable thresholds)
- Confidence safeguards
- Status: READY / NEEDS_WORK / NOT_READY
- Gap analysis (which skills below threshold, by how much)

### 🔄 Skill Aggregation & Trending
- Rolling performance history per skill
- Trend detection (improvement/decline over 3+ sessions)
- Fairness guards for sparse data (<3 samples)
- Strength highlights + weak skill identification

### 🎲 Adaptive Difficulty Engine
- Start: Medium baseline
- Adjust: Up on strong answers, down on weak answers
- Persistence: Difficulty choice stored for consistency
- Rolling average: Quality score influences next question

### 📊 Confidence Calibration
- Initial: Based on first 3 questions
- Refinement: Adjusted based on delivery metrics vs ML signals
- Guard: Prevents inflated scores in low-data scenarios
- Final: Balanced, conservative score in summary

---

## 🔐 Phase 3: Security & Authentication Features

### 🔑 JWT-Based Authentication
- **HttpOnly Cookies:** Secure token storage (no XSS exposure)
- **RBAC:** Intern / Junior / Mid roles with granular permissions
- **Expiry:** 7-day session lifetime with auto-refresh
- **Fail-Fast:** Missing `JWT_SECRET` causes boot failure

### 👤 User Management
- **Normalized Email:** Lowercase, trimmed storage
- **Password Security:** bcrypt (12 rounds) + pre-save hashing
- **Safe Responses:** `sanitizeUser()` helper (no password fields exposed)
- **Role Assignment:** Users get role tier during registration

### 🚪 Access Control Middleware
- **`protect`:** JWT validation; returns 401 if invalid
- **`enforceSessionOwnership`:** Users access only their sessions; 403 if violation
- **`userRateLimit`:** Per-user rate limiting (10 req/min default)
- **`thinkTime`:** Minimum 3-second delay between question and answer

### ⚠️ Error Handling & Safety
- **Centralized middleware:** Catches all errors; no prod stack traces
- **Consistent JSON:** All errors return `{ message, [optional error name] }`
- **Abuse detection:** Soft abort for flagged sessions (403 response)
- **Input validation:** Request body caps (1 MB) + transcript limits

### 📋 Audit Logging
- **Structured JSON events:** Interview lifecycle + behavioral tracking
- **Compliance-ready:** Supports audit trails for security reviews
- **Event metadata:** User ID, session ID, timestamp, behavioral signals

---

## 🏗️ Architecture & Directory Structure

```
TalkSmith/
├── server/                              # Express.js backend (production)
│   ├── src/
│   │   ├── server.js                   # Node.js entry point
│   │   ├── app.js                      # Express bootstrap + middleware
│   │   ├── config/
│   │   │   ├── db.js                   # MongoDB connection
│   │   │   ├── jwtConfig.js            # JWT secret + expiry
│   │   │   ├── skillCatalog.js         # Skill taxonomy
│   │   │   └── roleThresholds.js       # Role-based requirements
│   │   └── models/
│   │       ├── User.js                 # User schema + hashing
│   │       ├── InterviewSession.js     # Session + answers
│   │       └── Question.js             # Questions + skills
│   │
│   ├── controllers/
│   │   ├── auth.controller.js          # Register/Login/Logout
│   │   ├── user.controller.js          # User CRUD (sanitized)
│   │   ├── interview.controller.js     # Transcription + analysis
│   │   └── interviewSession.controller.js # Session lifecycle + grading
│   │
│   ├── routes/
│   │   ├── auth.routes.js              # /api/auth/*
│   │   ├── user.routes.js              # /api/users/*
│   │   ├── interview.routes.js         # /api/interview/transcribe
│   │   └── interviewSession.routes.js  # /api/interview/session/*
│   │
│   ├── middlewares/
│   │   ├── auth.middleware.js          # JWT verification
│   │   ├── ownership.middleware.js     # Session ownership
│   │   ├── userRateLimit.middleware.js # Per-user rate limit
│   │   ├── rateLimit.middleware.js     # Per-route rate limit
│   │   └── thinkTime.middleware.js     # Min 3s question→answer
│   │
│   ├── services/
│   │   ├── Auth/Session: auth.service.js, interviewSession.service.js, interviewSummary.service.js
│   │   ├── Questions: questionGenerator.service.js, followUpGenerator.service.js
│   │   ├── Speech: speechToText.service.js, speechMetrics.service.js, confidenceEngine.service.js
│   │   ├── Content: hfRelevance.service.js, hfScoring.service.js, answerQuality.service.js
│   │   ├── Intelligence: skillAggregator.js, readinessEngine.js, trendAnalyzer.js, difficultyEngine.js
│   │   └── Logging: logger.service.js (JSON events)
│   │
│   ├── utils/
│   │   ├── sanitizeUser.js            # Safe response helper
│   │   ├── skillValidator.js          # Skill validation
│   │   └── (Other utilities)
│   │
│   ├── docs/
│   │   ├── backend-workflow.md         # Complete API flow
│   │   ├── evaluation-roadmap.md       # Feature status
│   │   └── API-reference.md            # Endpoint specs
│   │
│   ├── uploads/                        # Temp audio storage
│   ├── package.json
│   └── .env
│
├── frontend/                            # Next.js frontend (App Router)
│   ├── app/
│   │   ├── (components)/               # App-level providers/layout helpers
│   │   ├── (pages)/                    # Route groups and page compositions
│   │   ├── api/                        # Next.js route handlers (frontend-facing)
│   │   ├── globals.css                 # Global styles
│   │   ├── layout.tsx                  # Root layout (providers, navbar, route loader)
│   │   └── page.tsx                    # Landing page
│   │
│   ├── components/
│   │   ├── interview/                  # Interview UI (AI panel, question panel, utility bar)
│   │   ├── profile/                    # Profile page components
│   │   ├── ui/                         # Reusable primitives/effects (gravity, visuals)
│   │   ├── lightswind/                 # Timeline/visual presentation components
│   │   ├── css/                        # Component-scoped style assets
│   │   ├── Navbar.tsx                  # Top navigation + auth controls
│   │   ├── RouteLoader.tsx             # Route transition loader
│   │   └── CreativeLabSection.tsx      # Interactive physics-driven showcase section
│   │
│   ├── context/                        # React context providers/state containers
│   ├── hooks/                          # Custom hooks (profile, mobile, toast)
│   ├── types/                          # Shared frontend type contracts
│   ├── config/                         # Frontend runtime config (db, constants)
│   ├── lib/                            # Utilities/helpers
│   ├── public/                         # Static assets
│   ├── middleware.ts                   # Next middleware/proxy entry
│   ├── package.json                    # Frontend dependencies/scripts
│   └── README.md                       # Frontend setup and troubleshooting guide
└── README.md                            # This file
```

---

## 🔄 Complete Request Flow

### Session-Based Interview (Recommended)

1. **Register/Login** → `POST /api/auth/register` | `POST /api/auth/login`
   - Returns: JWT in httpOnly cookie + sanitized user

2. **Start Session** → `POST /api/interview/start`
   - Creates session with shuffled questions
   - Returns: `sessionId`

3. **Fetch Question** → `GET /api/interview/:sessionId/question`
   - Returns: Current question + difficulty

4. **Submit Answer** → `POST /api/interview/:sessionId/answer`
   - Enforces think-time (3s min)
   - Evaluates: relevance, similarity, grading policy, quality, speech metrics
   - Generates contextual follow-up (max 2/session)
   - Persists answer + grade + feedback
   - Returns: Score, grade, feedback, next question

5. **Get Summary** → `GET /api/interview/:sessionId/summary`
   - Final score (0–100) + skill aggregation + readiness (READY/NEEDS_WORK/NOT_READY)
   - Recommendations + performance breakdown

---

## 📊 Scoring Pipeline

### Deterministic Grading
```
HF NLI Output → Decision Tree → Grade (NO_GRADE / LOW_CONFIDENCE / FULL)
```
No arbitrary ML scores in responses; deterministic grades only.

### Final Score Calculation
```
final_score = (delivery × 0.45) + (content × 0.40) + (structure × 0.15)
```

### Role-Based Readiness
```
Per-skill aggregation → Role-specific gates → Status (READY/NEEDS_WORK/NOT_READY)
```

---

## 🛡️ Security Features

| Feature | Implementation |
|---------|-----------------|
| **Password** | bcrypt (12 rounds) + `select: false` |
| **Auth** | JWT httpOnly cookies (7-day expiry) |
| **Access** | Ownership middleware + role checks |
| **Rate Limit** | Per-user (10 req/min) + per-route |
| **Error** | Centralized middleware; no prod traces |
| **Input** | Body caps (1 MB) + transcript limits |
| **Sanitization** | `sanitizeUser()` removes sensitive fields |
| **Abuse** | Session flagging + soft abort |
| **Logging** | Structured JSON events |
| **Headers** | Helmet.js (CSP, X-Frame, HSTS) |

---

## 🚀 Setup & Deployment

### Prerequisites
- Node.js 18+
- MongoDB 5.0+
- ElevenLabs API key
- HuggingFace API access

### Local Setup

```bash
# Backend
cd server
npm install
cp .env.example .env
# Edit .env with credentials
npm start
```

```bash
# Frontend
cd frontend
npm install
npm run dev
```

### Environment Variables

```env
PORT=8080
NODE_ENV=production
MONGODB_URI=mongodb://localhost:27017/talksmith
JWT_SECRET=your_secret_key_here
JWT_EXPIRES_IN=7d
ELEVENLABS_API_KEY=your_key
HUGGINGFACE_API_KEY=your_key
ENABLE_ADAPTIVE_DIFFICULTY=true
ENABLE_SKILL_TRACKING=true
ENABLE_READINESS_EVAL=true
```

### Docker

```bash
docker build -t talksmith-server .
docker run -p 8080:8080 --env-file .env talksmith-server
```

---

## 📚 Documentation

- [Backend Workflow](./server/docs/backend-workflow.md) — Complete API & architecture
- [Frontend Guide](./frontend/README.md) — Frontend setup, environment behavior, and runtime troubleshooting
- [Evaluation Roadmap](./server/docs/evaluation-roadmap.md) — Feature status
- [API Reference](./server/docs/API-reference.md) — Detailed specs
- [Deployment Guide](./server/docs/DEPLOYMENT.md) — Docker & cloud

---

## 🎯 Feature Completeness

### Phase 1: Core Evaluation ✅
- [x] Speech-to-text + metrics + confidence + clarity + STAR
- [x] Answer quality + semantic relevance
- [x] Deterministic grading policy
- [x] Final score (0–100) + feedback

### Phase 2: Product Intelligence ✅
- [x] Skill catalog + readiness engine
- [x] Skill aggregation + trending
- [x] Adaptive difficulty + confidence calibration
- [x] Follow-up generation + weak skill detection

### Phase 3: Security & Auth ✅
- [x] JWT auth + RBAC + ownership + rate limits
- [x] User sanitization + error middleware
- [x] Audit logging + abuse detection

---

## 🤝 Contributing

1. Create feature branch from `workbyAbhiraj`
2. Make changes with clear commit messages
3. Push to branch
4. Create PR to `main` (requires code review)
5. Documentation updates: push directly to `main` after review

---

## 📝 License

MIT License — See [LICENSE](./LICENSE) file for details.

---

## 🔗 Links

- **GitHub:** https://github.com/Jaskaransingh012/TalkSmith
- **Issues:** [GitHub Issues](https://github.com/Jaskaransingh012/TalkSmith/issues)
- **PRs:** [GitHub PRs](https://github.com/Jaskaransingh012/TalkSmith/pulls)

---

**Last Updated:** February 24, 2026 | **Status:** ✅ Production Ready 🚀

