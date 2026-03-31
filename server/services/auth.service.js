const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");
const User = require("../models/User.model.js");
const { JWT_SECRET, JWT_EXPIRES_IN } = require("../config/jwtConfig");

function ensureJwtSecret() {
  if (!JWT_SECRET) {
    throw new Error("JWT_SECRET is not configured");
  }
}

function generateToken(user) {
  ensureJwtSecret();
  return jwt.sign(
    {
      id: user._id,
      role: user.role
    },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );
}

async function registerUser({ name, email, password, role = "junior" }) {
  if (!email || !password) {
    throw new Error("Email and password are required");
  }

  const normalizedEmail = String(email).toLowerCase().trim();
  const existingUser = await User.findOne({ email: normalizedEmail });
  if (existingUser) {
    const error = new Error("User already exists");
    error.statusCode = 409;
    throw error;
  }

  const user = await User.create({
    name: name || normalizedEmail.split("@")[0],
    email: normalizedEmail,
    password,
    role
  });

  return user;
}

async function validateCredentials({ email, password }) {
  if (!email || !password) {
    throw new Error("Email and password are required");
  }

  const normalizedEmail = String(email).toLowerCase().trim();
  const user = await User.findOne({ email: normalizedEmail }).select("+password");

  if (!user) {
    const error = new Error("Invalid credentials");
    error.statusCode = 401;
    throw error;
  }

  const isValid = await bcrypt.compare(password, user.password);
  if (!isValid) {
    const error = new Error("Invalid credentials");
    error.statusCode = 401;
    throw error;
  }

  return user;
}

module.exports = {
  generateToken,
  registerUser,
  validateCredentials
};
