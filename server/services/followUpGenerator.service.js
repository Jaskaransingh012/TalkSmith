// ── New LLM-driven follow-up generator (used by InterviewOrchestrator) ──────────
const questionEngine = require('./questionEngine.service');

class FollowUpGenerator {
  async generate(currentQuestion, transcript, evaluation) {
    return questionEngine.generateFollowUp(currentQuestion, transcript, evaluation);
  }
}

const followUpGenerator = new FollowUpGenerator();

// ── Legacy rule-based follow-up (kept for the legacy REST pipeline) ───────────
/**
 * @deprecated Use FollowUpGenerator class above in new orchestrator flow.
 * Generates a follow-up question based on answer analysis
 */
function generateFollowUpQuestion({
  previousQuestion,
  answer,
  gradeType,
  weakSkills = [],
  difficulty,
  primarySkill
}) {
  if (!previousQuestion || !answer) return null;

  const normalizedAnswer = String(answer).toLowerCase();
  const conciseAnswer = normalizedAnswer.split(/\s+/).length < 20;
  const targetSkill = weakSkills[0] || primarySkill || "problem_solving";

  if (gradeType === "NO_GRADE") {
    return {
      type: "generated_follow_up",
      generated: true,
      skill: targetSkill,
      text: `Your previous answer was not aligned. In one clear example, explain the core concept behind ${targetSkill}.`
    };
  }

  if (conciseAnswer) {
    return {
      type: "generated_follow_up",
      generated: true,
      skill: targetSkill,
      text: `Can you expand your answer with a concrete implementation detail related to ${targetSkill}?`
    };
  }

  if (normalizedAnswer.includes("because") || normalizedAnswer.includes("therefore")) {
    return {
      type: "generated_follow_up",
      generated: true,
      skill: targetSkill,
      text: `Good reasoning so far. What trade-offs would you consider for ${targetSkill} in production?`
    };
  }

  if (difficulty === "hard") {
    return {
      type: "generated_follow_up",
      generated: true,
      skill: targetSkill,
      text: `Now optimize your approach and discuss edge cases tied to ${targetSkill}.`
    };
  }

  return {
    type: "generated_follow_up",
    generated: true,
    skill: targetSkill,
    text: `Can you relate this answer to a real production scenario involving ${targetSkill}?`
  };
}

module.exports = followUpGenerator;
module.exports.generateFollowUpQuestion = generateFollowUpQuestion;
