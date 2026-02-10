const { checkSimilarity, checkSimilarityScores } = require("./hfRelevance.service");
const CONCEPT_ANCHORS = require("../utils/conceptAnchors");

const getAnchorSimilarity = async ({ question, answer }) => {
  const anchors = CONCEPT_ANCHORS[question];
  if (!Array.isArray(anchors) || !anchors.length) {
    return checkSimilarity({ question, answer });
  }

  const scores = await checkSimilarityScores({
    source: answer,
    sentences: anchors
  });

  if (!Array.isArray(scores) || !scores.length) {
    return checkSimilarity({ question, answer });
  }

  return Math.max(...scores.map(Number));
};

const scoreAnswer = async ({ question, answer }) => {
  const similarity = await getAnchorSimilarity({ question, answer });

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
