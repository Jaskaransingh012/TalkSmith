const User = require("../src/models/User");

class UserController {
    static async register(req, res){

        console.log("aagya bc ka")
        try {
            const {email,name} = req.body;
            if(!email){
                return res.status(400).json({ message: "Problem in frontend" });
            }

            const existingUser = await User.findOne({email});

            if(existingUser){
                console.log(existingUser)
                return res.status(200).json({ message: "User already exists" });
            }

            const user = await User.create({
                name,
                email,
            });

            return res.status(201).json(user);

            }


        catch (err) {
            console.error(err);
            res.status(500).json({ message: "Server error" });
        }
    }
    }


module.exports = UserController
// const User = require("../src/models/User");

const getUsers = async (req, res) => {
  const users = await User.find();
  res.json(users);
};

const createTestUser = async (req, res) => {
  const user = new User({
    name: "Abhiraj",
    email: "abhiraj@test.com",
    prepLevel: "beginner"
  });

  await user.save();
  res.status(201).json(user);
};

module.exports = {
  getUsers,
  createTestUser
};
