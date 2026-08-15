import type { Request, Response } from "express";
import { asyncHandler } from "@/utils/errors";
import { adminService } from "@/services/adminService";

export const adminController = {
  listUsers: asyncHandler(async (_req: Request, res: Response) => {
    const users = await adminService.listUsers();
    res.json({ success: true, data: users });
  }),

  listScans: asyncHandler(async (_req: Request, res: Response) => {
    const scans = await adminService.listScans();
    res.json({ success: true, data: scans });
  }),

  queueStats: asyncHandler(async (_req: Request, res: Response) => {
    const stats = await adminService.getQueueStats();
    res.json({ success: true, data: stats });
  }),

  systemHealth: asyncHandler(async (_req: Request, res: Response) => {
    const health = await adminService.getSystemHealth();
    res.json({ success: true, data: health });
  }),
};
