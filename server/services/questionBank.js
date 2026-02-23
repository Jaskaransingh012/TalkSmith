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
    text: `Explain core ${primarySkill} concepts for a ${experienceLevel} developer.`,
    skills: [primarySkill, "problem_solving", "communication"]
  });

  if (supportingSkills.length) {
    questions.push({
      id: 2,
      text: `How have you used ${supportingSkills[0]} in real projects?`,
      skills: [supportingSkills[0], "backend", "communication"]
    });
  }

  questions.push({
    id: 3,
    text: `What challenges do you face in ${focus} interviews?`,
    skills: ["problem_solving", "communication"]
  });

  return questions;
}

module.exports = {
  getQuestionsFromBank
};
