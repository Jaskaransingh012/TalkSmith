console.log("🔥 finalInterviewScore.service.js LOADED");

function clamp(value, min = 0, max = 100) {
  return Math.max(min, Math.min(max, value));
}

function computeFinalInterviewScore({
  delivery,
  answerQuality,
  star
}) {
  if (!delivery || !answerQuality) {
    return null;
  }

  /* -----------------------------
     DELIVERY SCORE (0–100)
  ------------------------------ */
  const confidenceScore =
    delivery.confidence?.confidenceScore ?? 5;

  const clarityScore =
    delivery.clarityStructure?.clarityScore ?? 5;

  const deliveryScore =
    (confidenceScore * 0.6 + clarityScore * 0.4) * 10;

  /* -----------------------------
     ANSWER QUALITY SCORE (0–100)
  ------------------------------ */
  const answerQualityScore =
    (answerQuality.answerQualityScore ?? 5) * 10;

  /* -----------------------------
     STAR SCORE (0–100)
  ------------------------------ */
  const starScore =
    (star?.starScore ?? 5) * 10;

  /* -----------------------------
     WEIGHTED FINAL SCORE
  ------------------------------ */
  let finalScore =
    answerQualityScore * 0.4 +
    deliveryScore * 0.3 +
    starScore * 0.2;

  /* -----------------------------
     SAFETY CAPS (very important)
  ------------------------------ */

  // If answer quality is weak, cap overall score
  if (answerQuality.answerQualityScore < 5) {
    finalScore = Math.min(finalScore, 55);
  }

  // If STAR structure is missing badly
  if (star?.starScore <= 2.5) {
    finalScore = Math.min(finalScore, 60);
  }

  // If delivery is poor
  if (delivery.confidence?.confidenceScore < 4) {
    finalScore = Math.min(finalScore, 58);
  }

  return {
    finalInterviewScore: clamp(Math.round(finalScore)),
    breakdown: {
      deliveryScore: Math.round(deliveryScore),
      answerQualityScore: Math.round(answerQualityScore),
      starScore: Math.round(starScore)
    }
  };
}

module.exports = { computeFinalInterviewScore };
