console.log("🔥 interviewSession.service.js LOADED");

const InterviewSession = require("../src/models/InterviewSession");
const { generateInterviewBlueprint } = require("./interviewBlueprint.service");

async function createInterviewSession(config) {
  const {
    userId,
    primarySkill,
    supportingSkills,
    experienceLevel,
    focus
  } = config;

  if (!userId) throw new Error("userId is required");

  const questions = generateInterviewBlueprint({
    primarySkill,
    supportingSkills,
    experienceLevel,
    focus
  });

  if (!questions.length) {
    throw new Error("Failed to generate interview questions");
  }

  const session = new InterviewSession({
    userId,
    interviewType: focus, // must match enum
    status: "ongoing",
    questions,
    currentQuestionIndex: 0
  });

  await session.save();
  return session;
}

async function getCurrentQuestion(sessionId) {
  const session = await InterviewSession.findById(sessionId);
  if (!session) return null;

  return session.questions[session.currentQuestionIndex] || null;
}

module.exports = {
  createInterviewSession,
  getCurrentQuestion
};
