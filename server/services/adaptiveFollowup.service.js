console.log("🔥 adaptiveFollowup.service.js LOADED");

function generateFollowUp({
  question,
  answerQualityScore,
  experienceLevel
}) {
  if (answerQualityScore >= 8) {
    return {
      text: `Can you optimize or extend your solution?`,
      difficulty: question.difficulty + 1
    };
  }

  if (answerQualityScore >= 5) {
    return {
      text: `Can you explain your reasoning more clearly?`,
      difficulty: question.difficulty
    };
  }

  return {
    text: `Let’s simplify. Can you explain this with an example?`,
    difficulty: Math.max(question.difficulty - 1, 1)
  };
}

module.exports = {
  generateFollowUp
};
