import crypto from "node:crypto";
import { scanRepository } from "@/repositories/scanRepository";
import { AppError } from "@/utils/errors";

export const shareService = {
  async enableShare(scanId: string, ownerId: string): Promise<string> {
    const scan = await scanRepository.findByIdForOwner(scanId, ownerId);
    if (!scan) throw AppError.notFound("Scan not found");

    const token = crypto.randomBytes(16).toString("hex");
    await scanRepository.setShareToken(scanId, token);
    return token;
  },

  async disableShare(scanId: string, ownerId: string): Promise<void> {
    const scan = await scanRepository.findByIdForOwner(scanId, ownerId);
    if (!scan) throw AppError.notFound("Scan not found");
    await scanRepository.setShareToken(scanId, null);
  },

  async getSharedScan(token: string) {
    const scan = await scanRepository.findByShareToken(token);
    if (!scan) throw AppError.notFound("Shared report not found or link has been revoked");
    return scan;
  },
};
