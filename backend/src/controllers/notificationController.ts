import type { Request, Response } from "express";
import { asyncHandler, AppError } from "@/utils/errors";
import { notificationService } from "@/services/notificationService";

export const notificationController = {
  list: asyncHandler(async (req: Request, res: Response) => {
    if (!req.auth) throw AppError.unauthorized();
    const result = await notificationService.list(req.auth.userId);
    res.json({ success: true, data: result });
  }),

  markRead: asyncHandler(async (req: Request, res: Response) => {
    if (!req.auth) throw AppError.unauthorized();
    await notificationService.markRead(req.params.id, req.auth.userId);
    res.json({ success: true, data: null });
  }),

  markAllRead: asyncHandler(async (req: Request, res: Response) => {
    if (!req.auth) throw AppError.unauthorized();
    await notificationService.markAllRead(req.auth.userId);
    res.json({ success: true, data: null });
  }),
};
