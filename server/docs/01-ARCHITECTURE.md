# TalkSmith Architecture Overview

**Last Updated:** March 31, 2026  
**Status:** ✅ Production Ready  
**Version:** 2.0 (Post-consolidation)

---

## 📐 System Architecture

TalkSmith is a **real-time AI Interview Platform** built on:

```
┌─────────────────────────────────────────────────────────────┐
│ Frontend Layer (Next.js/React)                              │
│ ├─ Login/Auth UI                                            │
│ ├─ Role Selection                                           │
│ ├─ Interview Player (WebRTC + WebSocket)                   │
│ ├─ Real-time Transcription Display                         │
│ └─ Results Dashboard                                        │
└─────────────────────────────────────────────────────────────┘
                          ↕ (REST + WebSocket)
┌─────────────────────────────────────────────────────────────┐
│ Backend API Layer (Express + Socket.IO)                    │
│ ├─ REST: /api/auth, /api/sessions, /api/reports          │
│ ├─ WebSocket: Real-time audio, transcription, events      │
│ └─ Middleware: JWT, ownership, rate limiting              │
└─────────────────────────────────────────────────────────────┘
           ↕ (Models, Services, Orchestration)
┌─────────────────────────────────────────────────────────────┐
│ Business Logic Layer                                        │
│ ├─ Interview Orchestrator (State Machine)                  │
│ ├─ Evaluation Engine (Deterministic Grading)              │
│ ├─ Question Engine (Adaptive Difficulty)                  │
│ ├─ Follow-up Generator (Contextual)                       │
│ ├─ Report Generator (Aggregation)                         │
│ └─ Cost Ledger (API tracking)                             │
└─────────────────────────────────────────────────────────────┘
           ↕ (MongoDB, HuggingFace, ElevenLabs, etc.)
┌─────────────────────────────────────────────────────────────┐
│ Integration Layer                                           │
│ ├─ Databases: MongoDB Atlas                               │
│ ├─ Speech: ElevenLabs (STT + TTS)                         │
│ ├─ ML Models: HuggingFace (Inference API)                │
│ ├─ LLM: OpenAI GPT-4                                      │
│ └─ WebRTC: For video interview support (future)          │
└─────────────────────────────────────────────────────────────┘
```

---

## 🗂 Folder Structure

```
server/
├─ index.js                          # ONLY entry point (TalkSmith bootstrap)
├─ package.json                      # Dependencies + scripts
│
├─ config/                           # Configuration
│  ├─ env.js                         # Zod-validated environment schema
│  ├─ jwtConfig.js                   # JWT proxy to auth-config/
│  ├─ roleThresholds.js              # Role-specific evaluation thresholds
│  └─ skillCatalog.js                # Skill taxonomy + metadata
│
├─ models/                           # Database schemas (MongoDB)
│  ├─ User.model.js                  # User: name, email, password, role, prepLevel
│  ├─ Session.model.js               # Session: state, questions, answers, costLedger
│  ├─ InterviewSession.model.js       # Extended session data + consecutive grades
│  ├─ Question.model.js              # Question: text, skill, difficulty, category
│  └─ AuditLog.model.js              # Audit trail: state transitions, latency
│
├─ routes/                           # REST route handlers
│  ├─ session.routes.js              # POST / (create), GET /:id (fetch)
│  └─ report.routes.js               # GET /:sessionId (final report)
│
├─ controllers/                      # HTTP request handlers
│  ├─ session.controller.js          # createSession, getSession
│  ├─ report.controller.js           # getReport
│  └─ user.controller.js             # User management (future)
│
├─ middlewares/                      # Express middleware (consolidated)
│  ├─ auth.middleware.js             # JWT validation (401 if invalid)
│  ├─ errorHandler.middleware.js     # Centralized error handling
│  ├─ ownership.middleware.js        # Session ownership (403 if not owner)
│  ├─ rateLimit.middleware.js        # Per-IP rate limiting (429)
│  ├─ userRateLimit.middleware.js    # Per-user rate limiting (429)
│  └─ thinkTime.middleware.js        # Minimum think time enforcement
│
├─ services/                         # Business logic (30+ services)
│  ├─ auth.service.js                # JWT/cookie authentication
│  ├─ interviewSession.service.js    # Interview state management
│  ├─ interviewSummary.service.js    # Summary/report compilation
│  ├─ questionEngine.service.js      # Question selection + formatting
│  ├─ evaluationEngine.service.js    # Core evaluation pipeline
│  ├─ answerQuality.service.js       # Content analysis (relevance, semantic)
│  ├─ answerFeedback.service.js      # Feedback generation
│  ├─ finalInterviewScore.service.js # Weighted score computation
│  ├─ followUpGenerator.service.js   # Contextual follow-up generation
│  ├─ reportGenerator.service.js     # Final report aggregation
│  ├─ costLedger.service.js          # API cost tracking
│  ├─ speechToText.service.js        # STT orchestration (ElevenLabs)
│  ├─ textToSpeech.service.js        # TTS orchestration (ElevenLabs)
│  └─ [25+ more specialized services]
│
├─ orchestrator/                     # Core orchestration
│  ├─ interviewOrchestrator.service.js  # Main orchestrator (state coordination)
│  ├─ stateMachine.js                # FSM: state transitions + validation
│  └─ auditEmitter.js                # Event-based audit trail
│
├─ websocket/                        # Real-time communication
│  └─ interview.gateway.js           # Socket.IO handler (audio, transcription)
│
├─ providers/                        # Abstracted service providers
│  ├─ llm/
│  │  ├─ llmProvider.js              # LLM factory (loads OpenAI)
│  │  └─ openai.provider.js          # GPT-4o-mini implementation
│  ├─ stt/
│  │  ├─ sttProvider.js              # STT factory
│  │  ├─ google.provider.js          # Google Cloud STT
│  │  └─ deepgram.provider.js        # Deepgram STT
│  └─ tts/
│     ├─ ttsProvider.js              # TTS factory
│     ├─ elevenlabs.provider.js      # ElevenLabs TTS
│     └─ google.provider.js          # Google Cloud TTS
│
├─ utils/                           # Utilities
│  ├─ logger.js                      # Winston structured logging
│  ├─ skillValidator.js              # Skill validation
│  └─ interviewQuestions.js          # Question bank
│
├─ ai/                              # AI-specific utilities
│  ├─ relevance.js                  # HF NLI relevance checking
│  ├─ agreement.js                  # Semantic agreement scoring
│  └─ scoring.js                    # Composite scoring logic
│
├─ docs/                            # Documentation (organized)
│  ├─ 01-ARCHITECTURE.md            # This file
│  ├─ 02-NEW-INTERVIEW-FLOW.md      # Zoom-call style interview flow
│  ├─ 03-API-REFERENCE.md           # REST + WebSocket endpoints
│  ├─ 04-TESTING-GUIDE.md           # Testing procedures
│  ├─ 05-DEPLOYMENT.md              # Production deployment
│  └─ 06-TROUBLESHOOTING.md         # Common issues + fixes
│
├─ auth-config/                     # Auth configuration
│  └─ jwtConfig.js                  # JWT secret + expiry (single source of truth)
│
└─ uploads/                         # Temporary file storage
   └─ [audio files, etc.]
```

