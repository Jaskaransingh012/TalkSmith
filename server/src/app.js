const express = require("express");
const helmet = require("helmet");
const cookieParser = require("cookie-parser");
const mongoose = require("mongoose");
const app = express();

// Serverless-safe DB connection: cache the promise so it only connects once
// across warm invocations, and every request waits for the connection.
let _dbPromise = null;
app.use(async (req, res, next) => {
  if (mongoose.connection.readyState === 1) return next();
  try {
    if (!_dbPromise) {
      _dbPromise = mongoose.connect(process.env.MONGO_URI);
    }
    await _dbPromise;
    next();
  } catch (e) {
    _dbPromise = null; // reset so next request retries
    console.error("DB connection error:", e.message);
    return res.status(503).json({ status: "error", db: "disconnected" });
  }
});

app.use(helmet());
app.use(cookieParser());
app.use(express.json({ limit: "1mb" }));

// Developer-safety checks for common API testing mistakes
app.use((req, res, next) => {
  const rawUrl = req.originalUrl || "";

  // Reject malformed URLs with encoded newlines or raw newline characters
  if (rawUrl.includes("%0A") || rawUrl.includes("%0D") || /\r|\n/.test(rawUrl)) {
    return res.status(400).json({
      message: "Malformed URL: remove newline characters",
      hint: "Check for trailing newlines in your request URL"
    });
  }

  // GET requests should not send a body
  const contentLength = Number(req.headers["content-length"] || 0);
  if (req.method === "GET" && contentLength > 0) {
    return res.status(400).json({
      message: "GET requests must not include a request body",
      hint: "Move body data to query params instead"
    });
  }

  // Warn if the Host header port does not match the server port
  const host = req.headers.host || "";
  const hostPort = host.includes(":") ? host.split(":").pop() : "";
  const activePort = String(req.app.locals.port || "");
  if (hostPort && activePort && hostPort !== activePort) {
    console.warn(
      `⚠️  Port mismatch: request Host is ${hostPort} but server is on ${activePort}`
    );
  }

  return next();
});

// Routes
app.use("/api/auth", require("../routes/auth.routes"));
app.use("/api/users", require("../routes/user.routes"));
app.use("/api/interview", require("../routes/interview.routes"));
app.use("/api/interview/session", require("../routes/interviewSession.routes"));
// Alias session routes for convenience: /api/interview/start and /api/interview/:sessionId/question
app.use("/api/interview", require("../routes/interviewSession.routes"));

// Health check (includes DB status)
app.get("/", (req, res) => {
  const dbReady = mongoose.connection.readyState === 1;
  res.status(dbReady ? 200 : 503).json({
    status: "ok",
    db: dbReady ? "connected" : "disconnected"
  });
});

// JSON 404 handler for unmatched routes
app.use((req, res) => {
  res.status(404).json({
    message: "Route not found",
    hint: "Check method and path (no trailing newlines). Server defaults to port 8080."
  });
});

// Centralized error middleware (must be last)
// Catches both synchronous and asynchronous errors thrown in route handlers
app.use((err, req, res, next) => {
  console.error("[Error]", {
    name: err.name,
    message: err.message,
    status: err.status || err.statusCode || 500,
    path: req.path,
    method: req.method,
    timestamp: new Date().toISOString()
  });

  const status = err.status || err.statusCode || 500;
  const message =
    status === 500 && process.env.NODE_ENV === "production"
      ? "Internal Server Error"
      : err.message || "An error occurred";

  res.status(status).json({
    message,
    ...(process.env.NODE_ENV !== "production" && { error: err.name })
  });
});

module.exports = app;
