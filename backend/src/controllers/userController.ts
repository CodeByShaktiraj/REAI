import type { Request, Response } from "express";
import { asyncHandler, AppError } from "@/utils/errors";
import { userService } from "@/services/userService";

export const userController = {
  me: asyncHandler(async (req: Request, res: Response) => {
    if (!req.auth) throw AppError.unauthorized();
    const profile = await userService.getProfile(req.auth.userId);
    res.json({ success: true, data: profile });
  }),
};
