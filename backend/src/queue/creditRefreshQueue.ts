import { Queue } from "bullmq";
import { redisConnection } from "@/config/redis";

export const CREDIT_REFRESH_QUEUE_NAME = "credit-refresh";
export const MONTHLY_CREDIT_ALLOWANCE = 50;

export const creditRefreshQueue = new Queue(CREDIT_REFRESH_QUEUE_NAME, {
  connection: redisConnection,
});

/**
 * Registers the recurring job. Idempotent — BullMQ dedupes repeatable jobs
 * with the same name+pattern, so calling this on every worker boot is safe.
 * Runs daily; the repository query only actually refreshes users whose last
 * refresh was in an earlier calendar month, so daily is just "check
 * frequently enough that no one waits more than a day past their renewal".
 */
export async function scheduleCreditRefresh(): Promise<void> {
  await creditRefreshQueue.add(
    "refresh-monthly-credits",
    {},
    {
      repeat: { pattern: "0 3 * * *" }, // daily at 03:00
      jobId: "monthly-credit-refresh",
    }
  );
}
