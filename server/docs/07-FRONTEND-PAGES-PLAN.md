# 07: Frontend Pages Plan (Required for Full Zoom-like UX)

**Last Updated:** March 31, 2026

---

## Goal

Define the minimum frontend pages and states required to consume the current TalkSmith backend and deliver a Zoom-like interview experience.

---

## Required Pages

### 1. Authentication Page
- **Route:** `/login` and `/register`
- **Purpose:** Authenticate candidate and establish JWT cookie session.
- **Backend Integration:**
  - `POST /api/auth/register`
  - `POST /api/auth/login`

### 2. Interview Setup Page
- **Route:** `/interview/setup`
- **Purpose:** Select role and initialize interview session.
- **Backend Integration:**
  - `POST /api/sessions` (Bearer token required)
- **Output Needed:** `sessionId`, initial `state`, role metadata.

### 3. Live Interview Room Page
- **Route:** `/interview/[sessionId]`
- **Purpose:** Real-time interview room (Zoom-call style) with audio streaming and live events.
- **Responsibilities:**
  - Request mic permission.
  - Connect Socket.IO and join session with token.
  - Play AI question audio (`question_audio`).
  - Stream candidate audio chunks (`audio_chunk`).
  - Handle transcript updates (`partial_transcript`).
  - Handle evaluation events (`evaluation_result`, `latency_metric`).
  - Handle reconnect and session resume (`session_resumed`).

### 4. Interview Results Page
- **Route:** `/interview/[sessionId]/report`
- **Purpose:** Show final result summary after completion.
- **Backend Integration:**
  - `GET /api/reports/:sessionId` (Bearer token required + ownership)

### 5. Candidate History Page (Recommended)
- **Route:** `/dashboard`
- **Purpose:** Display previous sessions and quick metrics.
- **Backend Need (future):** list sessions endpoint and pagination.

---

## Cross-Page Components

### A. Session Guard
- Redirect unauthenticated users to `/login`.
- Redirect users if session ownership check fails (403).

### B. Audio Device Panel
- Mic selection, input level meter, mute/unmute.
- Fallback UI if permissions are denied.

### C. Realtime Event Timeline
- Visual stream of state changes to debug and improve UX:
  - `state_change`
  - `question_audio`
  - `partial_transcript`
  - `evaluation_result`
  - `latency_metric`
  - `session_completed`

### D. Connection Health Widget
- Socket status (`connected`, `reconnecting`, `resumed`).
- Last event sequence and timestamp for ordering diagnostics.

---

## Frontend State Machine (UI)

1. `IDLE` -> waiting to start
2. `CONNECTING` -> socket auth + join
3. `LISTENING_QUESTION` -> playing AI voice prompt
4. `RECORDING_ANSWER` -> mic active + streaming
5. `EVALUATING` -> show progress + latency
6. `NEXT_QUESTION` -> transition with updated difficulty/follow-up
7. `COMPLETED` -> route to report page

---

## Backend Contracts Already Ready

- WebSocket join auth with JWT verification and ownership checks.
- Event sequencing metadata in emitted events.
- Reconnect window and session resume behavior.
- Evaluation latency payload against 3-second target.
- Backend-only answer endpoint for non-frontend validation.

---

## Frontend Acceptance Criteria

- Candidate can complete one full interview without page reload.
- Reconnect within 30 seconds resumes active session.
- Transcript updates render in near real-time.
- Evaluation response appears with latency metadata.
- Completion transitions automatically to report page.
