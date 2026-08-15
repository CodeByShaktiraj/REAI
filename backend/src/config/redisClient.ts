import IORedis from "ioredis";
import { env } from "@/config/env";

/**
 * A general-purpose Redis client, separate from BullMQ's own connection.
 * Used for short-lived, non-queue data like one-time OAuth exchange codes.
 */
export const redisClient = new IORedis({
  host: env.REDIS_HOST,
  port: env.REDIS_PORT,
  maxRetriesPerRequest: null,
});
