const HF_RELEVANCE_URL =
  "https://router.huggingface.co/hf-inference/models/facebook/bart-large-mnli";
const HF_EMBEDDINGS_URL =
  "https://router.huggingface.co/hf-inference/models/sentence-transformers/all-mpnet-base-v2";
const RELEVANCE_LABELS = ["relevant", "irrelevant"];

const pickTopLabel = (labels, scores) => {
  if (!Array.isArray(labels) || !Array.isArray(scores)) {
    return { label: "irrelevant", score: 0 };
  }

  let bestIndex = 0;
  for (let i = 1; i < scores.length; i += 1) {
    if (scores[i] > scores[bestIndex]) {
      bestIndex = i;
    }
  }

  return {
    label: labels[bestIndex] || "irrelevant",
    score: Number(scores[bestIndex] || 0)
  };
};

async function checkRelevance({ question, answer }) {
  if (!process.env.HF_TOKEN) {
    throw new Error("HF_TOKEN is not configured");
  }

  const response = await fetch(HF_RELEVANCE_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.HF_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      inputs: answer,
      parameters: {
        candidate_labels: RELEVANCE_LABELS,
        hypothesis_template: `This answer is {} to the question: ${question}`,
        multi_label: false
      }
    }),
  });

  if (!response.ok) {
    throw new Error("Hugging Face relevance API failed");
  }

  const result = await response.json();
  if (result?.error) {
    throw new Error(result.error);
  }

  let rawLabel = "irrelevant";
  let rawScore = 0;

  if (Array.isArray(result) && result[0]?.label) {
    const best = result.reduce(
      (acc, item) => (item?.score > acc.score ? item : acc),
      { label: "irrelevant", score: 0 }
    );
    rawLabel = best.label || rawLabel;
    rawScore = Number(best.score || 0);
  } else {
    const output = Array.isArray(result) ? result[0] : result;
    const best = pickTopLabel(output?.labels, output?.scores);
    rawLabel = best.label;
    rawScore = best.score;
  }

  let label = "NEUTRAL";
  if (rawLabel === "relevant") {
    label = "ENTAILMENT";
  } else if (rawLabel === "irrelevant") {
    label = "CONTRADICTION";
  }

  const confidence = Number(rawScore.toFixed(3));

  return {
    label,
    confidence
  };
}

async function checkSimilarity({ question, answer }) {
  const scores = await checkSimilarityScores({
    source: question,
    sentences: [answer]
  });

  return Array.isArray(scores) && scores.length ? Number(scores[0]) : 0;
}

async function checkSimilarityScores({ source, sentences }) {
  if (!process.env.HF_TOKEN) {
    throw new Error("HF_TOKEN is not configured");
  }

  if (!source || !Array.isArray(sentences) || !sentences.length) {
    return [];
  }

  const response = await fetch(HF_EMBEDDINGS_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.HF_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      inputs: {
        source_sentence: source,
        sentences
      }
    }),
  });

  if (!response.ok) {
    throw new Error("Hugging Face similarity API failed");
  }

  const scores = await response.json();
  if (scores?.error) {
    throw new Error(scores.error);
  }

  return Array.isArray(scores) ? scores.map(Number) : [];
}

module.exports = {
  checkRelevance,
  checkSimilarity,
  checkSimilarityScores
};
