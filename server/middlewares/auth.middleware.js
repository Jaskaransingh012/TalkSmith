const jwt = require("jsonwebtoken");
const { JWT_SECRET, COOKIE_NAME } = require("../config/jwtConfig");

function getTokenFromRequest(req) {
  const cookieToken = req.cookies?.[COOKIE_NAME];
  if (cookieToken) return cookieToken;

  const authHeader = req.headers.authorization || "";
  if (authHeader.startsWith("Bearer ")) {
    return authHeader.slice(7);
  }

  return null;
}

function protect(req, res, next) {
  if (!JWT_SECRET) {
    return res.status(500).json({ message: "JWT auth is not configured" });
  }

  const token = getTokenFromRequest(req);

  if (!token) {
    return res.status(401).json({ message: "Not authenticated" });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = {
      id: decoded.id,
      role: decoded.role
    };
    return next();
  } catch (err) {
    return res.status(401).json({ message: "Invalid token" });
  }
}

module.exports = { protect };
