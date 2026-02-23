const {
  COOKIE_NAME
} = require("../config/jwtConfig");
const {
  generateToken,
  registerUser,
  validateCredentials
} = require("../services/auth.service");

const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict",
  maxAge: 7 * 24 * 60 * 60 * 1000
};

async function register(req, res) {
  try {
    const { name, email, password, role } = req.body || {};
    const user = await registerUser({ name, email, password, role });
    const token = generateToken(user);

    return res
      .cookie(COOKIE_NAME, token, COOKIE_OPTIONS)
      .status(201)
      .json({
        message: "User registered successfully",
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role
        }
      });
  } catch (err) {
    return res.status(err.statusCode || 400).json({
      message: err.message || "Registration failed"
    });
  }
}

async function login(req, res) {
  try {
    const { email, password } = req.body || {};
    const user = await validateCredentials({ email, password });
    const token = generateToken(user);

    return res
      .cookie(COOKIE_NAME, token, COOKIE_OPTIONS)
      .status(200)
      .json({
        message: "Login successful",
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role
        }
      });
  } catch (err) {
    return res.status(err.statusCode || 401).json({
      message: err.message || "Login failed"
    });
  }
}

function logout(req, res) {
  return res
    .clearCookie(COOKIE_NAME, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict"
    })
    .status(200)
    .json({ message: "Logout successful" });
}

module.exports = {
  register,
  login,
  logout
};
