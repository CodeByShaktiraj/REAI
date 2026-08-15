import { describe, expect, it } from "vitest";
import { analyzeSeo } from "@/analyzers/seoAnalyzer";
import type { CrawlResult } from "@/types/detection";

function makeCrawl(html: string, overrides: Partial<CrawlResult> = {}): CrawlResult {
  return {
    url: "https://example.com",
    finalUrl: "https://example.com",
    statusCode: 200,
    html,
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

describe("analyzeSeo", () => {
  it("extracts title, meta description, and canonical", () => {
    const html = `
      <html><head>
        <title>Example Domain</title>
        <meta name="description" content="An example page for testing.">
        <link rel="canonical" href="https://example.com/">
      </head></html>`;
    const report = analyzeSeo(makeCrawl(html));
    expect(report.title).toBe("Example Domain");
    expect(report.metaDescription).toBe("An example page for testing.");
    expect(report.canonical).toBe("https://example.com/");
  });

  it("fails the title check when no title tag exists", () => {
    const report = analyzeSeo(makeCrawl("<html><head></head></html>"));
    expect(report.checks.find((c) => c.id === "title")?.status).toBe("fail");
  });

  it("detects JSON-LD structured data", () => {
    const html =
      '<html><head><script type="application/ld+json">{"@type":"Organization"}</script></head></html>';
    const report = analyzeSeo(makeCrawl(html));
    expect(report.hasStructuredData).toBe(true);
  });

  it("flags noindex robots meta as a warning", () => {
    const html = '<html><head><meta name="robots" content="noindex, nofollow"></head></html>';
    const report = analyzeSeo(makeCrawl(html));
    expect(report.checks.find((c) => c.id === "indexability")?.status).toBe("warn");
  });
});
