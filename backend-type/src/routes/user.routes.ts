import { Router } from 'express';
import { userController } from '../controller/user/user.controller';
import { requireAuth } from '../middleware/auth.middleware';

const router = Router();

router.post("/sync-user", requireAuth, userController.syncUserWithClerk);
router.get("/profile", requireAuth, userController.getUserProfile);

export default router;