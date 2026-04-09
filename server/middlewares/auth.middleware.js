const { verifyToken } = require("@clerk/backend");

const requireAuth = async(req, res, next) => {
  try{
    const header = req.headers.authorization;
    if (!header) return res.status(401).json({ message: "No token" });
    const token = header.split(" ")[1];
    
    const payload = await verifyToken(token, {
      secretKey: process.env.CLERK_SECRET_KEY,
    });

    req.user = payload;
    next();
  }catch{
    return res.status(401).json({ message: "Invalid token" });
  }
};

module.exports = { requireAuth, protect: requireAuth };
