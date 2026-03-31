# 02: New Interview Flow — Zoom-Call Style

**Last Updated:** March 31, 2026  
**Status:** Ready for Implementation  
**Context:** Real-time, low-latency, adaptive interview experience

---

## 🎥 Overview: Zoom-Call Style Interview

The new interview flow replicates a **live HR interview call**:

```
┌─────────────────────────────────────────────────────────────┐
│ 1. WELCOME PHASE (5s)                                       │
│ ├─ AI greets user                                           │
│ ├─ Role confirmation displayed                             │
│ └─ "Starting in 3... 2... 1..."                            │
├─────────────────────────────────────────────────────────────┤
│ 2. INTRODUCTION PHASE (30-45s)                              │
│ ├─ AI asks: "Tell me about yourself"                       │
│ ├─ User answers (free-form, 30-45 seconds)                 │
│ ├─ Real-time transcription shown                           │
│ └─ Introduction scored (not counted in final score)        │
├─────────────────────────────────────────────────────────────┤
│ 3. CONCEPT QUESTIONS PHASE (3-5 minutes)                   │
│ ├─ 6 medium-to-hard conceptual questions                   │
│ ├─ Per question: 60-120 seconds to answer                  │
│ ├─ Real-time feedback:                                     │
│ │  ├─ Transcription (partial + final)                      │
│ │  ├─ Confidence score (0-100%)                            │
│ │  ├─ Relevance indicator (on-topic/off-topic)            │
│ │  └─ Clarity visual (smooth/stuttering/pauses)           │
│ ├─ Auto-grade after speech ends                            │
│ ├─ Follow-up if needed (context-aware)                     │
│ ├─ Difficulty adapted based on performance                 │
│ └─ Move to next question                                   │
├─────────────────────────────────────────────────────────────┤
│ 4. RESULTS PHASE (< 2s)                                    │
│ ├─ Final score (0-100)                                     │
│ ├─ Readiness status (READY / NEEDS_WORK / NOT_READY)      │
│ ├─ Weak skills identified                                  │
│ ├─ Strong skills highlighted                               │
│ └─ Recommendations provided                                │
└─────────────────────────────────────────────────────────────┘
```

---

## 🎤 Phase Breakdown

### Phase 1: Welcome (5s)
**What Happens:**
```
AI (TTS): "Hi John! I'm your TalkSmith AI interviewer. 
           I see you're applying for a Junior Software Engineer role.
           Let's get started. Tell me about yourself!"

Frontend: Displays 3-second countdown
User: Hears audio, can be ready to speak
```

**Backend Implementation:**
- ✅ TTS calls ElevenLabs with greeting
- ✅ Role fetched from session
- ✅ State: WELCOME_SHOWN
- ✅ FSM transition → INTRODUCTION_PHASE

---

### Phase 2: Introduction (30-45s)
**What Happens:**
```
AI (TTS): "Tell me about yourself, your background, and why 
           you're interested in this role. You have 45 seconds."

User speaks...
Frontend displays:
├─ Live transcription
├─ Word count / time remaining
├─ "Recording..." indicator
└─ Submit button (or auto-submit at 45s)

Backend:
├─ STT streaming (real-time transcription)
├─ Detects when user finishes (silence > 2s)
├─ Scores introduction (not in final score)
├─ Logs introduction for context
└─ Transitions to CONCEPT_QUESTIONS phase
```

**Scoring (Introduction):**
- ✅ WPM (words per minute)
- ✅ Pauses / hesitation
- ✅ Clarity score
- ⚠️ NOT counted in final readiness score (context-building only)

---

