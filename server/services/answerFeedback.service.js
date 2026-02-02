console.log("🔥 answerFeedback.service.js LOADED");

function generateAnswerFeedback(quality) {
  const feedback = [];

  if (quality.relevanceScore < 5) {
    feedback.push(
      "Your answer did not directly address the question, which can hurt interview performance."
    );
  } else {
    feedback.push(
      "Your answer stayed relevant to the question."
    );
  }

  if (quality.depthScore < 6) {
    feedback.push(
      "The answer felt surface-level. Adding more explanation or reasoning would improve it."
    );
  } else {
    feedback.push(
      "Your answer showed a reasonable level of depth."
    );
  }

  if (!quality.usedExample) {
    feedback.push(
      "Including a real example would make your answer more convincing."
    );
  } else {
    feedback.push(
      "Using an example strengthened your answer."
    );
  }

  if (quality.vaguenessPenalty > 0) {
    feedback.push(
      "Try to avoid vague words and be more specific in your explanations."
    );
  }

  return feedback;
}

module.exports = { generateAnswerFeedback };
