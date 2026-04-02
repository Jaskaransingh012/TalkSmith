import { Router } from "express";
import { evaluateCode } from "../controllers/interview/Evalutaion.controller.js";

const router = Router();

router.post("/evaluate-code",evaluateCode);

export default router;