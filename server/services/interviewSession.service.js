console.log("🔥 interviewSession.service.js LOADED");

const InterviewSession = require("../models/InterviewSession.model.js");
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
    status: "ASKING",
    questions,
    currentQuestionIndex: 0
  });

  await session.save();
  return session;
}

async function getCurrentQuestion(sessionId) {
  const session = await InterviewSession.findById(sessionId);
  if (!session) {
    return { session: null, question: null };
  }

  const question = session.questions[session.currentQuestionIndex] || null;

  if (question && session.status === "ASKING") {
    session.lastQuestionAt = new Date();
    await session.save();
  }

  return { session, question };
}

module.exports = {
  createInterviewSession,
  getCurrentQuestion
};
