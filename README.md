# Mockr 🎤🤖  
**AI-Powered Interview Evaluation Platform**

Mockr is an AI-driven interview analysis system that evaluates **spoken interview answers** across **delivery, clarity, confidence, structure, relevance, and content quality**, producing a **final interview score (0–100)** along with detailed human-readable feedback.

This project goes beyond simple speech-to-text by analyzing **how** you speak and **what** you say — similar to how a real interviewer would evaluate a candidate.

---

## 🚀 Key Features

### 🎙 Audio → Text (Speech-to-Text)
- Uses **ElevenLabs Speech-to-Text API**
- Converts interview answers into:
  - Clean transcript
  - Word-level timestamps (for pause & trend analysis)

---

### 🗣 Delivery & Speech Analysis
Analyzes *how you speak*:
- Speaking rate (WPM)
- Long pauses & hesitation
- Filler words usage
- Nervous start vs strong finish detection
- Confidence scoring
- Clarity & structure scoring

---

### ⭐ STAR Method Detection
Automatically detects whether the answer follows the **STAR framework**:
- Situation
- Task
- Action
- Result

Helps identify structured, professional answers vs rambling ones.

---

### 🧠 Answer Quality Analysis
Analyzes *what you say*:
- Relevance to the interview question
- Depth & completeness
- Use of real-world examples
- Vagueness penalties
- Keyword & semantic overlap

---

### 🧾 Human-Readable Feedback
Generates natural feedback such as:
- Strengths in delivery
- Weaknesses in structure
- Suggestions for improvement
- Interview-style coaching tips

---

### 📊 Final Interview Score (0–100)
A weighted score combining:
- Delivery performance
- Answer quality
- STAR structure adherence

This mimics how real interviewers evaluate candidates.
Mockr/
├── client/ # (Future frontend)
├── server/ # Backend (Node.js / Express)
│ ├── controllers/ # API request handlers
│ ├── services/ # Core analysis engines
│ │ ├── speechToText.service.js
│ │ ├── speechMetrics.service.js
│ │ ├── confidenceEngine.service.js
│ │ ├── clarityStructureEngine.service.js
│ │ ├── speechTrendEngine.service.js
│ │ ├── starAnalysis.service.js
│ │ ├── semanticRelevance.service.js
│ │ ├── answerQuality.service.js
│ │ ├── finalInterviewScore.service.js
│ ├── routes/ # Express routes
│ ├── utils/ # Helpers
│ ├── uploads/ # Temporary audio uploads
│ ├── server.js # App entry point
│ ├── package.json
│ └── .env
└── README.md


---

## 🧠 Final Interview Score Logic

| Component | Weight |
|---------|--------|
| Delivery (confidence, clarity, flow) | 45% |
| Answer Quality (relevance, depth, examples) | 40% |
| STAR Structure | 15% |

The final score is **capped and normalized** to prevent unfair scoring from one strong signal alone.

---

## 📦 Tech Stack

- **Node.js**
- **Express.js**
- **Multer** (audio uploads)
- **ElevenLabs Speech-to-Text API**
- **Custom AI Scoring Engines**
- (Optional / Future) LLM-based semantic relevance

---

## 🔐 Environment Variables

Create a `.env` file inside `server/`:

```env
PORT=8080
ELEVENLABS_API_KEY=your_api_key_here
MONGO_URI=your_mongo_connection_string

▶️ Running the Project Locally
1️⃣ Install dependencies
cd server
npm install

2️⃣ Start the server
npm run dev


Server runs at:

http://localhost:8080

🧪 API Usage
POST /api/interview/transcribe

Request (form-data):

Key	Type	Value
audio	File	.wav or .mp3 interview answer
question	Text	Interview question

Response:

{
  "transcript": "...",
  "analysis": {
    "delivery": { ... },
    "answerQuality": { ... },
    "answerFeedback": [ ... ],
    "finalScore": {
      "finalInterviewScore": 82,
      "breakdown": { ... }
    }
  }
}

🎯 Why This Project Matters

~Mockr is designed to:

~Simulate real interview evaluation

~Provide actionable feedback, not generic scores

~Help candidates improve communication & structure

~Serve as a foundation for AI interview coaching platforms

~This is not a toy project — it reflects real-world interview dynamics.

🔮 Future Improvements

~LLM-based semantic relevance (Gemini / GPT)

~Multi-question interview sessions

~Role-based scoring (HR vs Tech)

~Frontend dashboard with charts

~Interview readiness rating

---

## 🧭 Evaluation Engine Roadmap

See [server/docs/evaluation-roadmap.md](server/docs/evaluation-roadmap.md) for planned refinements and design rationale.

---

## 🏗 Architecture Overview

