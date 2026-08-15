import { chromium } from "playwright";
import * as cheerio from "cheerio";
import { URL } from "node:url";
import tls from "node:tls";
import { env } from "@/config/env";
import { logger } from "@/utils/logger";
import { AppError } from "@/utils/errors";
import type { CrawlResult } from "@/types/detection";

/**
 * Crawls a single publicly reachable URL exactly the way an anonymous
 * browser tab would: it does not submit credentials, does not attempt to
 * traverse behind any login wall, and does not send more than one request
 * per resource. robots.txt and sitemap.xml are fetched only for reporting
 * (SEO/architecture context), never used to discover "hidden" content to
 * bypass anything.
 */
export async function crawlUrl(targetUrl: string): Promise<CrawlResult> {
  const parsed = validateUrl(targetUrl);
  const start = Date.now();

  const browser = await chromium.launch({ headless: true });
  try {
    const context = await browser.newContext({
      userAgent: env.CRAWLER_USER_AGENT,
      ignoreHTTPSErrors: false,
    });
    const page = await context.newPage();

    const scripts: { src?: string; inline?: string }[] = [];
    const stylesheets: string[] = [];

    const response = await page.goto(parsed.toString(), {
      waitUntil: "networkidle",
      timeout: env.CRAWLER_TIMEOUT_MS,
    });

    if (!response) {
      throw AppError.badRequest(`Could not reach ${targetUrl}`);
    }

    const html = await page.content();
    const headers = response.headers();
    const finalUrl = page.url();
    const statusCode = response.status();

    const cookies = (await context.cookies()).map((c) => ({
      name: c.name,
      secure: c.secure,
      httpOnly: c.httpOnly,
      sameSite: c.sameSite,
    }));

    const $ = cheerio.load(html);
    $("script").each((_, el) => {
      const src = $(el).attr("src");
      if (src) scripts.push({ src });
      else {
        const inline = $(el).html();
        if (inline?.trim()) scripts.push({ inline: inline.slice(0, 5000) });
      }
    });
    $("link[rel=stylesheet]").each((_, el) => {
      const href = $(el).attr("href");
      if (href) stylesheets.push(href);
    });

    const [robotsTxt, sitemapXml, tlsInfo] = await Promise.all([
      fetchTextIfExists(new URL("/robots.txt", finalUrl).toString()),
      fetchTextIfExists(new URL("/sitemap.xml", finalUrl).toString()),
      parsed.protocol === "https:" ? getTlsInfo(parsed.hostname) : Promise.resolve(null),
    ]);

    let screenshotBase64: string | undefined;
    try {
      const buf = await page.screenshot({ type: "jpeg", quality: 60 });
      screenshotBase64 = buf.toString("base64");
    } catch (err) {
      logger.warn({ err }, "Screenshot capture failed (non-fatal)");
    }

    return {
      url: targetUrl,
      finalUrl,
      statusCode,
      html,
      headers,
      cookies,
      scripts,
      stylesheets,
      robotsTxt,
      sitemapXml,
      tls: tlsInfo,
      screenshotBase64,
      timingMs: Date.now() - start,
      crawledAt: new Date().toISOString(),
    };
  } finally {
    await browser.close();
  }
}

function validateUrl(input: string): URL {
  let parsed: URL;
  try {
    parsed = new URL(input);
  } catch {
    throw AppError.badRequest("Invalid URL");
  }
  if (!["http:", "https:"].includes(parsed.protocol)) {
    throw AppError.badRequest("Only http/https URLs are supported");
  }
  // Basic SSRF guardrail: refuse obviously internal/loopback targets.
  const blocked = ["localhost", "127.0.0.1", "0.0.0.0", "::1"];
  if (blocked.includes(parsed.hostname) || parsed.hostname.endsWith(".local")) {
    throw AppError.badRequest("Target host is not allowed");
  }
  return parsed;
}

async function fetchTextIfExists(url: string): Promise<string | null> {
  try {
    const res = await fetch(url, {
      headers: { "User-Agent": env.CRAWLER_USER_AGENT },
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return null;
    return await res.text();
  } catch {
    return null;
  }
}

function getTlsInfo(hostname: string): Promise<CrawlResult["tls"]> {
  return new Promise((resolve) => {
    const socket = tls.connect(
      { host: hostname, port: 443, servername: hostname, timeout: 5000 },
      () => {
        const cert = socket.getCertificate();
        resolve({
          protocol: socket.getProtocol() ?? undefined,
          validFrom: cert && "valid_from" in cert ? cert.valid_from : undefined,
          validTo: cert && "valid_to" in cert ? cert.valid_to : undefined,
          issuer:
            cert && "issuer" in cert
              ? Array.isArray(cert.issuer?.O)
                ? cert.issuer.O[0]
                : cert.issuer?.O
              : undefined,
        });
        socket.end();
      }
    );
    socket.on("error", () => resolve(null));
    socket.on("timeout", () => {
      socket.destroy();
      resolve(null);
    });
  });
}