### Phase 3: Concept Questions (6 questions, 60-120s each)
**What Happens:**
```
Question 1:
AI (TTS): "Design a URL shortener like Bit.ly. 
           How would you approach this problem?"

Frontend displays:
├─ Question text
├─ "Time remaining: 2:00"
├─ Live transcription (real-time)
├─ Confidence score (updates live)
├─ Relevance indicator (✅ On-topic / ⚠️ Off-topic)
├─ Clarity visualization (smooth waveform)
└─ "Stop recording" button

User speaks answers...
Backend:
├─ STT transcribes in real-time
├─ Sends partial transcripts to frontend every 200ms
├─ Monitors for relevance in real-time
├─ Tracks:
│  ├─ WPM (speaking rate)
│  ├─ Pauses (long silences)
│  ├─ Filler words ("um", "uh", "like")
│  ├─ Confidence trajectory
│  └─ Speech patterns
├─ Detects when finished (silence > 3s OR user clicks submit)
└─ Initiates evaluation pipeline

Evaluation (< 3s):
├─ Relevance check (is it on-topic?)
├─ Semantic analysis (how well does it match expected answer?)
├─ Content depth (keywords, examples, structure)
├─ STAR method detection
├─ Grade assignment: NO_GRADE / LOW_CONFIDENCE / FULL
├─ Final score: 0-100
├─ Feedback generated
└─ Difficulty adapted for next question

Feedback shown to user:
├─ "Great! You scored 78/100"
├─ "Your answer was well-structured..."
├─ "Next question is a bit harder..."
└─ "3... 2... 1..." countdown to next question

Repeat for questions 2-6
```

**Question Pool Characteristics:**
- **Count:** 6 medium-to-hard conceptual questions
- **Difficulty Range:** Medium + Hard (no easy questions)
- **Types:**
  - System design (40%)
  - Data structures & algorithms (30%)
  - Behavioral / situational (20%)
  - Technical depth (10%)
- **Adaptation:** 
  - After Q1: If score < 40, ask easier Q2
  - After Q2: If score < 50, ask easier Q3-Q6
  - After Q3+: Maintain difficulty level
  - After excellent answer: Increase difficulty

**Real-time Feedback Display:**

```
┌────────────────────────────────────┐
│ Question 1/6                       │
├────────────────────────────────────┤
│ "Design a URL shortener..."        │
├────────────────────────────────────┤
│ Time: 1:32 remaining               │
├────────────────────────────────────┤
│ 📝 Transcription:                  │
│ "I would use a hash function...    │
│  probably MD5 or SHA..."           │
├────────────────────────────────────┤
│ 📊 Metrics:                        │
│ ├─ Confidence: 72% ███████░        │
│ ├─ WPM: 145 words/min              │
│ ├─ Pauses: 3 (mild hesitation)    │
│ ├─ Relevance: ✅ On-topic          │
│ └─ Clarity: 81% (good flow)        │
├────────────────────────────────────┤
│ [🛑 Stop Recording]  [⏱ 1:32]      │
└────────────────────────────────────┘
```

---

### Phase 4: Results (< 2s)
**What Happens:**
```
Final score calculated...

Results Screen:
┌────────────────────────────────────┐
│ 🎉 Interview Complete!             │
├────────────────────────────────────┤
│ Final Score: 74 / 100              │
│ Readiness: ⚠️  NEEDS_WORK           │
├────────────────────────────────────┤
│ 💪 Strong Skills:                  │
│ ├─ Problem Solving (82%)           │
│ └─ Communication (76%)             │
├────────────────────────────────────┤
│ 📚 Skills to Improve:              │
│ ├─ System Design (52%)             │
│ └─ Data Structures (61%)           │
├────────────────────────────────────┤
│ 💡 Recommendations:                │
│ ├─ Study database indexing         │
│ ├─ Practice system design with     │
│ │  distributed systems concepts    │
│ └─ Record and listen to yourself   │
│   to improve communication clarity │
├────────────────────────────────────┤
│ [📊 Full Report]  [🔄 Try Again]   │
└────────────────────────────────────┘
```

**Scoring Calculation:**
```
Final Score = (
  (Q1_score × 1.0) +
  (Q2_score × 1.0) +
  (Q3_score × 1.1) +  # Increases importance
  (Q4_score × 1.1) +
  (Q5_score × 1.2) +
  (Q6_score × 1.2)
) / 6.6

Readiness Status:
├─ If score >= 75: "READY" (can be hired)
├─ If score 55-74: "NEEDS_WORK" (close, but practice)
└─ If score < 55: "NOT_READY" (needs significant prep)
```

---

## 🔌 WebSocket Events (Real-time)

