function logInterviewEvent(event, meta = {}) {
  const payload = {
    timestamp: new Date().toISOString(),
    service: "interview-backend",
    event,
    ...meta
  };

  console.log(JSON.stringify(payload));
}

module.exports = { logInterviewEvent };
