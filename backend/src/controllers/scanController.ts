import type { Request, Response } from "express";
import { z } from "zod";
import { asyncHandler, AppError } from "@/utils/errors";
import { scanService } from "@/services/scanService";
import { exportService } from "@/services/exportService";
import { shareService } from "@/services/shareService";

const submitScanSchema = z.object({
  url: z.string().url("Must be a valid http(s) URL"),
});

const exportFormatSchema = z.enum(["json", "csv", "pdf"]);

export const scanController = {
  submit: asyncHandler(async (req: Request, res: Response) => {
    if (!req.auth) throw AppError.unauthorized();
    const { url } = submitScanSchema.parse(req.body);
    const scan = await scanService.submitScan(req.auth.userId, url);
    res.status(202).json({ success: true, data: { id: scan.id, status: scan.status } });
  }),

  get: asyncHandler(async (req: Request, res: Response) => {
    if (!req.auth) throw AppError.unauthorized();
    const scan = await scanService.getScan(req.params.id, req.auth.userId);
    res.json({ success: true, data: scan });
  }),

  list: asyncHandler(async (req: Request, res: Response) => {
    if (!req.auth) throw AppError.unauthorized();
    const { q, favorites, status } = z
      .object({
        q: z.string().optional(),
        favorites: z.coerce.boolean().optional(),
        status: z
          .enum(["queued", "crawling", "analyzing", "completed", "failed"])
          .optional(),
      })
      .parse(req.query);
    const scans = await scanService.listScans(req.auth.userId, {
      query: q,
      favoritesOnly: favorites,
      status,
    });
    res.json({ success: true, data: scans });
  }),

  setFavorite: asyncHandler(async (req: Request, res: Response) => {
    if (!req.auth) throw AppError.unauthorized();
    const { isFavorite } = z.object({ isFavorite: z.boolean() }).parse(req.body);
    await scanService.setFavorite(req.params.id, req.auth.userId, isFavorite);
    res.json({ success: true, data: null });
  }),

  export: asyncHandler(async (req: Request, res: Response) => {
    if (!req.auth) throw AppError.unauthorized();
    const format = exportFormatSchema.parse(req.params.format);
    const scan = await scanService.getScan(req.params.id, req.auth.userId);
    if (scan.status !== "completed") {
      throw AppError.badRequest("Scan must be completed before it can be exported");
    }

    const filename = `reai-report-${scan.id}.${format}`;

    if (format === "json") {
      res.setHeader("Content-Type", "application/json");
      res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
      res.send(exportService.toJson(scan));
      return;
    }
    if (format === "csv") {
      res.setHeader("Content-Type", "text/csv");
      res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
      res.send(exportService.toCsv(scan));
      return;
    }
    // pdf
    const pdf = await exportService.toPdf(scan);
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
    res.send(pdf);
  }),

  enableShare: asyncHandler(async (req: Request, res: Response) => {
    if (!req.auth) throw AppError.unauthorized();
    const token = await shareService.enableShare(req.params.id, req.auth.userId);
    res.json({ success: true, data: { shareToken: token } });
  }),

  disableShare: asyncHandler(async (req: Request, res: Response) => {
    if (!req.auth) throw AppError.unauthorized();
    await shareService.disableShare(req.params.id, req.auth.userId);
    res.json({ success: true, data: null });
  }),

  getShared: asyncHandler(async (req: Request, res: Response) => {
    const scan = await shareService.getSharedScan(req.params.token);
    res.json({ success: true, data: scan });
  }),
};
