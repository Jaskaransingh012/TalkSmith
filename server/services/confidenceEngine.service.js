console.log("🔥 confidenceEngine.service.js LOADED");

// Utility clamp
function clamp(value, min = 0, max = 1) {
  return Math.max(min, Math.min(max, value));
}

function confidenceFromSpeech(metrics) {
  const {
    speakingRateWPM,
    fillerCount,
    longPauses,
    totalPauseTime,
    durationSec,
    wordCount
  } = metrics;

  const durationMin = durationSec / 60;

  /* -----------------------------
     1️⃣ Speaking rate score
  ------------------------------ */
  let rateScore = 1;
  if (speakingRateWPM < 90) rateScore = 0.5;
  else if (speakingRateWPM > 180) rateScore = 0.6;
  else if (speakingRateWPM < 110) rateScore = 0.8;
  else if (speakingRateWPM > 160) rateScore = 0.85;

  /* -----------------------------
     2️⃣ Filler score
  ------------------------------ */
  const fillersPerMin = fillerCount / Math.max(durationMin, 0.5);
  const fillerScore = clamp(1 - fillersPerMin / 8);

  /* -----------------------------
     3️⃣ Pause frequency score
  ------------------------------ */
  const pausesPerMin = longPauses / Math.max(durationMin, 0.5);
  const pauseFreqScore = clamp(1 - pausesPerMin / 4);

  /* -----------------------------
     4️⃣ Pause duration score
  ------------------------------ */
  const pauseDurationScore = clamp(
    1 - totalPauseTime / durationSec
  );

  /* -----------------------------
     5️⃣ Flow score
  ------------------------------ */
  let flowScore = 1;
  if (longPauses > 0) {
    flowScore = clamp(wordCount / (longPauses * 60));
  }

  /* -----------------------------
     Final confidence score
  ------------------------------ */
  const confidence =
    rateScore * 0.25 +
    fillerScore * 0.25 +
    pauseFreqScore * 0.2 +
    pauseDurationScore * 0.15 +
    flowScore * 0.15;

  return {
    confidenceScore: Math.round(confidence * 10 * 10) / 10,
    breakdown: {
      rateScore,
      fillerScore,
      pauseFreqScore,
      pauseDurationScore,
      flowScore
    }
  };
}

module.exports = { confidenceFromSpeech };
