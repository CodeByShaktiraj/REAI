import * as chromeLauncher from "chrome-launcher";
import { chromium } from "playwright";
import { logger } from "@/utils/logger";

export interface LighthouseAuditResult {
  id: string;
  title: string;
  score: number | null; // 0-1, null if not applicable
  displayValue?: string;
}

export interface PerformanceReport {
  score: number; // 0-100 overall performance category score
  metrics: {
    firstContentfulPaintMs?: number;
    largestContentfulPaintMs?: number;
    cumulativeLayoutShift?: number;
    timeToInteractiveMs?: number;
    totalBlockingTimeMs?: number;
    speedIndexMs?: number;
  };
  audits: LighthouseAuditResult[];
}

export interface AccessibilityReport {
  score: number; // 0-100 overall accessibility category score
  audits: LighthouseAuditResult[];
}

export interface LighthouseReport {
  performance: PerformanceReport;
  accessibility: AccessibilityReport;
}

const PERFORMANCE_AUDIT_IDS = [
  "first-contentful-paint",
  "largest-contentful-paint",
  "cumulative-layout-shift",
  "total-blocking-time",
  "speed-index",
  "render-blocking-resources",
  "uses-text-compression",
  "uses-optimized-images",
  "unminified-javascript",
  "unminified-css",
  "uses-responsive-images",
  "offscreen-images",
];

const ACCESSIBILITY_AUDIT_IDS = [
  "image-alt",
  "color-contrast",
  "heading-order",
  "html-has-lang",
  "aria-allowed-attr",
  "aria-required-attr",
  "button-name",
  "link-name",
  "label",
  "tabindex",
];

/**
 * Runs a real Lighthouse audit (performance + accessibility categories only)
 * against the target URL via a locally launched headless Chrome instance.
 * This is the same tool and methodology Chrome DevTools uses — it loads the
 * public page like a browser and measures it, nothing more.
 *
 * Reuses the Chromium binary Playwright already bundles (installed via
 * `npx playwright install chromium`) so no separate Chrome install is
 * required in dev or in the Docker image. Lighthouse still drives its own
 * browser process, isolated from the Playwright crawl session, and failures
 * here are non-fatal to the rest of the scan.
 */
export async function runLighthouseAudit(url: string): Promise<LighthouseReport | null> {
  let chrome: chromeLauncher.LaunchedChrome | undefined;
  try {
    chrome = await chromeLauncher.launch({
      chromePath: chromium.executablePath(),
      chromeFlags: ["--headless=new", "--no-sandbox", "--disable-gpu"],
    });

    // Lazy import: lighthouse ships as ESM and is only needed here.
    const lighthouse = (await import("lighthouse")).default;

    const runnerResult = await lighthouse(url, {
      port: chrome.port,
      output: "json",
      onlyCategories: ["performance", "accessibility"],
      logLevel: "error",
    });

    if (!runnerResult?.lhr) return null;
    const lhr = runnerResult.lhr;

    const performance: PerformanceReport = {
      score: Math.round((lhr.categories.performance?.score ?? 0) * 100),
      metrics: {
        firstContentfulPaintMs: lhr.audits["first-contentful-paint"]?.numericValue,
        largestContentfulPaintMs: lhr.audits["largest-contentful-paint"]?.numericValue,
        cumulativeLayoutShift: lhr.audits["cumulative-layout-shift"]?.numericValue,
        timeToInteractiveMs: lhr.audits["interactive"]?.numericValue,
        totalBlockingTimeMs: lhr.audits["total-blocking-time"]?.numericValue,
        speedIndexMs: lhr.audits["speed-index"]?.numericValue,
      },
      audits: PERFORMANCE_AUDIT_IDS.map((id) => toAuditResult(id, lhr.audits[id])).filter(
        (a): a is LighthouseAuditResult => a !== null
      ),
    };

    const accessibility: AccessibilityReport = {
      score: Math.round((lhr.categories.accessibility?.score ?? 0) * 100),
      audits: ACCESSIBILITY_AUDIT_IDS.map((id) => toAuditResult(id, lhr.audits[id])).filter(
        (a): a is LighthouseAuditResult => a !== null
      ),
    };

    return { performance, accessibility };
  } catch (err) {
    logger.warn({ err, url }, "Lighthouse audit failed (non-fatal, skipping)");
    return null;
  } finally {
    await chrome?.kill();
  }
}

function toAuditResult(
  id: string,
  audit: { id: string; title: string; score: number | null; displayValue?: string } | undefined
): LighthouseAuditResult | null {
  if (!audit) return null;
  return {
    id,
    title: audit.title,
    score: audit.score,
    displayValue: audit.displayValue,
  };
}
