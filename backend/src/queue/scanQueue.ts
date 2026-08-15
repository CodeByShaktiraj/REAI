import { Queue } from "bullmq";
import { redisConnection } from "@/config/redis";

export interface ScanJobData {
  scanId: string;
  url: string;
  ownerId: string;
}

export const SCAN_QUEUE_NAME = "scan-processing";

export const scanQueue = new Queue<ScanJobData>(SCAN_QUEUE_NAME, {
  connection: redisConnection,
  defaultJobOptions: {
    attempts: 2,
    backoff: { type: "exponential", delay: 5000 },
    removeOnComplete: { age: 3600 },
    removeOnFail: { age: 86400 },
  },
});
