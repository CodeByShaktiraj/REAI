import { Router } from "express";
import rateLimit from "express-rate-limit";
import { scanController } from "@/controllers/scanController";
import { requireAuth } from "@/middleware/auth";
import { env } from "@/config/env";

const router = Router();

const scanLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: env.SCAN_RATE_LIMIT_PER_HOUR,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, error: { message: "Scan rate limit exceeded, try again later" } },
});

router.use(requireAuth);

/**
 * @openapi
 * /api/scans:
 *   post:
 *     summary: Submit a URL for analysis
 *     tags: [Scans]
 *   get:
 *     summary: List the current user's scans
 *     tags: [Scans]
 */
router.post("/", scanLimiter, scanController.submit);
router.get("/", scanController.list);

/**
 * @openapi
 * /api/scans/{id}/favorite:
 *   patch:
 *     summary: Toggle favorite status for a scan
 *     tags: [Scans]
 */
router.patch("/:id/favorite", scanController.setFavorite);

/**
 * @openapi
 * /api/scans/{id}:
 *   get:
 *     summary: Get a scan report by id
 *     tags: [Scans]
 */
router.get("/:id", scanController.get);

/**
 * @openapi
 * /api/scans/{id}/export/{format}:
 *   get:
 *     summary: Export a completed scan report as json, csv, or pdf
 *     tags: [Scans]
 */
router.get("/:id/export/:format", scanController.export);

/**
 * @openapi
 * /api/scans/{id}/share:
 *   post:
 *     summary: Generate a public shareable link for a scan
 *     tags: [Scans]
 *   delete:
 *     summary: Revoke a scan's public shareable link
 *     tags: [Scans]
 */
router.post("/:id/share", scanController.enableShare);
router.delete("/:id/share", scanController.disableShare);

export default router;
