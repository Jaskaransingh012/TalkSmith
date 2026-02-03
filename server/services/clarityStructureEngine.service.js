console.log("🔥 clarityStructureEngine.service.js LOADED");

function clamp(value, min = 0, max = 1) {
  return Math.max(min, Math.min(max, value));
}

function clarityAndStructureScore(metrics) {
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
     CLARITY
  ------------------------------ */

  let rateClarity = 1;
  if (speakingRateWPM < 90 || speakingRateWPM > 180) rateClarity = 0.6;
  else if (speakingRateWPM < 110 || speakingRateWPM > 160) rateClarity = 0.8;

  const fillersPerMin = fillerCount / Math.max(durationMin, 0.5);
  const fillerClarity = clamp(1 - fillersPerMin / 7);

  const pauseClarity = clamp(
    1 - totalPauseTime / durationSec
  );

  const clarity =
    rateClarity * 0.35 +
    fillerClarity * 0.35 +
    pauseClarity * 0.3;

  /* -----------------------------
     STRUCTURE
  ------------------------------ */

  const flowSegments =
    longPauses === 0 ? wordCount : wordCount / longPauses;

  const flowScore = clamp(flowSegments / 40);

  let lengthScore = 1;
  if (durationSec < 20) lengthScore = 0.5;
  else if (durationSec > 180) lengthScore = 0.6;

  const structure =
    flowScore * 0.6 +
    lengthScore * 0.4;

  return {
    clarityScore: Math.round(clarity * 10 * 10) / 10,
    structureScore: Math.round(structure * 10 * 10) / 10,
    breakdown: {
      rateClarity,
      fillerClarity,
      pauseClarity,
      flowScore,
      lengthScore
    }
  };
}

module.exports = { clarityAndStructureScore };
