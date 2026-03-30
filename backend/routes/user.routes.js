import express from 'express';
import { requireAuth } from '../middleware/auth.middleware.js';

import { syncUser } from '../controllers/user/user.controller.js';


const router = express.Router();

router.post("/sync-user", requireAuth, syncUser);

router.get("/profile", requireAuth, (req,res)=>{
  res.json({
    message: "Protected route",
    userId: req.auth.sub
  });
});

export default router;