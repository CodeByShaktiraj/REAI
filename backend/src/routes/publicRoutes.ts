import { Router } from "express";
import rateLimit from "express-rate-limit";
import { scanController } from "@/controllers/scanController";

const router = Router();

// Shared links are unauthenticated by design, so rate-limit more tightly
// to prevent token-guessing abuse.
const publicLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 30,
  standardHeaders: true,
  legacyHeaders: false,
});

/**
 * @openapi
 * /api/public/scans/{token}:
 *   get:
 *     summary: View a shared scan report via its public token (no auth required)
 *     tags: [Public]
 */
router.get("/scans/:token", publicLimiter, scanController.getShared);

export default router;
