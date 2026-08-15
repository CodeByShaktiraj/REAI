import mongoose from "mongoose";
import { User } from "@/models/User";
import { Scan } from "@/models/Scan";
import { scanQueue } from "@/queue/scanQueue";
import { env } from "@/config/env";
import IORedis from "ioredis";

export const adminService = {
  async listUsers(limit = 100) {
    return User.find()
      .select("-passwordHash -refreshTokenHash")
      .sort({ createdAt: -1 })
      .limit(limit);
  },

  async listScans(limit = 100) {
    return Scan.find().populate("owner", "email name").sort({ createdAt: -1 }).limit(limit);
  },

  async getQueueStats() {
    const counts = await scanQueue.getJobCounts(
      "waiting",
      "active",
      "completed",
      "failed",
      "delayed"
    );
    return counts;
  },

  async getSystemHealth() {
    const mongoState = mongoose.connection.readyState; // 1 = connected
    const mongoStatus = mongoState === 1 ? "healthy" : "unhealthy";

    let redisStatus: "healthy" | "unhealthy" = "unhealthy";
    try {
      const client = new IORedis({
        host: env.REDIS_HOST,
        port: env.REDIS_PORT,
        maxRetriesPerRequest: 1,
        lazyConnect: true,
        connectTimeout: 2000,
      });
      await client.connect();
      await client.ping();
      redisStatus = "healthy";
      client.disconnect();
    } catch {
      redisStatus = "unhealthy";
    }

    const [userCount, scanCount, failedScanCount] = await Promise.all([
      User.countDocuments(),
      Scan.countDocuments(),
      Scan.countDocuments({ status: "failed" }),
    ]);

    const aiCostAgg = await Scan.aggregate<{
      _id: null;
      totalCostUsd: number;
      totalTokens: number;
      scansWithAiUsage: number;
    }>([
      { $match: { "aiUsage.estimatedCostUsd": { $exists: true } } },
      {
        $group: {
          _id: null,
          totalCostUsd: { $sum: "$aiUsage.estimatedCostUsd" },
          totalTokens: { $sum: "$aiUsage.totalTokens" },
          scansWithAiUsage: { $sum: 1 },
        },
      },
    ]);
    const aiCost = aiCostAgg[0] ?? { totalCostUsd: 0, totalTokens: 0, scansWithAiUsage: 0 };

    return {
      mongo: mongoStatus,
      redis: redisStatus,
      userCount,
      scanCount,
      failedScanCount,
      uptimeSeconds: Math.round(process.uptime()),
      aiCost: {
        totalCostUsd: Math.round(aiCost.totalCostUsd * 1_000_000) / 1_000_000,
        totalTokens: aiCost.totalTokens,
        scansWithAiUsage: aiCost.scansWithAiUsage,
      },
    };
  },
};
