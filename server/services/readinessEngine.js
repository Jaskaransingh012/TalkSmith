const roleThresholds = require("../src/config/roleThresholds");

function calculateReadiness(metrics, role = "junior") {
  const {
    averageScore,
    noGradeRatio,
    gradedCoverage,
    maxConsecutiveNoGrade,
    consistencyScore,
    skillBreakdown = {}
  } = metrics;

  const roleConfig = roleThresholds[role] || roleThresholds.junior;
  const readyThreshold = Number(roleConfig?.READY ?? 4.0);

  const forcedNotReady =
    gradedCoverage < 0.7 ||
    noGradeRatio > 0.4 ||
    maxConsecutiveNoGrade >= 3;

  let readiness = "NOT_READY";
  if (!forcedNotReady && averageScore >= readyThreshold && noGradeRatio < 0.2) {
    readiness = "READY";
  } else if (!forcedNotReady && averageScore >= 3.0) {
    readiness = "ALMOST_READY";
  } else if (!forcedNotReady && averageScore >= 2.0) {
    readiness = "NEEDS_IMPROVEMENT";
  }

  const verdictReasons = [];

  if (averageScore >= readyThreshold) {
    verdictReasons.push("Strong conceptual accuracy across evaluated questions.");
  } else if (averageScore < 2.0) {
    verdictReasons.push("Low overall answer quality across the interview.");
  }

  if (gradedCoverage < 0.7) {
    verdictReasons.push("Low graded coverage reduced readiness confidence.");
  }

  if (noGradeRatio > 0.4) {
    verdictReasons.push("High rate of irrelevant responses.");
  }

  if (maxConsecutiveNoGrade >= 3) {
    verdictReasons.push("Repeated consecutive irrelevant submissions detected.");
  }

  if (consistencyScore < 0.45) {
    verdictReasons.push("Inconsistent performance across answers.");
  }

  const weakSkills = Object.keys(skillBreakdown)
    .filter(skill => skillBreakdown[skill]?.level === "WEAK");

  if (weakSkills.length > 0) {
    verdictReasons.push(
      `Weak skill performance detected in: ${weakSkills.join(", ")}`
    );
  }

  if (!verdictReasons.length) {
    verdictReasons.push("Balanced performance with acceptable response consistency.");
  }

  return {
    readiness,
    verdictReasons,
    readyThreshold
  };
}

module.exports = { calculateReadiness };
