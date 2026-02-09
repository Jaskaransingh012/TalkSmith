console.log("🔥 interviewBlueprint.service.js LOADED");

const { generateQuestions } = require("./questionGenerator.service");

const DIFFICULTY_MAP = {
  junior: 1,
  mid: 2,
  senior: 3,
  staff: 4
};

function generateInterviewBlueprint(config) {
  if (!config) {
    throw new Error("Interview config missing");
  }

  const {
    primarySkill,
    supportingSkills = [],
    experienceLevel,
    focus
  } = config;

  if (!primarySkill || !experienceLevel || !focus) {
    throw new Error("Invalid interview config");
  }

  const baseDifficulty = DIFFICULTY_MAP[experienceLevel];

  const questions = generateQuestions({
    primarySkill,
    supportingSkills,
    experienceLevel,
    focus,
    baseDifficulty
  });

  return {
    meta: {
      primarySkill,
      supportingSkills,
      experienceLevel,
      focus,
      baseDifficulty,
      totalQuestions: questions.length
    },
    questions
  };
}

module.exports = {
  generateInterviewBlueprint
};
