console.log("🔥 interviewAnalysis.service.js LOADED");

const { computeSpeechMetrics } = require("./speechMetrics.service");
const { confidenceFromSpeech } = require("./confidenceEngine.service");
const { clarityAndStructureScore } = require("./clarityStructureEngine.service");
const { analyzeSpeechTrend } = require("./speechTrendEngine.service");
const { generateSpeechFeedback } = require("./speechFeedback.service");
const { detectSTAR } = require("./starAnalysis.service");

/**
 * Analyze interview delivery and structure
 * @param {Object} params
 * @param {string} params.transcript
 * @param {Array} params.words
 */
function analyzeInterviewSpeech({ transcript, words }) {
  if (!transcript || !words) {
    return null;
  }

  /* 1️⃣ Raw speech metrics */
  const metrics = computeSpeechMetrics(words);
  if (!metrics) return null;

  /* 2️⃣ Delivery analysis */
  const confidence = confidenceFromSpeech(metrics);
  const clarityStructure = clarityAndStructureScore(metrics);
  const deliveryTrend = analyzeSpeechTrend(words);

  /* 3️⃣ STAR structure detection */
  const star = detectSTAR(transcript);

  /* 4️⃣ Assemble analysis */
  const analysis = {
    metrics,
    confidence,
    clarityStructure,
    deliveryTrend,
    star
  };

  /* 5️⃣ Human-readable feedback */
  analysis.feedback = generateSpeechFeedback(analysis);

  return analysis;
}

module.exports = { analyzeInterviewSpeech };
