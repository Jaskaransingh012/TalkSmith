const { getQuestionsFromBank } = require("./questionBank");

function scaleDifficulty(baseDifficulty, index) {
  // Gradually increase difficulty
  return Math.min(baseDifficulty + Math.floor(index / 2), 5);
}

function generateQuestions(config) {
  const {
    primarySkill,
    supportingSkills,
    experienceLevel,
    focus,
    baseDifficulty
  } = config;

  const rawQuestions = getQuestionsFromBank(config);

  return rawQuestions.map((q, index) => ({
    id: index + 1,
    text: q.text,
    skill: primarySkill,
    focus,
    difficulty: scaleDifficulty(baseDifficulty, index),
    followUps: []
  }));
}

module.exports = {
  generateQuestions
};
