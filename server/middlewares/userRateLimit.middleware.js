const WINDOW_MS = 60 * 1000;
const MAX_REQUESTS = 15;
const requestMap = new Map();

function userRateLimit(req, res, next) {
  const userId = req.user?.id;
  if (!userId) {
    return next();
  }

  const now = Date.now();
  const timestamps = requestMap.get(userId) || [];
  const validTimestamps = timestamps.filter((ts) => now - ts < WINDOW_MS);

  validTimestamps.push(now);
  requestMap.set(userId, validTimestamps);

  if (validTimestamps.length > MAX_REQUESTS) {
    return res.status(429).json({
      message: "Too many requests for this user. Please slow down."
    });
  }

  return next();
}

module.exports = { userRateLimit };
