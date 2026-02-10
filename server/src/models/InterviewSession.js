const mongoose = require("mongoose");
const interviewSessionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    interviewType: {
      type: String,
      enum: ["dsa", "hr", "technical", "mixed"],
      required: true
    },
    status: {
      type: String,
      enum: ["STARTED", "ASKING", "COMPLETED"],
      default: "STARTED"
    },
    currentQuestionIndex: {
      type: Number,
      default: 0
    },
    questions: {
      type: [String],
      default: []
    },
    answers: [
      {


        questionIndex: Number,
        question: String,
        answer: String,
        relevance: String,
        relevanceConfidence: Number,
        aiScore: {
          correctness: Number,
          clarity: Number,
          communication: Number
        },
        aiFeedback: {
          summary: String,
          importantPoints: [String]
        },
        semanticScore: Number,
        semanticLabel: String,
        semanticSimilarity: Number,
        gradeType: {
          type: String,
          enum: ["NO_GRADE", "LOW_CONFIDENCE", "FULL"],
          default: "NO_GRADE"
        },
        gradeReason: String,
        finalScore: Number
      }
    ],
    scoreSummary: {
      correctness: { type: Number, default: 0 },
      clarity: { type: Number, default: 0 },
      communication: { type: Number, default: 0 }
    },
    startedAt: {
      type: Date,
      default: Date.now
    },
    lastQuestionAt: {
      type: Date
    },
    endedAt: Date
  },
  { timestamps: true }
);

module.exports = mongoose.model("InterviewSession", interviewSessionSchema);