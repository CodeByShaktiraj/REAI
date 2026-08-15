import { describe, expect, it } from "vitest";
import { analyzeSecurity } from "@/analyzers/securityAnalyzer";
import type { CrawlResult } from "@/types/detection";

function makeCrawl(overrides: Partial<CrawlResult> = {}): CrawlResult {
  return {
    url: "https://example.com",
    finalUrl: "https://example.com",
    statusCode: 200,
    html: "<html></html>",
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

describe("analyzeSecurity", () => {
  it("fails the HTTPS check for a plain-http final URL", () => {
    const report = analyzeSecurity(makeCrawl({ finalUrl: "http://example.com" }));
    const https = report.checks.find((c) => c.id === "https");
    expect(https?.status).toBe("fail");
  });

  it("passes HSTS only when max-age is at least 180 days", () => {
    const short = analyzeSecurity(
      makeCrawl({ headers: { "strict-transport-security": "max-age=3600" } })
    );
    const long = analyzeSecurity(
      makeCrawl({ headers: { "strict-transport-security": "max-age=31536000" } })
    );
    expect(short.checks.find((c) => c.id === "hsts")?.status).toBe("warn");
    expect(long.checks.find((c) => c.id === "hsts")?.status).toBe("pass");
  });

  it("flags cookies missing Secure/HttpOnly", () => {
    const report = analyzeSecurity(
      makeCrawl({ cookies: [{ name: "session", secure: false, httpOnly: true }] })
    );
    expect(report.checks.find((c) => c.id === "cookie_flags")?.status).toBe("warn");
  });

  it("marks cert_expiry not_applicable when no TLS info is present", () => {
    const report = analyzeSecurity(makeCrawl());
    expect(report.checks.find((c) => c.id === "cert_expiry")?.status).toBe("not_applicable");
  });

  it("fails cert_expiry when the certificate is already expired", () => {
    const report = analyzeSecurity(
      makeCrawl({ tls: { validTo: new Date(Date.now() - 86400000).toISOString() } })
    );
    expect(report.checks.find((c) => c.id === "cert_expiry")?.status).toBe("fail");
  });
});
