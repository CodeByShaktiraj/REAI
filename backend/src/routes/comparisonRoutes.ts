import { Router } from "express";
import { comparisonController } from "@/controllers/comparisonController";
import { requireAuth } from "@/middleware/auth";

const router = Router();

router.use(requireAuth);

/**
 * @openapi
 * /api/compare:
 *   get:
 *     summary: Compare two completed scans by id (query params a, b)
 *     tags: [Comparison]
 */
router.get("/", comparisonController.compare);

export default router;
