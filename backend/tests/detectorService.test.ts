import { describe, expect, it } from "vitest";
import { detectTechnologies } from "@/detectors/detectorService";
import type { CrawlResult } from "@/types/detection";

function makeCrawl(overrides: Partial<CrawlResult> = {}): CrawlResult {
  return {
    url: "https://example.com",
    finalUrl: "https://example.com",
    statusCode: 200,
    html: "<html><body></body></html>",
    headers: {},
    cookies: [],
    scripts: [],
    stylesheets: [],
    robotsTxt: null,
    sitemapXml: null,
    tls: null,
    timingMs: 100,
    crawledAt: new Date().toISOString(),
    ...overrides,
  };
}

describe("detectTechnologies", () => {
  it("detects Next.js from __NEXT_DATA__ and marks it verified with two signals", () => {
    const crawl = makeCrawl({
      html: '<html><body><script id="__NEXT_DATA__">{}</script></body></html>',
      scripts: [{ src: "/_next/static/chunks/main.js" }],
    });

    const detections = detectTechnologies(crawl);
    const next = detections.find((d) => d.name === "Next.js");

    expect(next).toBeDefined();
    expect(next?.confidence).toBe("verified");
    expect(next?.evidence.length).toBeGreaterThanOrEqual(2);
  });

  it("returns no detections for a bare-bones page with no signals", () => {
    const detections = detectTechnologies(makeCrawl());
    expect(detections).toHaveLength(0);
  });

  it("marks a single weak signal as high_confidence, not verified", () => {
    const crawl = makeCrawl({ headers: { "x-powered-by": "Express" } });
    const detections = detectTechnologies(crawl);
    const express = detections.find((d) => d.name === "Express");
    expect(express?.confidence).toBe("high_confidence");
  });
});
