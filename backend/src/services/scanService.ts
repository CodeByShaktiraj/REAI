import { scanRepository } from "@/repositories/scanRepository";
import { userRepository } from "@/repositories/userRepository";
import { scanQueue } from "@/queue/scanQueue";
import { notificationService } from "@/services/notificationService";
import { AppError } from "@/utils/errors";
import type { ScanStatus } from "@/models/Scan";

const LOW_CREDIT_THRESHOLD = 5;

export const scanService = {
  async submitScan(ownerId: string, url: string) {
    const deducted = await userRepository.deductCredit(ownerId);
    if (!deducted) {
      throw AppError.badRequest(
        "You're out of scan credits. Contact support or wait for your monthly refresh."
      );
    }

    const scan = await scanRepository.create(ownerId, url);
    await scanQueue.add("process-scan", { scanId: scan.id, url, ownerId });

    const remaining = await userRepository.getCredits(ownerId);
    if (remaining !== null && remaining <= LOW_CREDIT_THRESHOLD) {
      await notificationService.notifyLowCredits(ownerId, remaining);
    }

    return scan;
  },

  async getScan(scanId: string, ownerId: string) {
    const scan = await scanRepository.findByIdForOwner(scanId, ownerId);
    if (!scan) throw AppError.notFound("Scan not found");
    return scan;
  },

  async listScans(
    ownerId: string,
    opts: { query?: string; favoritesOnly?: boolean; status?: ScanStatus } = {}
  ) {
    if (opts.query || opts.favoritesOnly || opts.status) {
      return scanRepository.searchForOwner(ownerId, opts);
    }
    return scanRepository.listForOwner(ownerId);
  },

  async setFavorite(scanId: string, ownerId: string, isFavorite: boolean) {
    const scan = await scanRepository.findByIdForOwner(scanId, ownerId);
    if (!scan) throw AppError.notFound("Scan not found");
    await scanRepository.setFavorite(scanId, ownerId, isFavorite);
  },
};
