const mongoose = require("mongoose");
const interviewSessionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    consecutiveNoGradeCount: {
      type: Number,
      default: 0
    },
    isFlaggedForAbuse: {
      type: Boolean,
      default: false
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
    currentDifficulty: {
      type: String,
      enum: ["easy", "medium", "hard"],
      default: "medium"
    },
    followUpCount: {
      type: Number,
      default: 0
    },
    questions: {
      type: [mongoose.Schema.Types.Mixed],
      default: []
    },
    answers: [
      {
        questionId: String,
        questionIndex: Number,
        question: String,
        questionDifficulty: String,
        questionSkills: {
          type: [String],
          default: []
        },
        answer: String,
        behavioralMeta: {
          responseTimeMs: Number,
          responseTimeSec: Number
        },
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
          enum: ["NO_GRADE", "PARTIAL", "LOW_CONFIDENCE", "FULL"],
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

interviewSessionSchema.index({ userId: 1 });
interviewSessionSchema.index({ createdAt: -1 });

module.exports = mongoose.model("InterviewSession", interviewSessionSchema);
