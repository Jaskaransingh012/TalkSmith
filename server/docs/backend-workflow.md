# Backend Workflow (Server Folder)

This document explains how the backend in `Mockr/server` works end-to-end: folder responsibilities, API flow, and scoring pipeline.

## 1) High-Level Runtime Flow

1. `src/server.js`
   - Loads environment variables.
   - Connects MongoDB using `src/config/db.js`.
   - Starts Express app from `src/app.js` on `PORT` (default `8080`).

2. `src/app.js`
   - Registers JSON parser and API safety middleware.
   - Mounts routes:
     - `/api/users`
     - `/api/interview`
     - `/api/interview/session`
     - alias `/api/interview` for session routes (`/start`, `/:sessionId/question`).
   - Exposes health check `/` and JSON 404 handler.

3. Requests go through:
   - `routes/*` → `controllers/*` → `services/*` → `src/models/*` (MongoDB).

---

## 2) Folder-by-Folder Responsibilities

## `src/`

- `src/server.js`: process startup and port binding.
- `src/app.js`: Express middleware, route mounting, health route, 404.
- `src/config/db.js`: MongoDB connection via Mongoose.
- `src/models/User.js`: user schema (name, email, prep level, credits).
- `src/models/InterviewSession.js`: interview session schema:
  - question state (`status`, `currentQuestionIndex`, `questions`)
  - answers with grading fields (`relevance`, `semanticScore`, `aiScore`, `gradeType`, etc.)
  - timing (`startedAt`, `lastQuestionAt`, `endedAt`).

## `routes/`

- `user.routes.js`
  - `POST /register`
  - `GET /`
  - `POST /test`
- `interview.routes.js`
  - `POST /transcribe` (multipart audio upload via multer)
- `interviewSession.routes.js`
  - `POST /start`
  - `GET /:sessionId/question`
  - `POST /:sessionId/answer` (protected by think-time middleware)
  - `GET /:sessionId/summary`

## `controllers/`

- `user.controller.js`: user registration, list users, create test user.
- `interview.controller.js`: audio transcription + speech/content evaluation flow.
- `interviewSession.controller.js`: session lifecycle (start, ask, answer, summary) and grading decisions.

## `middlewares/`

- `thinkTime.middleware.js`
  - Enforces minimum delay (`3000ms`) between serving a question and accepting an answer.
  - Returns `429` if answer is submitted too quickly.

## `services/`

Core orchestration services:

- Session and question lifecycle:
  - `interviewSession.service.js` (`createInterviewSession`, `getCurrentQuestion`)
  - `interviewSummary.service.js` (session-level summary generation)

- Question generation:
  - `interviewBlueprint.service.js`
  - `questionGenerator.service.js`
  - `questionBank.js`

- Relevance and content scoring:
  - `hfRelevance.service.js` (NLI-style relevance label + confidence)
  - `hfScoring.service.js` (semantic similarity + score)
  - `aiScoring.service.js` (keyword/heuristic scoring + feedback)
  - `semanticRelevance.service.js` and `semanticAnswerAnalysis.service.js`
  - `answerQuality.service.js` and `answerFeedback.service.js`

- Speech and delivery analysis:
  - `speechToText.service.js` (ElevenLabs STT)
  - `speechMetrics.service.js` (WPM, fillers, pauses)
  - `confidenceEngine.service.js`
  - `clarityStructureEngine.service.js`
  - `speechTrendEngine.service.js`
  - `starAnalysis.service.js`
  - `speechFeedback.service.js`

- Final aggregation:
  - `finalInterviewScore.service.js` (weighted composite score)
  - `interviewAnalysis.service.js` (delivery pipeline coordinator)

## `ai/`

- Experimental / modular ESM-style AI helpers:
  - `relevance.js`
  - `scoring.js`
  - `agreement.js`
- These represent a model-centric flow (init model → infer relevance/score → apply agreement policy).
- Current production API routes primarily use `services/*` CommonJS modules.

## `utils/`

- Shared static/question support files:
  - `interviewQuestions.js` (focus-based question sets)
  - `questionKeywords.js` (keyword mapping)
  - `conceptAnchors.js`, `math.util.js`.

## `uploads/`

- Temporary storage for uploaded interview audio via multer.
- Files are cleaned up in controller `finally` blocks after processing.

## `docs/`

- Project documentation for backend evolution and behavior.

---

## 3) Workflow A: Session-Based Interview API

### A1. Start session

`POST /api/interview/start`

1. `interviewSession.controller.startInterview` validates config.
2. Picks question set from `utils/interviewQuestions.js`.
3. Creates `InterviewSession` record with `status: ASKING`.
4. Returns `sessionId`.

### A2. Fetch current question

`GET /api/interview/:sessionId/question`

1. Controller validates `sessionId`.
2. Calls `interviewSession.service.getCurrentQuestion`.
3. Service reads `currentQuestionIndex`, returns current question.
4. Updates `lastQuestionAt` timestamp.

### A3. Submit answer

`POST /api/interview/:sessionId/answer`

1. `thinkTime.middleware` checks minimum think-time.
2. Controller validates answer and session state.
3. Relevance stage:
   - `checkRelevance` from `hfRelevance.service` gives label/confidence.
4. Semantic stage:
   - `scoreAnswer` from `hfScoring.service` computes similarity/semantic score.
5. Grading policy decides:
   - `NO_GRADE`, `LOW_CONFIDENCE`, or `FULL`.
6. If `FULL`, `aiScoring.service.scoreAnswerWithAI` adds correctness/clarity/communication feedback.
7. Answer payload is persisted in `InterviewSession.answers[]`.
8. Increments `currentQuestionIndex`; marks session `COMPLETED` when finished.

### A4. Session summary

`GET /api/interview/:sessionId/summary`

1. Calls `generateInterviewSummary`.
2. Computes answered count, duration, and feedback blocks by grade type.
3. Returns final summary JSON.

---

## 4) Workflow B: Audio Transcription + Deep Analysis API

`POST /api/interview/transcribe` with audio file + `question`

1. `multer` stores audio in `uploads/`.
2. `interview.controller.transcribeInterview` validates payload.
3. `speechToText.service.transcribeAudio` sends audio to ElevenLabs STT.
4. Delivery analysis pipeline (`interviewAnalysis.service`):
   - speech metrics
   - confidence
   - clarity/structure
   - trend
   - STAR detection
   - delivery feedback
5. Content analysis pipeline:
   - `answerQuality.service.answerQualityAnalysis`
   - `answerFeedback.service.generateAnswerFeedback`
6. Final aggregate score:
   - `finalInterviewScore.service.computeFinalInterviewScore`
7. Returns transcript + structured analysis JSON.
8. Uploaded audio file is deleted in `finally` cleanup.

---

## 5) Data and Scoring Contract (Current)

- Relevance output: label (`CONTRADICTION`/`NEUTRAL`/etc.) + confidence.
- Semantic output: similarity + semantic score.
- Grade policy:
  - `NO_GRADE` for contradiction/very low similarity.
  - `LOW_CONFIDENCE` when relevance uncertainty is high.
  - `FULL` when relevance and confidence meet thresholds.
- `FULL` answers can receive AI subscores + feedback.
- Delivery/content/STAR feed into final interview score (0–100 style output in analysis API).

---

## 6) Notes and Architecture Direction

- Backend currently mixes two patterns:
  - Stable CommonJS runtime (`services/*`, used by routes/controllers).
  - ESM-style AI experimental modules (`ai/*`).
- Request handling is production-oriented around `controllers + services + models`.
- `docs/` is the right place for architecture and scoring policy docs like this file.
