const InterviewSession = require("../models/InterviewSession.model.js");
const mongoose = require("mongoose");

async function enforceSessionOwnership(req, res, next) {
  try {
    const { sessionId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(sessionId)) {
      return res.status(400).json({ message: "Invalid sessionId" });
    }

    const session = await InterviewSession.findById(sessionId);

    if (!session) {
      return res.status(404).json({ message: "Session not found" });
    }

    if (session.userId.toString() !== req.user.id) {
      return res.status(403).json({ message: "Forbidden" });
    }

    req.session = session;
    return next();
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
}

module.exports = { enforceSessionOwnership };
