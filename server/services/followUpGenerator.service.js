console.log("🔥 followUpGenerator.service.js LOADED");

/**
 * Generates a follow-up question based on answer analysis
 */
function generateFollowUpQuestion({
  previousQuestion,
  answerAnalysis,
  difficulty,
  primarySkill
}) {
  if (!previousQuestion || !answerAnalysis) return null;

  const { confidenceScore, clarityScore } = answerAnalysis;

  // Low clarity → ask to explain deeper
  if (clarityScore < 6) {
    return {
      type: "clarification",
      text: `Can you explain that again in a simpler way?`
    };
  }

  // High confidence → increase difficulty
  if (confidenceScore > 8) {
    return {
      type: "depth",
      text: `Can you go deeper into how this works internally?`
    };
  }

  // Default probing follow-up
  return {
    type: "probe",
    text: `Can you give a real-world example related to this?`
  };
}

module.exports = { generateFollowUpQuestion };
