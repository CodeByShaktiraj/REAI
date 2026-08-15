/**
 * Confidence tiers used across every detector/analyzer. Every finding in the
 * system must be tagged with exactly one of these, plus supporting evidence.
 */
export type ConfidenceLevel =
  | "verified" // e.g. explicit header/meta tag naming the technology
  | "high_confidence" // e.g. multiple independent structural fingerprints agree
  | "estimated" // e.g. a single weak/heuristic signal
  | "unknown"; // no signal found

export interface Evidence {
  /** Short machine-readable id, e.g. "next_data_script" */
  signal: string;
  /** Human-readable description of what was found and where */
  description: string;
  /** Where it was observed, e.g. "response header: x-powered-by" */
  source: string;
}

export interface Detection {
  category:
    | "frontend_framework"
    | "backend_framework"
    | "hosting_provider"
    | "cdn"
    | "database"
    | "third_party"
    | "cms";
  name: string;
  confidence: ConfidenceLevel;
  /** 0-100 numeric score, informational — confidence level is the source of truth */
  score: number;
  evidence: Evidence[];
  aiExplanation?: string;
}

export interface CrawlResult {
  url: string;
  finalUrl: string;
  statusCode: number;
  html: string;
  headers: Record<string, string>;
  cookies: { name: string; secure: boolean; httpOnly: boolean; sameSite?: string }[];
  scripts: { src?: string; inline?: string }[];
  stylesheets: string[];
  robotsTxt: string | null;
  sitemapXml: string | null;
  tls: {
    protocol?: string;
    validFrom?: string;
    validTo?: string;
    issuer?: string;
  } | null;
  screenshotBase64?: string;
  timingMs: number;
  crawledAt: string;
}
