function generateSpeechFeedback(analysis) {
  const feedback = [];

  const {
    confidence,
    clarityStructure,
    deliveryTrend,
    metrics
  } = analysis;

  const confidenceScore = confidence.confidenceScore;
  const clarityScore = clarityStructure.clarityScore;
  const structureScore = clarityStructure.structureScore;

  /* -----------------------------
     1. Overall Impression
  ------------------------------ */
  if (confidenceScore >= 8 && clarityScore >= 8) {
    feedback.push(
      "You sounded confident and clear overall, which makes your answer easy to follow."
    );
  } else if (confidenceScore >= 6) {
    feedback.push(
      "You communicated your ideas reasonably well, but there is room to sound more confident and composed."
    );
  } else {
    feedback.push(
      "Your answer showed hesitation, which affected how confidently your ideas came across."
    );
  }

  /* -----------------------------
     2. Confidence Feedback
  ------------------------------ */
  if (confidenceScore < 6) {
    feedback.push(
      "Frequent pauses and filler words reduced the impact of your delivery."
    );
  } else if (confidenceScore < 8) {
    feedback.push(
      "You maintained decent confidence, though occasional hesitation was noticeable."
    );
  } else {
    feedback.push(
      "Your confidence level was strong and consistent throughout most of the answer."
    );
  }

  /* -----------------------------
     3. Clarity Feedback
  ------------------------------ */
  if (clarityScore < 6) {
    feedback.push(
      "Your pacing and pauses made parts of the answer harder to understand."
    );
  } else if (clarityScore < 8) {
    feedback.push(
      "Your answer was mostly clear, but smoother pacing would improve clarity."
    );
  } else {
    feedback.push(
      "Your speech was clear, with good pacing and minimal disruption."
    );
  }

  /* -----------------------------
     4. Structure Feedback
  ------------------------------ */
  if (structureScore < 6) {
    feedback.push(
      "The answer lacked a clear structure, which made it feel slightly scattered."
    );
  } else if (structureScore < 8) {
    feedback.push(
      "Your answer had some structure, but clearer transitions would strengthen it."
    );
  } else {
    feedback.push(
      "Your answer followed a logical structure with a clear flow from start to finish."
    );
  }

  /* -----------------------------
     5. Nervous Start vs Finish
  ------------------------------ */
  if (deliveryTrend?.pattern === "nervous_start_strong_finish") {
    feedback.push(
      "You started off a bit nervous, but your confidence improved as you continued speaking."
    );
  } else if (deliveryTrend?.pattern === "strong_start_weak_finish") {
    feedback.push(
      "You began confidently, but your delivery weakened toward the end."
    );
  }

  /* -----------------------------
     6. Actionable Suggestions
  ------------------------------ */
  if (metrics.fillerCount > 5) {
    feedback.push(
      "Try pausing silently instead of using filler words when you need time to think."
    );
  }

  if (metrics.longPauses > 3) {
    feedback.push(
      "Practice answering with short mental outlines to reduce long pauses."
    );
  }

  if (structureScore < 7) {
    feedback.push(
      "Using a simple structure like introduction, main point, and conclusion can improve your answers."
    );
  }

  /* -----------------------------
     7. Positive Closing
  ------------------------------ */
  feedback.push(
    "With a bit more practice, your delivery can become much more confident and impactful."
  );

  return feedback;
}

module.exports = { generateSpeechFeedback };