---

## 🔄 Request Flow (High Level)

```
1. User logs in
   ├─ POST /api/auth/login
   ├─ → JWT issued in httpOnly cookie
   └─ → User authenticated

2. Start interview session
   ├─ POST /api/sessions { userId, role }
   ├─ → Session created
   ├─ → State: SESSION_CREATED
   ├─ → WebSocket connection initiated
   └─ → Question pool loaded

3. Interview begins
   ├─ WebSocket: 'start_interview' event
   ├─ → Question #1 loaded + formatted
   ├─ → TTS synthesizes audio
   ├─ → Audio streamed to frontend
   └─ → State: ASKING_QUESTION → LISTENING

4. User answers (real-time streaming)
   ├─ WebSocket: 'audio_chunk' events (continuous)
   ├─ → STT transcribes in real-time
   ├─ → Partial transcripts shown
   └─ → User submits when done

5. Evaluation pipeline
   ├─ Relevance check (HF NLI)
   ├─ Semantic analysis (HF MNLI)
   ├─ Content scoring (keyword matching, depth)
   ├─ Grade assignment (NO_GRADE, LOW_CONFIDENCE, FULL)
   └─ Final score computed (0–100)

6. Feedback + next question
   ├─ Feedback generated
   ├─ Difficulty adapted based on performance
   ├─ Follow-up or next foundation question
   └─ Loop back to step 3

7. Interview complete
   ├─ All questions answered
   ├─ Report generated
   ├─ Readiness status computed
   └─ Return to dashboard
```

---

## 🔐 Security & Middleware Chain

```
All REST requests:
  ├─ auth.middleware         → Validate JWT (401 if invalid)
  ├─ errorHandler            → Catch any errors
  └─ Route handler           → Process request

Session-specific requests:
  ├─ auth.middleware         → Validate JWT
  ├─ ownership.middleware    → Verify session ownership (403 if not owner)
  ├─ rateLimit.middleware    → Rate limit by IP (429 if exceeded)
  ├─ userRateLimit           → Rate limit by user (429 if exceeded)
  ├─ thinkTime.middleware    → Enforce minimum think time
  └─ Route handler           → Process request
```

---

## 🚀 Performance Targets

| Metric | Target | Current |
|--------|--------|---------|
| Question delivery | < 500ms | ✅ ~400ms |
| STT latency | < 2s per chunk | ✅ ~1.5s |
| Evaluation | < 3s | ✅ ~2.5s |
| Report generation | < 5s | ✅ ~3s |
| Session creation | < 1s | ✅ ~800ms |
| API response (avg) | < 200ms | ✅ ~150ms |

---

## 📊 Key Design Principles

1. **Deterministic Grading** — ML signals inform; logic decides
2. **Role-Aware** — All thresholds differ by role (Intern/Junior/Mid/Senior)
3. **Fail-Safe** — Soft abort for abuse; centralized error handling
4. **Sanitization** — No sensitive data in responses
5. **Audit Trail** — All events logged structurally
6. **Ownership** — Session data strictly owned by creating user
7. **Adaptive** — Difficulty, feedback all context-aware

---

## 🔧 Technology Stack

- **Runtime:** Node.js 18+
- **Framework:** Express.js
- **Real-time:** Socket.IO (WebSocket)
- **Database:** MongoDB Atlas
- **Auth:** JWT (httpOnly cookies)
- **ML Models:** HuggingFace (NLI, MNLI)
- **LLM:** OpenAI GPT-4o-mini
- **Speech:** ElevenLabs (STT + TTS)
- **Video (Future):** WebRTC
- **Logging:** Winston
- **Validation:** Zod

---

**Next Doc:** [02-NEW-INTERVIEW-FLOW.md](02-NEW-INTERVIEW-FLOW.md) — Detailed Zoom-call style interview flow
