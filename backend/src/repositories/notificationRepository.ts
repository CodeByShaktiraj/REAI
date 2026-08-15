import { Notification } from "@/models/Notification";

export const notificationRepository = {
  async create(data: {
    owner: string;
    type: "scan_completed" | "scan_failed" | "credits_low";
    message: string;
    scan?: string;
  }) {
    return Notification.create(data);
  },

  async listForOwner(ownerId: string, limit = 50) {
    return Notification.find({ owner: ownerId }).sort({ createdAt: -1 }).limit(limit);
  },

  async countUnread(ownerId: string): Promise<number> {
    return Notification.countDocuments({ owner: ownerId, read: false });
  },

  async markRead(id: string, ownerId: string): Promise<void> {
    await Notification.updateOne({ _id: id, owner: ownerId }, { read: true });
  },

  async markAllRead(ownerId: string): Promise<void> {
    await Notification.updateMany({ owner: ownerId, read: false }, { read: true });
  },
};
