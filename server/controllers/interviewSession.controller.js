const mongoose = require("mongoose");
const InterviewSession = require("../src/models/InterviewSession");
const QUESTIONS = require("../utils/interviewQuestions");
const { scoreAnswerWithAI } = require("../services/aiScoring.service");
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

    const session = await InterviewSession.findById(sessionId);

    if (!session) {
      return res.status(404).json({ message: "Session not found" });
    }

    if (session.status !== "ASKING") {
      return res.status(400).json({ message: "Interview not active" });
    }

    const index = session.currentQuestionIndex;

    // 🚫 Prevent skipping or double answering
    if (session.answers.length !== index) {
      return res.status(400).json({ message: "Answer already submitted" });
    }

    let aiResult = null;
    try {
      aiResult = await scoreAnswerWithAI({
        question: session.questions[index],
        answer
      });
    } catch (err) {
      console.warn("AI scoring failed:", err.message);
    }

    session.answers.push({
      questionIndex: index,
      question: session.questions[index],
      answer,
      aiScore: aiResult?.scores || null,
      aiFeedback: aiResult?.feedback || null
    });

    session.currentQuestionIndex++;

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
          : "Answer saved"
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

    const question = await getCurrentQuestion(sessionId);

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
