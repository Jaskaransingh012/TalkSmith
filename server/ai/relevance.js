import { pipeline } from "@xenova/transformers";

let nli;

export async function initRelevanceModel() {
  if (!nli) {
    nli = await pipeline(
      "text-classification",
      "facebook/bart-large-mnli"
    );
  }
}

export async function checkRelevance(question, answer) {
  const result = await nli({
    premise: question,
    hypothesis: answer
  });

  return {
    label: result[0].label, // ENTAILMENT | NEUTRAL | CONTRADICTION
    confidence: Number(result[0].score.toFixed(3))
  };
}
