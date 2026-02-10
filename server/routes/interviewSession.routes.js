const express = require("express");
const router = express.Router();


const {
  startInterview,
  fetchCurrentQuestion,
  submitAnswer,
  getInterviewSummary
} = require("../controllers/interviewSession.controller");
const thinkMiddleware = require("../middlewares/thinkTime.middleware");

router.post("/start", startInterview);
router.get("/:sessionId/question", fetchCurrentQuestion);
router.post("/:sessionId/answer", thinkMiddleware, submitAnswer);
router.get("/:sessionId/summary", getInterviewSummary);

module.exports = router;
