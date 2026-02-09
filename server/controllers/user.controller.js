const User = require("../src/models/User");

class UserController {
  static async register(req, res) {
    try {
      const { email, name } = req.body;

      if (!email) {
        return res.status(400).json({ message: "Email is required" });
      }

      if (!name) {
        return res.status(400).json({ message: "Name is required" });
      }

      const existingUser = await User.findOne({ email });

      if (existingUser) {
        return res.status(200).json({ message: "User already exists" });
      }

      const user = await User.create({ name, email });
      return res.status(201).json(user);

    } catch (err) {
      console.error(err);
      return res.status(500).json({ message: "Server error" });
    }
  }

  static async getUsers(req, res) {
    try {
      const users = await User.find();
      return res.json(users);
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
        prepLevel: "beginner"
      });

      return res.status(201).json(user);
    } catch (err) {
      console.error(err);
      return res.status(500).json({ message: "Server error" });
    }
  }
}

module.exports = UserController;
