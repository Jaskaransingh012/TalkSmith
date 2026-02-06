console.log("🔥 difficultyEngine.service.js LOADED");

function adjustDifficulty({
  currentDifficulty,
  answerQualityScore
}) {
  if (answerQualityScore >= 8) return "hard";
  if (answerQualityScore <= 4) return "easy";
  return currentDifficulty;
}

module.exports = { adjustDifficulty };
