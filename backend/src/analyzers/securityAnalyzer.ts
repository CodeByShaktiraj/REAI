import type { CrawlResult } from "@/types/detection";

export type SecurityCheckStatus = "pass" | "warn" | "fail" | "not_applicable";

export interface SecurityCheck {
  id: string;
  label: string;
  status: SecurityCheckStatus;
  detail: string;
}

export interface SecurityReport {
  score: number; // 0-100, weighted pass ratio
  checks: SecurityCheck[];
}

/**
 * Purely passive inspection of response headers, cookie flags, and the TLS
 * metadata already collected by the crawler. This never sends additional
 * requests or probes for weaknesses — it only reads what the target already
 * disclosed on the one page it was asked to serve.
 */
export function analyzeSecurity(crawl: CrawlResult): SecurityReport {
  const checks: SecurityCheck[] = [];
  const h = (key: string) => crawl.headers[key.toLowerCase()];

  checks.push(httpsCheck(crawl));
  checks.push(hstsCheck(h("strict-transport-security")));
  checks.push(cspCheck(h("content-security-policy")));
  checks.push(permissionsPolicyCheck(h("permissions-policy")));
  checks.push(referrerPolicyCheck(h("referrer-policy")));
  checks.push(xContentTypeOptionsCheck(h("x-content-type-options")));
  checks.push(xFrameOptionsCheck(h("x-frame-options"), h("content-security-policy")));
  checks.push(cookieFlagsCheck(crawl));
  checks.push(tlsCheck(crawl));
  checks.push(certExpiryCheck(crawl));
  checks.push(mixedContentCheck(crawl));

  const applicable = checks.filter((c) => c.status !== "not_applicable");
  const passCount = applicable.filter((c) => c.status === "pass").length;
  const score = applicable.length === 0 ? 0 : Math.round((passCount / applicable.length) * 100);

  return { score, checks };
}

function httpsCheck(crawl: CrawlResult): SecurityCheck {
  const isHttps = crawl.finalUrl.startsWith("https://");
  return {
    id: "https",
    label: "HTTPS",
    status: isHttps ? "pass" : "fail",
    detail: isHttps
      ? "Site is served over HTTPS."
      : "Site was reached over plain HTTP; traffic is not encrypted in transit.",
  };
}

function hstsCheck(value?: string): SecurityCheck {
  if (!value) {
    return {
      id: "hsts",
      label: "HTTP Strict Transport Security",
      status: "warn",
      detail: "No Strict-Transport-Security header found.",
    };
  }
  const maxAgeMatch = value.match(/max-age=(\d+)/);
  const maxAge = maxAgeMatch ? Number(maxAgeMatch[1]) : 0;
  return {
    id: "hsts",
    label: "HTTP Strict Transport Security",
    status: maxAge >= 15552000 ? "pass" : "warn", // 180 days
    detail: `Strict-Transport-Security: ${value}`,
  };
}

function cspCheck(value?: string): SecurityCheck {
  return {
    id: "csp",
    label: "Content Security Policy",
    status: value ? "pass" : "warn",
    detail: value ? `Content-Security-Policy present (${value.length} chars).` : "No Content-Security-Policy header found.",
  };
}

function permissionsPolicyCheck(value?: string): SecurityCheck {
  return {
    id: "permissions_policy",
    label: "Permissions Policy",
    status: value ? "pass" : "warn",
    detail: value ? `Permissions-Policy: ${value}` : "No Permissions-Policy header found.",
  };
}

function referrerPolicyCheck(value?: string): SecurityCheck {
  return {
    id: "referrer_policy",
    label: "Referrer Policy",
    status: value ? "pass" : "warn",
    detail: value ? `Referrer-Policy: ${value}` : "No Referrer-Policy header found.",
  };
}

