const express = require("express");
const router = express.Router();
const rateLimitMiddleware = require("../middlewares/rateLimit.middleware");

const {
  startInterview,
  fetchCurrentQuestion,
  submitAnswer,
  getInterviewSummary
} = require("../controllers/interviewSession.controller");
const thinkMiddleware = require("../middlewares/thinkTime.middleware");

router.post("/start", startInterview);
router.get("/:sessionId/question", fetchCurrentQuestion);
router.post("/:sessionId/answer", rateLimitMiddleware, thinkMiddleware, submitAnswer);
router.get("/:sessionId/summary", getInterviewSummary);

module.exports = router;

