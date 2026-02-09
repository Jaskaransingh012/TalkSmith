const express = require("express");
const router = express.Router(); 

const {
  startInterview,
  fetchCurrentQuestion
} = require("../controllers/interviewSession.controller");

router.post("/start", startInterview);
router.get("/:sessionId/question", fetchCurrentQuestion);

module.exports = router;
