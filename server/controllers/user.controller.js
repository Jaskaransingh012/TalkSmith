const User = require("../models/User.model.js");
const { sanitizeUser, sanitizeUsers } = require("../utils/sanitizeUser");

class UserController {
  static async register(req, res) {
    try {
      const { email, name, password, role } = req.body;

      if (!email) {
        return res.status(400).json({ message: "Email is required" });
      }

      if (!password) {
        return res.status(400).json({ message: "Password is required" });
      }

      const normalizedEmail = String(email).toLowerCase().trim();

      const existingUser = await User.findOne({ email: normalizedEmail });

      if (existingUser) {
        return res.status(409).json({ message: "User already exists" });
      }

      const user = await User.create({
        name: name || normalizedEmail.split("@")[0],
        email: normalizedEmail,
        password,
        role
      });
      return res.status(201).json({
        message: "User registered successfully",
        user: sanitizeUser(user)
      });

    } catch (err) {
      console.error(err);
      return res.status(500).json({ message: "Server error" });
    }
  }

  static async getUsers(req, res) {
    try {
      const users = await User.find();
      return res.json({
        message: "Users retrieved successfully",
        users: sanitizeUsers(users)
      });
    } catch (err) {
      console.error(err);
      return res.status(500).json({ message: "Server error" });
    }
  }

  static async createTestUser(req, res) {
    try {
      const user = await User.create({
        name: "Abhiraj",
        email: "abhiraj@test.com",
        password: "ChangeMe@123",
        prepLevel: "beginner"
      });

      return res.status(201).json({
        message: "Test user created successfully",
        user: sanitizeUser(user)
      });
    } catch (err) {
      console.error(err);
      return res.status(500).json({ message: "Server error" });
    }
  }
}

module.exports = UserController;
