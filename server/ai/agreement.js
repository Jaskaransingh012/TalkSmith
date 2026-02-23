function evaluateAgreement(relevance, score) {
  if (relevance.label === "CONTRADICTION") {
    return {
      finalScore: 0,
      verdict: "irrelevant"
    };
  }

  if (relevance.label === "NEUTRAL") {
    return {
      finalScore: Math.max(score - 1, 0),
      verdict: "weakly relevant"
    };
  }

  return {
    finalScore: score,
    verdict: "relevant"
  };
}

module.exports = {
  evaluateAgreement
};
