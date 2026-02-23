if (!process.env.JWT_SECRET) {
  throw new Error("JWT_SECRET not defined");
}

module.exports = {
  JWT_SECRET: process.env.JWT_SECRET,
  JWT_EXPIRES_IN: "7d",
  COOKIE_NAME: "ai_interview_token"
};
