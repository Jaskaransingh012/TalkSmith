console.log("🔥 answerQuality.service.js LOADED");

const { semanticRelevanceScore } = require("./semanticRelevance.service");

/* -----------------------------
   Utilities
------------------------------ */
function tokenize(text = "") {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, "")
    .split(/\s+/)
    .filter(Boolean);
}

function clamp(value, min = 0, max = 10) {
  return Math.max(min, Math.min(max, value));
}

/* -----------------------------
   Main Analysis (ASYNC)
------------------------------ */
async function answerQualityAnalysis({
  transcript,
  question,
  llmClient = null
}) {
  if (!transcript || !question) {
    return null;
  }

  const answerTokens = tokenize(transcript);
  const questionTokens = tokenize(question);

  /* -----------------------------
     1️⃣ Heuristic Relevance
  ------------------------------ */
  const overlapCount = answerTokens.filter(t =>
    questionTokens.includes(t)
  ).length;

  const relevanceRatio =
    overlapCount / Math.max(questionTokens.length, 1);

  const heuristicRelevanceScore = clamp(
    Math.round(relevanceRatio * 14),
    1,
    10
  );

  /* -----------------------------
     2️⃣ Depth Score
  ------------------------------ */
  const wordCount = answerTokens.length;
  let depthScore = 4;

  if (wordCount >= 60) depthScore += 2;
  if (wordCount >= 120) depthScore += 2;
  if (wordCount >= 180) depthScore += 1;
  if (wordCount >= 260) depthScore += 1;

  depthScore = clamp(depthScore, 1, 10);

  /* -----------------------------
     3️⃣ Example Score
  ------------------------------ */
  const exampleMarkers = [
    "for example",
    "for instance",
    "when i",
    "i worked on",
    "i was responsible for",
    "in my project",
    "we implemented",
    "i used",
    "i faced",
    "i handled"
  ];

  const lowerTranscript = transcript.toLowerCase();
  const exampleHits = exampleMarkers.filter(m =>
    lowerTranscript.includes(m)
  ).length;

  const exampleScore = clamp(
    exampleHits === 0 ? 4 :
    exampleHits === 1 ? 7 : 10,
    1,
    10
  );

  /* -----------------------------
     4️⃣ Vagueness Penalty
  ------------------------------ */
  const vagueWords = [
    "stuff",
    "things",
    "somehow",
    "basically",
    "etc",
    "kind of",
    "maybe",
    "probably"
  ];

  const vagueCount = answerTokens.filter(t =>
    vagueWords.includes(t)
  ).length;

  const vaguenessPenalty = clamp(vagueCount, 0, 3);

  /* -----------------------------
     5️⃣ Semantic Relevance (LLM)
  ------------------------------ */
  let semanticRelevance = null;

  if (llmClient) {
    semanticRelevance = await semanticRelevanceScore({
      question,
      answer: transcript,
      llmClient
    });
  }

  const finalRelevanceScore =
    semanticRelevance?.semanticRelevanceScore ??
    heuristicRelevanceScore;

  /* -----------------------------
     6️⃣ Final Answer Quality Score
  ------------------------------ */
  const rawScore =
    finalRelevanceScore * 0.4 +
    depthScore * 0.3 +
    exampleScore * 0.3 -
    vaguenessPenalty;

  const answerQualityScore = clamp(
    Math.round(rawScore),
    1,
    10
  );
  const semantic = await semanticAnswerAnalysis({
    question,
    answer: transcript
  });

finalScore =
  heuristicScore * 0.6 +
  semantic.relevance * 0.4;

  return {
    answerQualityScore,

    relevance: {
      heuristicRelevanceScore,
      semanticRelevanceScore:
        semanticRelevance?.semanticRelevanceScore || null,
      finalRelevanceScore
    },

    subScores: {
      depthScore,
      exampleScore
    },

    penalties: {
      vaguenessPenalty
    },

    signals: {
      usedExample: exampleHits > 0,
      exampleHits,
      wordCount
    }
  };
}

module.exports = { answerQualityAnalysis };
