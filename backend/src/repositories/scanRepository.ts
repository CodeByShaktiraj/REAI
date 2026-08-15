import { Scan, type ScanDoc, type ScanStatus } from "@/models/Scan";
import type { Detection } from "@/types/detection";
import type { HydratedDocument } from "mongoose";

export const scanRepository = {
  async create(ownerId: string, url: string): Promise<HydratedDocument<ScanDoc>> {
    return Scan.create({ owner: ownerId, url, status: "queued" });
  },

  async findById(id: string): Promise<HydratedDocument<ScanDoc> | null> {
    return Scan.findById(id);
  },

  async findByIdForOwner(
    id: string,
    ownerId: string
  ): Promise<HydratedDocument<ScanDoc> | null> {
    return Scan.findOne({ _id: id, owner: ownerId });
  },

  async listForOwner(ownerId: string, limit = 20): Promise<HydratedDocument<ScanDoc>[]> {
    return Scan.find({ owner: ownerId }).sort({ createdAt: -1 }).limit(limit);
  },

  async setStatus(id: string, status: ScanStatus, error?: string): Promise<void> {
    await Scan.updateOne({ _id: id }, { status, error: error ?? null });
  },

  async saveCrawlResult(id: string, crawl: ScanDoc["crawl"]): Promise<void> {
    await Scan.updateOne({ _id: id }, { crawl });
  },

  async saveDetections(id: string, detections: Detection[]): Promise<void> {
    await Scan.updateOne({ _id: id }, { detections });
  },

  async saveArchitecture(id: string, architecture: ScanDoc["architecture"]): Promise<void> {
    await Scan.updateOne({ _id: id }, { architecture });
  },

  async saveAiUsage(id: string, aiUsage: ScanDoc["aiUsage"]): Promise<void> {
    await Scan.updateOne({ _id: id }, { aiUsage });
  },

  async saveAnalysis(
    id: string,
    analysis: {
      security?: unknown;
      seo?: unknown;
      dns?: unknown;
      accessibility?: unknown;
      performance?: unknown;
    }
  ): Promise<void> {
    await Scan.updateOne({ _id: id }, analysis);
  },

  async setShareToken(id: string, token: string | null): Promise<void> {
    await Scan.updateOne({ _id: id }, { shareToken: token });
  },

  async findByShareToken(token: string): Promise<HydratedDocument<ScanDoc> | null> {
    return Scan.findOne({ shareToken: token });
  },

  async setFavorite(id: string, ownerId: string, isFavorite: boolean): Promise<void> {
    await Scan.updateOne({ _id: id, owner: ownerId }, { isFavorite });
  },

  async searchForOwner(
    ownerId: string,
    opts: { query?: string; favoritesOnly?: boolean; status?: ScanStatus; limit?: number }
  ): Promise<HydratedDocument<ScanDoc>[]> {
    const filter: Record<string, unknown> = { owner: ownerId };
    if (opts.query) filter.url = { $regex: escapeRegex(opts.query), $options: "i" };
    if (opts.favoritesOnly) filter.isFavorite = true;
    if (opts.status) filter.status = opts.status;

    return Scan.find(filter)
      .sort({ createdAt: -1 })
      .limit(opts.limit ?? 50);
  },

  async countThisMonthForOwner(ownerId: string): Promise<number> {
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);
    return Scan.countDocuments({ owner: ownerId, createdAt: { $gte: startOfMonth } });
  },
};

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
