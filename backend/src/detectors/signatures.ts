import type { CrawlResult, ConfidenceLevel, Detection, Evidence } from "@/types/detection";

/**
 * A signature is a small pure function: given the crawl result, return
 * evidence if the signal is present. Detectors compose many signatures per
 * technology and derive a confidence level from how many independent
 * signals agree (see detectorService.ts).
 */
export type SignatureCheck = (crawl: CrawlResult) => Evidence | null;

export interface TechnologySignature {
  name: string;
  category: Detection["category"];
  checks: SignatureCheck[];
}

const html = (crawl: CrawlResult) => crawl.html;
const headerVal = (crawl: CrawlResult, key: string) =>
  crawl.headers[key.toLowerCase()] ?? undefined;
const scriptSrcs = (crawl: CrawlResult) => crawl.scripts.map((s) => s.src ?? "").join(" ");
const inlineScripts = (crawl: CrawlResult) => crawl.scripts.map((s) => s.inline ?? "").join(" ");

export const TECH_SIGNATURES: TechnologySignature[] = [
  {
    name: "Next.js",
    category: "frontend_framework",
    checks: [
      (c) =>
        html(c).includes("__NEXT_DATA__")
          ? {
              signal: "next_data_script",
              description: 'Found `<script id="__NEXT_DATA__">` embedded in the page',
              source: "html",
            }
          : null,
      (c) =>
        scriptSrcs(c).includes("/_next/static/")
          ? {
              signal: "next_static_path",
              description: "Script assets served from /_next/static/",
              source: "script src",
            }
          : null,
      (c) =>
        headerVal(c, "x-powered-by")?.toLowerCase().includes("next.js")
          ? {
              signal: "x_powered_by_header",
              description: 'Response header "x-powered-by: Next.js"',
              source: "response header",
            }
          : null,
    ],
  },
  {
    name: "React",
    category: "frontend_framework",
    checks: [
      (c) =>
        html(c).includes("data-reactroot") || html(c).includes('id="root"')
          ? {
              signal: "react_root_marker",
              description: "React root DOM marker present",
              source: "html",
            }
          : null,
      (c) =>
        inlineScripts(c).includes("react.production.min.js") ||
        scriptSrcs(c).includes("react-dom")
          ? {
              signal: "react_dom_bundle",
              description: "react-dom bundle referenced in scripts",
              source: "script src",
            }
          : null,
    ],
  },
  {
    name: "Vue.js",
    category: "frontend_framework",
    checks: [
      (c) =>
        html(c).includes("data-v-") || html(c).includes("__vue__")
          ? {
              signal: "vue_scoped_attr",
              description: "Vue scoped-style data attribute (data-v-*) found",
              source: "html",
            }
          : null,
    ],
  },
  {
    name: "Nuxt.js",
    category: "frontend_framework",
    checks: [
      (c) =>
        html(c).includes("__NUXT__")
          ? {
              signal: "nuxt_global",
              description: "window.__NUXT__ payload found in page",
              source: "html",
            }
          : null,
    ],
  },
  {
    name: "Angular",
    category: "frontend_framework",
    checks: [
      (c) =>
        html(c).includes("ng-version")
          ? {
              signal: "ng_version_attr",
              description: "ng-version attribute found on root element",
              source: "html",
            }
          : null,
    ],
  },
  {
    name: "Svelte",
    category: "frontend_framework",
    checks: [
      (c) =>
        scriptSrcs(c).includes("svelte") || html(c).includes("svelte-")
          ? {
              signal: "svelte_class_prefix",
              description: "Svelte-generated CSS class prefix (svelte-*) found",
              source: "html",
            }
          : null,
    ],
  },
  {
    name: "WordPress",
    category: "cms",
    checks: [
      (c) =>
        html(c).includes("wp-content") || html(c).includes("wp-includes")
          ? {
              signal: "wp_content_path",
              description: "/wp-content/ or /wp-includes/ path referenced",
              source: "html",
            }
          : null,
      (c) =>
        headerVal(c, "link")?.includes("wp-json")
          ? {
              signal: "wp_json_link_header",
              description: "wp-json REST API link header present",
              source: "response header",
            }
          : null,
    ],
  },
  {
    name: "Shopify",
    category: "cms",
    checks: [
      (c) =>
        html(c).includes("cdn.shopify.com") || html(c).includes("Shopify.theme")
          ? {
              signal: "shopify_cdn_asset",
              description: "Assets served from cdn.shopify.com",
              source: "html",
            }
          : null,
      (c) =>
        headerVal(c, "x-shopify-stage")
          ? {
              signal: "x_shopify_stage_header",
              description: 'Response header "x-shopify-stage" present',
              source: "response header",
            }
          : null,
    ],
  },
  {
    name: "Express",
    category: "backend_framework",
    checks: [
      (c) =>
        headerVal(c, "x-powered-by")?.toLowerCase() === "express"
          ? {
              signal: "x_powered_by_express",
              description: 'Response header "x-powered-by: Express"',
              source: "response header",
            }
          : null,
    ],
  },
  {
    name: "ASP.NET",
    category: "backend_framework",
    checks: [
      (c) =>
        headerVal(c, "x-aspnet-version") || headerVal(c, "x-powered-by")?.includes("ASP.NET")
          ? {
              signal: "aspnet_headers",
              description: "ASP.NET-specific response headers present",
              source: "response header",
            }
          : null,
    ],
  },
  {
    name: "Cloudflare",
    category: "cdn",
    checks: [
      (c) =>
        headerVal(c, "server")?.toLowerCase().includes("cloudflare") || headerVal(c, "cf-ray")
          ? {
              signal: "cloudflare_headers",
              description: '"server: cloudflare" or "cf-ray" header present',
              source: "response header",
            }
          : null,
    ],
  },
  {
    name: "Vercel",
    category: "hosting_provider",
    checks: [
      (c) =>
        headerVal(c, "server")?.toLowerCase() === "vercel" || headerVal(c, "x-vercel-id")
          ? {
              signal: "vercel_headers",
              description: '"server: Vercel" or "x-vercel-id" header present',
              source: "response header",
            }
          : null,
    ],
  },
  {
    name: "Google Analytics",
    category: "third_party",
    checks: [
      (c) =>
        scriptSrcs(c).includes("googletagmanager.com/gtag") ||
        scriptSrcs(c).includes("google-analytics.com")
          ? {
              signal: "ga_script_src",
              description: "Google Analytics/gtag.js script referenced",
              source: "script src",
            }
          : null,
    ],
  },
  {
    name: "Stripe",
    category: "third_party",
    checks: [
      (c) =>
        scriptSrcs(c).includes("js.stripe.com")
          ? {
              signal: "stripe_js_src",
              description: "js.stripe.com script referenced",
              source: "script src",
            }
          : null,
    ],
  },
  {
    name: "Sentry",
    category: "third_party",
    checks: [
      (c) =>
        scriptSrcs(c).includes("sentry") || inlineScripts(c).includes("Sentry.init")
          ? {
              signal: "sentry_init",
              description: "Sentry SDK script or Sentry.init() call found",
              source: "script",
            }
          : null,
    ],
  },
  {
    name: "Netlify",
    category: "hosting_provider",
    checks: [
      (c) =>
        headerVal(c, "server")?.toLowerCase().includes("netlify") || headerVal(c, "x-nf-request-id")
          ? {
              signal: "netlify_headers",
              description: '"server: Netlify" or "x-nf-request-id" header present',
              source: "response header",
            }
          : null,
    ],
  },
  {
    name: "AWS (CloudFront/Amazon S3/EC2)",
    category: "hosting_provider",
    checks: [
      (c) =>
        headerVal(c, "x-amz-cf-id") || headerVal(c, "x-amz-request-id") || headerVal(c, "server")?.toLowerCase().includes("amazons3")
          ? {
              signal: "aws_headers",
              description: "AWS-specific response header (x-amz-*) present",
              source: "response header",
            }
          : null,
    ],
  },
  {
    name: "Google Cloud / Firebase Hosting",
    category: "hosting_provider",
    checks: [
      (c) =>
        headerVal(c, "server")?.toLowerCase().includes("google") || headerVal(c, "x-goog-hash")
          ? {
              signal: "gcp_headers",
              description: '"server: Google*" or x-goog-* header present',
              source: "response header",
            }
          : null,
    ],
  },
  {
    name: "Render",
    category: "hosting_provider",
    checks: [
      (c) =>
        headerVal(c, "x-render-origin-server")
          ? {
              signal: "render_headers",
              description: 'Response header "x-render-origin-server" present',
              source: "response header",
            }
          : null,
    ],
  },
  {
    name: "Fastly",
    category: "cdn",
    checks: [
      (c) =>
        headerVal(c, "x-served-by")?.toLowerCase().includes("cache") || headerVal(c, "x-fastly-request-id")
          ? {
              signal: "fastly_headers",
              description: "Fastly-specific response header present",
              source: "response header",
            }
          : null,
      (c) =>
        headerVal(c, "via")?.toLowerCase().includes("varnish")
          ? {
              signal: "varnish_via_header",
              description: "Via header references Varnish (used by Fastly)",
              source: "response header",
            }
          : null,
    ],
  },
  {
    name: "Amazon CloudFront",
    category: "cdn",
    checks: [
      (c) =>
        headerVal(c, "x-amz-cf-pop") || headerVal(c, "via")?.toLowerCase().includes("cloudfront")
          ? {
              signal: "cloudfront_headers",
              description: "CloudFront-specific response header present",
              source: "response header",
            }
          : null,
    ],
  },
  {
    name: "Google Tag Manager",
    category: "third_party",
    checks: [
      (c) =>
        scriptSrcs(c).includes("googletagmanager.com/gtm.js")
          ? {
              signal: "gtm_script_src",
              description: "googletagmanager.com/gtm.js script referenced",
              source: "script src",
            }
          : null,
    ],
  },
  {
    name: "Intercom",
    category: "third_party",
    checks: [
      (c) =>
        scriptSrcs(c).includes("widget.intercom.io") || inlineScripts(c).includes("Intercom(")
          ? {
              signal: "intercom_widget",
              description: "Intercom widget script or Intercom() call found",
              source: "script",
            }
          : null,
    ],
  },
  {
    name: "HubSpot",
    category: "third_party",
    checks: [
      (c) =>
        scriptSrcs(c).includes("js.hs-scripts.com") || scriptSrcs(c).includes("js.hsforms.net")
          ? {
              signal: "hubspot_script",
              description: "HubSpot tracking/forms script referenced",
              source: "script src",
            }
          : null,
    ],
  },
  {
    name: "Hotjar",
    category: "third_party",
    checks: [
      (c) =>
        scriptSrcs(c).includes("static.hotjar.com") || inlineScripts(c).includes("hjid")
          ? {
              signal: "hotjar_script",
              description: "Hotjar tracking script or hjid reference found",
              source: "script",
            }
          : null,
    ],
  },
  {
    name: "Microsoft Clarity",
    category: "third_party",
    checks: [
      (c) =>
        scriptSrcs(c).includes("clarity.ms")
          ? {
              signal: "clarity_script",
              description: "clarity.ms tracking script referenced",
              source: "script src",
            }
          : null,
    ],
  },
  {
    name: "Facebook Pixel",
    category: "third_party",
    checks: [
      (c) =>
        inlineScripts(c).includes("fbq(") || scriptSrcs(c).includes("connect.facebook.net")
          ? {
              signal: "facebook_pixel",
              description: "fbq() call or connect.facebook.net script found",
              source: "script",
            }
          : null,
    ],
  },
  {
    name: "PayPal",
    category: "third_party",
    checks: [
      (c) =>
        scriptSrcs(c).includes("paypal.com/sdk")
          ? {
              signal: "paypal_sdk_script",
              description: "paypal.com/sdk script referenced",
              source: "script src",
            }
          : null,
    ],
  },
  {
    name: "Firebase",
    category: "third_party",
    checks: [
      (c) =>
        scriptSrcs(c).includes("firebaseapp.com") || inlineScripts(c).includes("firebase.initializeApp")
          ? {
              signal: "firebase_sdk",
              description: "Firebase SDK reference or firebase.initializeApp() call found",
              source: "script",
            }
          : null,
    ],
  },
];

/** Derive a confidence level from how many independent signals fired. */
export function confidenceFromEvidenceCount(count: number): ConfidenceLevel {
  if (count >= 2) return "verified";
  if (count === 1) return "high_confidence";
  return "unknown";
}
