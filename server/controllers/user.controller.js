const User = require("../src/models/User");

class UserController {
  static async register(req, res) {
    console.log("aagya bc ka");

    try {
      const { email, name } = req.body;

      if (!email) {
        return res.status(400).json({ message: "Problem in frontend" });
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
    const users = await User.find();
    res.json(users);
  }

  static async createTestUser(req, res) {
    const user = await User.create({
      name: "Abhiraj",
      email: "abhiraj@test.com",
      prepLevel: "beginner"
    });

    res.status(201).json(user);
  }
}

module.exports = UserController;
