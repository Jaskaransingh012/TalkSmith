const mongoose = require("mongoose");
const InterviewSession = require("../models/InterviewSession.model.js");

const MIN_THINK_TIME_MS = 3000; // Minimum think time of 3 seconds

module.exports = async function thinkMiddleware(req, res, next) {
  try {
    const { sessionId } = req.params;
    if (!sessionId) {
      return res.status(400).json({ message: "Session ID is required" });
    }

    if (!mongoose.Types.ObjectId.isValid(sessionId)) {
      return next();
    }

    const session = await InterviewSession.findById(sessionId);
    if (!session) {
      return res.status(404).json({ message: "Session not found" });
    }

    if (!session.lastQuestionAt) {
      return next();
    }

    const elapsedTime = Date.now() - session.lastQuestionAt.getTime();
    if (elapsedTime < MIN_THINK_TIME_MS) {
      return res.status(429).json({
        message: "Answer submitted too quickly",
        waitTimeMs: MIN_THINK_TIME_MS - elapsedTime
      });
    }

    return next();
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};