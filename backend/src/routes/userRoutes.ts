import { Router } from "express";
import { userController } from "@/controllers/userController";
import { requireAuth } from "@/middleware/auth";

const router = Router();

router.use(requireAuth);

/**
 * @openapi
 * /api/users/me:
 *   get:
 *     summary: Get the current user's profile, credits, and monthly usage
 *     tags: [Users]
 */
router.get("/me", userController.me);

export default router;