### Client → Server
```javascript
// Join interview session
emit('join_session', {
  sessionId: "...",
  userId: "...",
  role: "junior"
})

// Start interview
emit('start_interview', {
  sessionId: "..."
})

// Stream audio chunk (real-time)
emit('audio_chunk', {
  sessionId: "...",
  chunk: Buffer,           // Audio data
  timestamp: Date.now()
})

// Submit answer (manual)
emit('submit_answer', {
  sessionId: "...",
  questionIndex: 1,
  transcript: "...",
  audioData: Buffer
})

// Get next question
emit('request_next_question', {
  sessionId: "..."
})
```

### Server → Client
```javascript
// Question with TTS audio
emit('question_audio', {
  questionIndex: 1,
  text: "Design a URL shortener...",
  audio: "base64-encoded mp3",     // ElevenLabs TTS output
  timeLimit: 120                   // seconds
})

// Partial transcription (streaming)
emit('partial_transcript', {
  text: "I would use a hash...",
  confidence: 0.92,
  timestamp: Date.now(),
  isFinal: false
})

// Final transcription
emit('transcription_complete', {
  text: "I would use a hash function...",
  confidence: 0.95,
  duration: 45,  // seconds
  isFinal: true
})

// Live metrics update
emit('metrics_update', {
  wpm: 145,
  confidence: 72,
  pauses: 3,
  relevance: "on-topic",
  clarity: 81
})

// Answer evaluated
emit('answer_evaluated', {
  score: 78,
  grade: "FULL",
  feedback: "Great answer...",
  nextDifficulty: "medium"
})

// Interview complete
emit('interview_complete', {
  finalScore: 74,
  readinessStatus: "NEEDS_WORK",
  skills: { ... },
  recommendations: [ ... ]
})

// Error
emit('error', {
  code: "STT_ERROR",
  message: "Transcription service unavailable"
})
```

---

## ⚡ Performance Requirements

| Requirement | Target | Method |
|-------------|--------|--------|
| **Question Delivery** | < 500ms | Pre-load questions, cache TTS |
| **STT Latency** | < 1.5s | ElevenLabs streaming STT |
| **Evaluation** | < 3s | Parallel ML model calls |
| **Feedback** | < 1s | Pre-cached templates |
| **Difficulty Adaptation** | < 500ms | Cached probabilities |
| **Report Generation** | < 2s | Aggregation logic |

---

## 🛡️ Safety & Abuse Prevention

```
1. Maximum answer time: 120s
2. Minimum think time: 3s (before next question)
3. Rate limiting: 5 sessions per user per day
4. Profanity filter: Soft abort on abuse
5. Audio validation: Max 50 MB per session
6. STT timeout: 5s of silence ends recording
7. Session timeout: 30 minutes inactivity
```

---

## 📊 Session State Machine

```
START
  │
  ├─→ SESSION_CREATED
  │    │
  │    ├─→ WELCOME_SHOWN
  │    │
  │    ├─→ INTRODUCTION_PHASE (free-form, not scored)
  │    │
  │    ├─→ CONCEPT_QUESTIONS (Q1)
  │    │    ├─ ASKING_QUESTION
  │    │    ├─ LISTENING
  │    │    ├─ EVALUATING
  │    │    └─ FEEDBACK_SHOWN
  │    │
  │    ├─→ CONCEPT_QUESTIONS (Q2-Q6, repeat above for each)
  │    │
  │    ├─→ REPORT_GENERATING
  │    │
  │    └─→ COMPLETED (ready for GET /api/reports/:sessionId)
```

---

## 🚀 Implementation TODOs

### Backend Requirements
- [ ] Implement real-time metrics calculation
- [ ] Stream partial transcripts every 200ms
- [ ] Cache TTS audio for questions
- [ ] Implement active metrics updates
- [ ] Build fast evaluation pipeline
- [ ] Add adaptive difficulty algorithm
- [ ] Implement follow-up generation

### Frontend Requirements (Next.js)
- [ ] Build interview player component
- [ ] Implement WebSocket connection
- [ ] Add audio recorder (get user microphone)
- [ ] Display real-time metrics dashboard
- [ ] Create results visualization
- [ ] Add accessibility features (captions, etc.)

### Infrastructure
- [ ] Setup WebRTC for video support (Phase 2)
- [ ] Configure CDN for TTS audio delivery
- [ ] Setup monitoring & alerts
- [ ] Load test with concurrent sessions

---

**Next Doc:** [03-API-REFERENCE.md](03-API-REFERENCE.md) — Complete REST + WebSocket API reference
