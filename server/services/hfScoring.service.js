const { checkSimilarity } = require("./hfRelevance.service");

const scoreAnswer = async ({ question, answer }) => {
  const similarity = await checkSimilarity({ question, answer });

  let label = "POOR";
  if (similarity >= 0.75) {
    label = "GOOD";
  } else if (similarity >= 0.5) {
    label = "OK";
  }

  const scaledScore = Math.max(0, Math.min(5, Number((similarity * 5).toFixed(2))));

  return {
    similarity: Number(similarity.toFixed(3)),
    score: scaledScore,
    label
  };
};

module.exports = {
  scoreAnswer
};
