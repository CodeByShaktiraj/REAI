import { Router } from "express";
import { adminController } from "@/controllers/adminController";
import { requireAuth, requireRole } from "@/middleware/auth";

const router = Router();

router.use(requireAuth, requireRole("admin"));

/**
 * @openapi
 * /api/admin/users:
 *   get:
 *     summary: List all users (admin only)
 *     tags: [Admin]
 */
router.get("/users", adminController.listUsers);

/**
 * @openapi
 * /api/admin/scans:
 *   get:
 *     summary: List all scans across all users (admin only)
 *     tags: [Admin]
 */
router.get("/scans", adminController.listScans);

/**
 * @openapi
 * /api/admin/queue:
 *   get:
 *     summary: BullMQ scan-processing queue job counts (admin only)
 *     tags: [Admin]
 */
router.get("/queue", adminController.queueStats);

/**
 * @openapi
 * /api/admin/health:
 *   get:
 *     summary: System health - Mongo/Redis status, counts, uptime (admin only)
 *     tags: [Admin]
 */
router.get("/health", adminController.systemHealth);

export default router;
