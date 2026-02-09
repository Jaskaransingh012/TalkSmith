const express = require("express");
const app = express();

app.use(express.json());

// Routes
app.use("/api/users", require("../routes/user.routes"));
app.use("/api/interview", require("../routes/interview.routes"));
app.use("/api/interview/session", require("../routes/interviewSession.routes"));

// Health check
app.get("/", (req, res) => {
  res.send("Server is running");
});

module.exports = app;