function xContentTypeOptionsCheck(value?: string): SecurityCheck {
  const ok = value?.toLowerCase() === "nosniff";
  return {
    id: "x_content_type_options",
    label: "X-Content-Type-Options",
    status: ok ? "pass" : "warn",
    detail: ok ? "nosniff is set." : "X-Content-Type-Options: nosniff is not set.",
  };
}

function xFrameOptionsCheck(value?: string, csp?: string): SecurityCheck {
  const hasFrameAncestors = csp?.includes("frame-ancestors");
  const ok = Boolean(value) || Boolean(hasFrameAncestors);
  return {
    id: "x_frame_options",
    label: "Clickjacking protection",
    status: ok ? "pass" : "warn",
    detail: ok
      ? value
        ? `X-Frame-Options: ${value}`
        : "CSP frame-ancestors directive present."
      : "No X-Frame-Options header or CSP frame-ancestors directive found.",
  };
}

function cookieFlagsCheck(crawl: CrawlResult): SecurityCheck {
  if (crawl.cookies.length === 0) {
    return {
      id: "cookie_flags",
      label: "Cookie flags",
      status: "not_applicable",
      detail: "No cookies were set on this page.",
    };
  }
  const insecure = crawl.cookies.filter((c) => !c.secure || !c.httpOnly);
  return {
    id: "cookie_flags",
    label: "Cookie flags",
    status: insecure.length === 0 ? "pass" : "warn",
    detail:
      insecure.length === 0
        ? `All ${crawl.cookies.length} observed cookies set Secure and HttpOnly.`
        : `${insecure.length} of ${crawl.cookies.length} observed cookies are missing Secure and/or HttpOnly.`,
  };
}

function tlsCheck(crawl: CrawlResult): SecurityCheck {
  if (!crawl.tls) {
    return {
      id: "tls_version",
      label: "TLS protocol version",
      status: "not_applicable",
      detail: "TLS metadata unavailable (site not served over HTTPS, or handshake failed).",
    };
  }
  const modern = crawl.tls.protocol === "TLSv1.3" || crawl.tls.protocol === "TLSv1.2";
  return {
    id: "tls_version",
    label: "TLS protocol version",
    status: modern ? "pass" : "warn",
    detail: `Negotiated protocol: ${crawl.tls.protocol ?? "unknown"}.`,
  };
}

function certExpiryCheck(crawl: CrawlResult): SecurityCheck {
  if (!crawl.tls?.validTo) {
    return {
      id: "cert_expiry",
      label: "Certificate expiration",
      status: "not_applicable",
      detail: "No certificate expiry information available.",
    };
  }
  const expiresAt = new Date(crawl.tls.validTo);
  const daysLeft = Math.round((expiresAt.getTime() - Date.now()) / 86400000);
  let status: SecurityCheckStatus = "pass";
  if (daysLeft < 0) status = "fail";
  else if (daysLeft < 14) status = "warn";
  return {
    id: "cert_expiry",
    label: "Certificate expiration",
    status,
    detail:
      daysLeft < 0
        ? `Certificate expired ${Math.abs(daysLeft)} days ago.`
        : `Certificate expires in ${daysLeft} days (${crawl.tls.validTo}).`,
  };
}

function mixedContentCheck(crawl: CrawlResult): SecurityCheck {
  if (!crawl.finalUrl.startsWith("https://")) {
    return {
      id: "mixed_content",
      label: "Mixed content",
      status: "not_applicable",
      detail: "Page is not served over HTTPS.",
    };
  }
  const insecureAssets = [
    ...crawl.scripts.map((s) => s.src).filter(Boolean),
    ...crawl.stylesheets,
  ].filter((url): url is string => typeof url === "string" && url.startsWith("http://"));

  return {
    id: "mixed_content",
    label: "Mixed content",
    status: insecureAssets.length === 0 ? "pass" : "fail",
    detail:
      insecureAssets.length === 0
        ? "No insecure (http://) script or stylesheet URLs found on an HTTPS page."
        : `${insecureAssets.length} asset(s) loaded over plain HTTP on an HTTPS page.`,
  };
}
