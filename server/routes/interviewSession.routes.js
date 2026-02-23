const express = require("express");
const router = express.Router();
const rateLimitMiddleware = require("../middlewares/rateLimit.middleware");
const { protect } = require("../middlewares/auth.middleware");
const { enforceSessionOwnership } = require("../middlewares/ownership.middleware");
const { userRateLimit } = require("../middlewares/userRateLimit.middleware");

const {
  startInterview,
  fetchCurrentQuestion,
  submitAnswer,
  getInterviewSummary
} = require("../controllers/interviewSession.controller");
const thinkMiddleware = require("../middlewares/thinkTime.middleware");

router.post("/start", protect, startInterview);
router.get("/:sessionId/question", protect, enforceSessionOwnership, fetchCurrentQuestion);
router.post(
  "/:sessionId/answer",
  protect,
  userRateLimit,
  enforceSessionOwnership,
  rateLimitMiddleware,
  thinkMiddleware,
  submitAnswer
);
router.get("/:sessionId/summary", protect, enforceSessionOwnership, getInterviewSummary);

module.exports = router;

