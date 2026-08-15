import { Router } from "express";
import { notificationController } from "@/controllers/notificationController";
import { requireAuth } from "@/middleware/auth";

const router = Router();

router.use(requireAuth);

/**
 * @openapi
 * /api/notifications:
 *   get:
 *     summary: List the current user's notifications
 *     tags: [Notifications]
 */
router.get("/", notificationController.list);

/**
 * @openapi
 * /api/notifications/read-all:
 *   post:
 *     summary: Mark all notifications as read
 *     tags: [Notifications]
 */
router.post("/read-all", notificationController.markAllRead);

/**
 * @openapi
 * /api/notifications/{id}/read:
 *   post:
 *     summary: Mark a single notification as read
 *     tags: [Notifications]
 */
router.post("/:id/read", notificationController.markRead);

export default router;
