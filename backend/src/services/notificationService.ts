import { notificationRepository } from "@/repositories/notificationRepository";

export const notificationService = {
  async notifyScanCompleted(ownerId: string, scanId: string, url: string) {
    await notificationRepository.create({
      owner: ownerId,
      type: "scan_completed",
      message: `Scan of ${url} completed.`,
      scan: scanId,
    });
  },

  async notifyScanFailed(ownerId: string, scanId: string, url: string, reason?: string) {
    await notificationRepository.create({
      owner: ownerId,
      type: "scan_failed",
      message: `Scan of ${url} failed${reason ? `: ${reason}` : "."}`,
      scan: scanId,
    });
  },

  async notifyLowCredits(ownerId: string, remaining: number) {
    await notificationRepository.create({
      owner: ownerId,
      type: "credits_low",
      message: `Only ${remaining} scan credit${remaining === 1 ? "" : "s"} remaining.`,
    });
  },

  async list(ownerId: string) {
    const [items, unreadCount] = await Promise.all([
      notificationRepository.listForOwner(ownerId),
      notificationRepository.countUnread(ownerId),
    ]);
    return { items, unreadCount };
  },

  async markRead(id: string, ownerId: string) {
    await notificationRepository.markRead(id, ownerId);
  },

  async markAllRead(ownerId: string) {
    await notificationRepository.markAllRead(ownerId);
  },
};
