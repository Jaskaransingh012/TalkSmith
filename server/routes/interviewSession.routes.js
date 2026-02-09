const express = require("express");
const router = express.Router();

const {
  startInterview,
  fetchCurrentQuestion,
  submitAnswer
} = require("../controllers/interviewSession.controller");

// Session lifecycle routes
router.post("/start", startInterview);
router.get("/:sessionId/question", fetchCurrentQuestion);
router.post("/:sessionId/answer", submitAnswer);

module.exports = router;
