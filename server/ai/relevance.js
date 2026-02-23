const { pipeline } = require("@xenova/transformers");

let nli;

async function initRelevanceModel() {
  if (!nli) {
    nli = await pipeline(
      "text-classification",
      "facebook/bart-large-mnli"
    );
  }
}

async function checkRelevance(question, answer) {
  const result = await nli({
    premise: question,
    hypothesis: answer
  });

  return {
    label: result[0].label, // ENTAILMENT | NEUTRAL | CONTRADICTION
    confidence: Number(result[0].score.toFixed(3))
  };
}

module.exports = {
  initRelevanceModel,
  checkRelevance
};
