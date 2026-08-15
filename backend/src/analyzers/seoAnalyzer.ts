import * as cheerio from "cheerio";
import type { CrawlResult } from "@/types/detection";

export interface SeoCheck {
  id: string;
  label: string;
  status: "pass" | "warn" | "fail";
  detail: string;
}

export interface SeoReport {
  score: number;
  title: string | null;
  metaDescription: string | null;
  canonical: string | null;
  robotsMeta: string | null;
  hasStructuredData: boolean;
  openGraphTags: Record<string, string>;
  twitterTags: Record<string, string>;
  checks: SeoCheck[];
}

/**
 * Reads only markup already present in the crawled HTML plus the robots.txt
 * / sitemap.xml already fetched by the crawler — no link-following, no
 * additional requests beyond what the crawler already made.
 */
export function analyzeSeo(crawl: CrawlResult): SeoReport {
  const $ = cheerio.load(crawl.html);

  const title = $("title").first().text().trim() || null;
  const metaDescription = $('meta[name="description"]').attr("content")?.trim() || null;
  const canonical = $('link[rel="canonical"]').attr("href") || null;
  const robotsMeta = $('meta[name="robots"]').attr("content") || null;
  const hasStructuredData = $('script[type="application/ld+json"]').length > 0;

  const openGraphTags: Record<string, string> = {};
  $('meta[property^="og:"]').each((_, el) => {
    const prop = $(el).attr("property");
    const content = $(el).attr("content");
    if (prop && content) openGraphTags[prop] = content;
  });

  const twitterTags: Record<string, string> = {};
  $('meta[name^="twitter:"]').each((_, el) => {
    const name = $(el).attr("name");
    const content = $(el).attr("content");
    if (name && content) twitterTags[name] = content;
  });

  const checks: SeoCheck[] = [
    {
      id: "title",
      label: "Title tag",
      status: title ? (title.length <= 60 ? "pass" : "warn") : "fail",
      detail: title
        ? `"${title}" (${title.length} characters)`
        : "No <title> tag found.",
    },
    {
      id: "meta_description",
      label: "Meta description",
      status: metaDescription ? (metaDescription.length <= 160 ? "pass" : "warn") : "fail",
      detail: metaDescription
        ? `Present (${metaDescription.length} characters)`
        : "No meta description found.",
    },
    {
      id: "canonical",
      label: "Canonical URL",
      status: canonical ? "pass" : "warn",
      detail: canonical ?? "No canonical link found.",
    },
    {
      id: "indexability",
      label: "Indexability",
      status: robotsMeta?.toLowerCase().includes("noindex") ? "warn" : "pass",
      detail: robotsMeta
        ? `meta robots: ${robotsMeta}`
        : "No robots meta tag restricting indexing was found.",
    },
    {
      id: "structured_data",
      label: "Structured data (JSON-LD)",
      status: hasStructuredData ? "pass" : "warn",
      detail: hasStructuredData
        ? "At least one application/ld+json block found."
        : "No JSON-LD structured data found.",
    },
    {
      id: "open_graph",
      label: "Open Graph tags",
      status: Object.keys(openGraphTags).length >= 3 ? "pass" : "warn",
      detail: `${Object.keys(openGraphTags).length} og: tags found.`,
    },
    {
      id: "twitter_card",
      label: "Twitter Card tags",
      status: Object.keys(twitterTags).length > 0 ? "pass" : "warn",
      detail: `${Object.keys(twitterTags).length} twitter: tags found.`,
    },
    {
      id: "sitemap",
      label: "Sitemap.xml",
      status: crawl.sitemapXml ? "pass" : "warn",
      detail: crawl.sitemapXml ? "sitemap.xml was found and is readable." : "No sitemap.xml found at the root.",
    },
    {
      id: "robots_txt",
      label: "robots.txt",
      status: crawl.robotsTxt ? "pass" : "warn",
      detail: crawl.robotsTxt ? "robots.txt was found and is readable." : "No robots.txt found at the root.",
    },
  ];

  const score = Math.round(
    (checks.filter((c) => c.status === "pass").length / checks.length) * 100
  );

  return {
    score,
    title,
    metaDescription,
    canonical,
    robotsMeta,
    hasStructuredData,
    openGraphTags,
    twitterTags,
    checks,
  };
}
