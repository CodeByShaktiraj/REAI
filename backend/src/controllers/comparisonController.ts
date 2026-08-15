import type { Request, Response } from "express";
import { z } from "zod";
import { asyncHandler, AppError } from "@/utils/errors";
import { comparisonService } from "@/services/comparisonService";

const compareQuerySchema = z.object({
  a: z.string().min(1),
  b: z.string().min(1),
});

export const comparisonController = {
  compare: asyncHandler(async (req: Request, res: Response) => {
    if (!req.auth) throw AppError.unauthorized();
    const { a, b } = compareQuerySchema.parse(req.query);
    const result = await comparisonService.compare(a, b, req.auth.userId);
    res.json({ success: true, data: result });
  }),
};
