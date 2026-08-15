export type ConfidenceLevel = "verified" | "high_confidence" | "estimated" | "unknown";

export interface Evidence {
  signal: string;
  description: string;
  source: string;
}

export interface Detection {
  category: string;
  name: string;
  confidence: ConfidenceLevel;
  score: number;
  evidence: Evidence[];
  aiExplanation?: string;
}

export type ScanStatus = "queued" | "crawling" | "analyzing" | "completed" | "failed";

export type CheckStatus = "pass" | "warn" | "fail" | "not_applicable";

export interface SecurityCheck {
  id: string;
  label: string;
  status: CheckStatus;
  detail: string;
}
export interface SecurityReport {
  score: number;
  checks: SecurityCheck[];
}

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
  hasStructuredData: boolean;
  checks: SeoCheck[];
}

export interface DnsReport {
  hostname: string;
  a: string[];
  aaaa: string[];
  cname: string[];
  mx: { exchange: string; priority: number }[];
  ns: string[];
  errors: string[];
}

export interface LighthouseAudit {
  id: string;
  title: string;
  score: number | null;
  displayValue?: string;
}

export interface PerformanceReport {
  score: number;
  metrics: {
    firstContentfulPaintMs?: number;
    largestContentfulPaintMs?: number;
    cumulativeLayoutShift?: number;
    timeToInteractiveMs?: number;
    totalBlockingTimeMs?: number;
    speedIndexMs?: number;
  };
  audits: LighthouseAudit[];
}

export interface AccessibilityReport {
  score: number;
  audits: LighthouseAudit[];
}

export interface TechDiffEntry {
  category: string;
  name: string;
  inA: boolean;
  inB: boolean;
  confidenceA?: ConfidenceLevel;
  confidenceB?: ConfidenceLevel;
}

export interface ScoreComparison {
  metric: "security" | "seo" | "performance" | "accessibility";
  scoreA: number | null;
  scoreB: number | null;
  winner: "a" | "b" | "tie" | null;
}

export interface ComparisonResult {
  a: { id: string; url: string };
  b: { id: string; url: string };
  technologies: TechDiffEntry[];
  scores: ScoreComparison[];
  sharedTechnologyCount: number;
  uniqueToACount: number;
  uniqueToBCount: number;
}

export interface Notification {
  _id: string;
  type: "scan_completed" | "scan_failed" | "credits_low";
  message: string;
  scan?: string | null;
  read: boolean;
  createdAt: string;
}

export interface UserProfile {
  id: string;
  email: string;
  name?: string;
  role: "user" | "admin";
  credits: number;
  emailVerified: boolean;
  monthlyUsage: number;
  createdAt: string;
}

export interface ScanReport {
  _id: string;
  url: string;
  status: ScanStatus;
  error?: string | null;
  crawl?: {
    finalUrl?: string;
    statusCode?: number;
    crawledAt?: string;
    timingMs?: number;
  };
  detections: Detection[];
  architecture?: {
    nodes: {
      id: string;
      data: { label: string; confidence?: string; kind?: "backbone" | "branch" };
      position: { x: number; y: number };
    }[];
    edges: { id: string; source: string; target: string }[];
  };
  security?: SecurityReport | null;
  seo?: SeoReport | null;
  dns?: DnsReport | null;
  performance?: PerformanceReport | null;
  accessibility?: AccessibilityReport | null;
  shareToken?: string | null;
  isFavorite?: boolean;
  createdAt: string;
}

export const CONFIDENCE_LABEL: Record<ConfidenceLevel, string> = {
  verified: "Verified Detection",
  high_confidence: "High Confidence",
  estimated: "Estimated",
  unknown: "Unknown",
};
