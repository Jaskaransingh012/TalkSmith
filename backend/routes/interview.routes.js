import e from "express";
import { Router } from "express";
import { createInterview, getInterviewById, getInterviews } from "../controllers/interview/interview.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";


const router = Router();

router.post("/generate-interview",requireAuth, createInterview);
router.get("/get-interview/:id", requireAuth,getInterviewById);
router.get("/get-interviews",requireAuth, getInterviews);

export default router;