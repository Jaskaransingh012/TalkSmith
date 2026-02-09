console.log("🔥 interviewSession.controller.js LOADED");

const mongoose = require("mongoose");
const {
  createInterviewSession,
  getCurrentQuestion
} = require("../services/interviewSession.service");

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

    // ⚠️ TEMP userId (auth comes later)
    const userId = new mongoose.Types.ObjectId();

    const session = await createInterviewSession({
      userId,
      primarySkill,
      supportingSkills,
      experienceLevel,
      focus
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
  fetchCurrentQuestion
};
