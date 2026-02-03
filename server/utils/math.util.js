function clamp(value, min = 0, max = 10) {
  return Math.max(min, Math.min(max, value));
}

function avg(arr = []) {
  if (!arr.length) return 0;
  return arr.reduce((a, b) => a + b, 0) / arr.length;
}

module.exports = { clamp, avg };
