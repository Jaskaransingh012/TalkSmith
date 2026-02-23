const { pipeline } = require("@xenova/transformers");

let embedder;

async function initScoringModel() {
  if (!embedder) {
    embedder = await pipeline(
      "feature-extraction",
      "sentence-transformers/all-mpnet-base-v2"
    );
  }
}

function cosineSimilarity(a, b) {
  const dot = a.reduce((sum, v, i) => sum + v * b[i], 0);
  const magA = Math.sqrt(a.reduce((s, v) => s + v * v, 0));
  const magB = Math.sqrt(b.reduce((s, v) => s + v * v, 0));
  return dot / (magA * magB);
}

async function scoreAnswer(question, answer) {
  const qEmb = await embedder(question);
  const aEmb = await embedder(answer);

  const similarity = cosineSimilarity(qEmb[0], aEmb[0]);
  const score = Math.min(Math.round(similarity * 5), 5);

  return {
    similarity: Number(similarity.toFixed(3)),
    score
  };
}

module.exports = {
  initScoringModel,
  scoreAnswer
};
