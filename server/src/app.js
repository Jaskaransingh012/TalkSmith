const userRoutes = require('../routes/user.routes')

const express=require("express");
const app=express();
app.use(express.json());
const User = require("./models/User");

app.get("/",(req,res)=>{
  res.send("Server is running");
});

app.get("/users", async (req, res) => {
  const users = await User.find();
  res.json(users);
});

const user = require("./models/User");  
app.use(
  "/api/interview",
  require("../routes/interview.routes")
);

app.use("/api/user", userRoutes);

app.post("/test-user",async(req,res)=>{
  try{
    const user=new User({
      name:"Abhiraj",
      email:"abhiraj@test.com",
      prepLevel:"beginner",
    });
    await user.save();

    res.status(201).json({
      message:"User created succssfully",
      user,
    });
  }catch(err){
    res.status(500).json({error:err.message});
  }
});
module.exports=app;