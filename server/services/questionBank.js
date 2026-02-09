console.log("🔥 questionBank.js LOADED");

function getQuestionsFromBank({
  primarySkill,
  supportingSkills = [],
  experienceLevel,
  focus
}) {
  const questions = [];

  questions.push({
    id: 1,
    text: `Explain core ${primarySkill} concepts for a ${experienceLevel} developer.`
  });

  if (supportingSkills.length) {
    questions.push({
      id: 2,
      text: `How have you used ${supportingSkills[0]} in real projects?`
    });
  }

  questions.push({
    id: 3,
    text: `What challenges do you face in ${focus} interviews?`
  });

  return questions;
}

module.exports = {
  getQuestionsFromBank
};
