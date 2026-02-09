const QUESTION_KEYWORDS = require("../utils/questionKeywords");

const isRelevant = (question, answer) => {
    const keywords = QUESTION_KEYWORDS[question] || [];
    if (!keywords.length) {
        return true;
    }

    const lowerAnswer = answer.toLowerCase();
    return keywords.some((keyword) => lowerAnswer.includes(keyword));
};

const scoreAnswerWithAI = async ({ question, answer }) => {
    const lengthScore = Math.min(answer.length / 20, 5);
    const baseScore = Math.round(lengthScore);
    const relevant = isRelevant(question, answer);

    if (!relevant) {
      return {
        scores: {
          correctness: 0,
          clarity: 0,
          communication: 0
        },
        feedback: {
          summary: "Answer does not address the question.",
          importantPoints: [
            "The response is not relevant to the question asked.",
            "Focus on explaining the core concept being evaluated.",
            "Use technical terms related to the question."
          ]
        }
      };
    }

    const scores = {
      correctness: baseScore,
      clarity: baseScore,
      communication: baseScore
    };

    const feedback = {
        summary: relevant
            ? "Answer is relevant and understandable."
            : "Answer seems off-topic for the question.",
        importantPoints: [
            "Try adding more concrete examples.",
            "Consider structuring your answer with a clear beginning, middle, and end.",
            "Make sure to directly address the question being asked."
        ]
    };

    return {
        scores,
        feedback
    };
};

module.exports = {
    scoreAnswerWithAI
};