const mongoose = require("mongoose");
const InterviewSession = require("../src/models/InterviewSession");
const QUESTIONS = require("../utils/interviewQuestions");
const { scoreAnswerWithAI } = require("../services/aiScoring.service");
const { checkRelevance } = require("../services/hfRelevance.service");
const { scoreAnswer } = require("../services/hfScoring.service");

const {
  generateInterviewSummary
} = require("../services/interviewSummary.service");

const getInterviewSummary = async (req, res) => {
  try {
    const { sessionId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(sessionId)) {
      return res.status(400).json({ message: "Invalid sessionId" });
    }

    const summary = await generateInterviewSummary(sessionId);

    return res.status(200).json(summary);
  } catch (err) {
    return res.status(400).json({
      message: err.message
    });
  }
};

const submitAnswer = async (req, res) => {
  try {
    const { sessionId } = req.params;
    const { answer } = req.body;

    if (!mongoose.Types.ObjectId.isValid(sessionId)) {
      return res.status(400).json({ message: "Invalid sessionId" });
    }

    if (!answer) {
      return res.status(400).json({ message: "Answer is required" });
    }

    if (answer.trim().length < 5) {
      return res.status(400).json({ message: "Answer too short to evaluate" });
    }

    const session = await InterviewSession.findById(sessionId);

    if (!session) {
      return res.status(404).json({ message: "Session not found" });
    }

    if (session.status !== "ASKING") {
      return res.status(400).json({ message: "Interview not active" });
    }

    const index = session.currentQuestionIndex;
    const question = session.questions[index];

    // 🚫 Prevent skipping or double answering
    if (session.answers.length !== index) {
      return res.status(400).json({ message: "Answer already submitted" });
    }

    const minRelevanceConfidence = 0.6;
    const minSimilarity = 0.6;
    let relevanceResult = null;
    try {
      relevanceResult = await checkRelevance({
        question,
        answer
      });
    } catch (err) {
      console.warn("Relevance check failed:", err.message);
    }

    const relevanceLabel = relevanceResult?.label || "UNKNOWN";
    const relevanceConfidence = relevanceResult?.confidence ?? 0;
    let aiResult = null;
    let semanticScore = null;
    let similarity = 0;

    if (relevanceLabel !== "CONTRADICTION") {
      try {
        semanticScore = await scoreAnswer({
          question,
          answer
        });
        similarity = semanticScore?.similarity ?? 0;
      } catch (err) {
        console.warn("Semantic scoring failed:", err.message);
      }
    }

    let gradeType = "NO_GRADE";
    let gradeReason = null;
    let finalScore = null;

    if (relevanceLabel === "CONTRADICTION") {
      gradeType = "NO_GRADE";
      gradeReason = "CONTRADICTION";
    } else if (similarity < minSimilarity) {
      gradeType = "NO_GRADE";
      gradeReason = "LOW_SIMILARITY";
    } else if (
      relevanceLabel === "NEUTRAL" ||
      relevanceLabel === "UNKNOWN"
    ) {
      gradeType = "LOW_CONFIDENCE";
      gradeReason = "NEUTRAL_RELEVANCE";
      finalScore = Math.max((semanticScore?.score ?? 0) - 2, 0);
    } else if (relevanceConfidence < minRelevanceConfidence) {
      gradeType = "LOW_CONFIDENCE";
      gradeReason = "LOW_CONFIDENCE";
      finalScore = Math.max((semanticScore?.score ?? 0) - 2, 0);
    } else {
      gradeType = "FULL";
      finalScore = semanticScore?.score ?? 0;
    }

    const shouldScore = gradeType === "FULL";

    if (shouldScore) {
      try {
        aiResult = await scoreAnswerWithAI({
          question,
          answer
        });
      } catch (err) {
        console.warn("AI scoring failed:", err.message);
      }
    }

    session.answers.push({
      questionIndex: index,
      question,
      answer,
      relevance: relevanceLabel,
      relevanceConfidence,
      semanticSimilarity: similarity || 0,
      semanticScore: semanticScore?.score ?? null,
      semanticLabel: semanticScore?.label ?? null,
      aiScore: shouldScore ? aiResult?.scores || null : null,
      aiFeedback: shouldScore ? aiResult?.feedback || null : null,
      gradeType,
      gradeReason,
      finalScore
    });

    session.currentQuestionIndex++;
    session.lastQuestionAt = new Date();

    // ✅ Completion
    if (session.currentQuestionIndex >= session.questions.length) {
      session.status = "COMPLETED";
      session.endedAt = new Date();
    }

    await session.save();

    return res.json({
      message:
        session.status === "COMPLETED"
          ? "Interview completed"
          : "Answer saved",
      relevance: relevanceLabel,
      relevanceConfidence,
      similarity,
      score: finalScore,
      gradeType,
      gradeReason,
      scored: shouldScore
    });

  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

const { getCurrentQuestion } = require("../services/interviewSession.service");

const startInterview = async (req, res) => {
  try {
    const {
      primarySkill,
      supportingSkills = [],
      experienceLevel,
      focus
    } = req.body || {};

    if (!primarySkill || !experienceLevel || !focus) {
      return res.status(400).json({
        message: "Invalid interview configuration",
        required: ["primarySkill", "experienceLevel", "focus"]
      });
    }

    const questionSet = QUESTIONS[focus];
    if (!questionSet) {
      return res.status(400).json({ message: "Invalid interview focus" });
    }

    // ⚠️ TEMP userId (auth comes later)
    const userId = new mongoose.Types.ObjectId();

    const session = await InterviewSession.create({
      userId,
      interviewType: focus,
      questions: questionSet,
      status: "ASKING"
    });

    return res.status(201).json({
      message: "Interview session started",
      sessionId: session._id
    });

  } catch (err) {
    console.error("❌ Interview session error:", err);
    return res.status(500).json({
      message: "Failed to start interview",
      error: err.message
    });
  }
};

const fetchCurrentQuestion = async (req, res) => {
  try {
    const { sessionId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(sessionId)) {
      return res.status(400).json({ message: "Invalid sessionId" });
    }

    const { session, question } = await getCurrentQuestion(sessionId);

    if (!session) {
      return res.status(404).json({ message: "Session not found" });
    }

    if (session.status !== "ASKING") {
      return res.status(400).json({ message: "Interview not active" });
    }

    if (!question) {
      return res.status(404).json({ message: "No more questions" });
    }

    return res.status(200).json({ question });

  } catch (err) {
    console.error("❌ Fetch question error:", err);
    return res.status(500).json({
      message: "Failed to fetch question",
      error: err.message
    });
  }
};

module.exports = {
  startInterview,
  fetchCurrentQuestion,
  submitAnswer,
  getInterviewSummary
};
