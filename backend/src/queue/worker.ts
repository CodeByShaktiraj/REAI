import "dotenv/config";
import { Worker, type Job } from "bullmq";
import { redisConnection } from "@/config/redis";
import { connectDatabase } from "@/config/database";
import { logger } from "@/utils/logger";
import { SCAN_QUEUE_NAME, type ScanJobData } from "@/queue/scanQueue";
import { scanRepository } from "@/repositories/scanRepository";
import { crawlUrl } from "@/crawler/crawlerService";
import { detectTechnologies } from "@/detectors/detectorService";
import { explainDetections } from "@/ai/explanationService";
import { generateArchitecture } from "@/analyzers/architectureGenerator";
import { analyzeSecurity } from "@/analyzers/securityAnalyzer";
import { analyzeSeo } from "@/analyzers/seoAnalyzer";
import { analyzeDns } from "@/analyzers/dnsAnalyzer";
import { runLighthouseAudit } from "@/analyzers/lighthouseAnalyzer";
import { notificationService } from "@/services/notificationService";
import { userRepository } from "@/repositories/userRepository";
import {
  CREDIT_REFRESH_QUEUE_NAME,
  MONTHLY_CREDIT_ALLOWANCE,
  scheduleCreditRefresh,
} from "@/queue/creditRefreshQueue";

async function processScan(job: Job<ScanJobData>) {
  const { scanId, url, ownerId } = job.data;
  logger.info({ scanId, url }, "Processing scan job");

  try {
    await scanRepository.setStatus(scanId, "crawling");
    const crawl = await crawlUrl(url);
    await scanRepository.saveCrawlResult(scanId, {
      finalUrl: crawl.finalUrl,
      statusCode: crawl.statusCode,
      headers: crawl.headers,
      robotsTxt: crawl.robotsTxt ?? undefined,
      sitemapXml: crawl.sitemapXml ?? undefined,
      tls: crawl.tls ?? undefined,
      crawledAt: new Date(crawl.crawledAt),
      timingMs: crawl.timingMs,
    });

    await scanRepository.setStatus(scanId, "analyzing");
    const rawDetections = detectTechnologies(crawl);
    const { detections, usage: aiUsage } = await explainDetections(rawDetections);
    await scanRepository.saveDetections(scanId, detections);
    if (aiUsage) await scanRepository.saveAiUsage(scanId, aiUsage);

    const architecture = generateArchitecture(detections);
    await scanRepository.saveArchitecture(scanId, architecture);

    const security = analyzeSecurity(crawl);
    const seo = analyzeSeo(crawl);
    let dns: Awaited<ReturnType<typeof analyzeDns>> | null = null;
    try {
      dns = await analyzeDns(new URL(crawl.finalUrl).hostname);
    } catch (err) {
      logger.warn({ err, scanId }, "DNS analysis failed (non-fatal)");
    }

    const lighthouse = await runLighthouseAudit(crawl.finalUrl);

    await scanRepository.saveAnalysis(scanId, {
      security,
      seo,
      dns,
      performance: lighthouse?.performance ?? null,
      accessibility: lighthouse?.accessibility ?? null,
    });

    await scanRepository.setStatus(scanId, "completed");
    await notificationService.notifyScanCompleted(ownerId, scanId, url);
    logger.info({ scanId }, "Scan completed");
  } catch (err) {
    logger.error({ err, scanId }, "Scan failed");
    const reason = err instanceof Error ? err.message : "Unknown error";
    await scanRepository.setStatus(scanId, "failed", reason);
    await notificationService.notifyScanFailed(ownerId, scanId, url, reason);
    throw err;
  }
}

async function processCreditRefresh() {
  const refreshedCount = await userRepository.refreshMonthlyCredits(
    MONTHLY_CREDIT_ALLOWANCE,
    new Date()
  );
  if (refreshedCount > 0) {
    logger.info({ refreshedCount }, "Monthly credit refresh applied");
  }
}

async function main() {
  await connectDatabase();

  const scanWorker = new Worker<ScanJobData>(SCAN_QUEUE_NAME, processScan, {
    connection: redisConnection,
    concurrency: 2,
  });
  scanWorker.on("failed", (job, err) => {
    logger.error({ jobId: job?.id, err }, "Scan job failed permanently");
  });

  const creditWorker = new Worker(CREDIT_REFRESH_QUEUE_NAME, processCreditRefresh, {
    connection: redisConnection,
    concurrency: 1,
  });
  creditWorker.on("failed", (job, err) => {
    logger.error({ jobId: job?.id, err }, "Credit refresh job failed");
  });

  await scheduleCreditRefresh();

  logger.info("Scan worker and credit-refresh worker started");
}

main().catch((err) => {
  logger.error({ err }, "Worker failed to start");
  process.exit(1);
});
