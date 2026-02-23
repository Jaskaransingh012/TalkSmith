function analyzeTrend(history = []) {
  if (!Array.isArray(history) || history.length < 2) {
    return { trend: "INSUFFICIENT_DATA" };
  }

  const last = Number(history[history.length - 1].averageScore ?? 0);
  const prev = Number(history[history.length - 2].averageScore ?? 0);

  if (last > prev) return { trend: "IMPROVING" };
  if (last < prev) return { trend: "DECLINING" };
  return { trend: "STABLE" };
}

module.exports = { analyzeTrend };
