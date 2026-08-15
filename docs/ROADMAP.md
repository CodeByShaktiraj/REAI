# Roadmap

## Done (vertical slice)
- [x] Monorepo scaffold, Docker Compose (Mongo + Redis + backend + frontend)
- [x] Auth stub (JWT + refresh token issuing, register/login routes)
- [x] Scan submission API (`POST /api/scans`) + BullMQ queue wiring
- [x] Crawler service (Playwright): fetch HTML/CSS/JS/headers/robots/sitemap
- [x] Technology detector (30+ rule-based signatures across frontend/backend/hosting/CDN/third-party)
- [x] AI explanation service (OpenAI-compatible client) per detection
- [x] Report model + `GET /api/scans/:id` report retrieval
- [x] Frontend: URL submit page, scan status polling, report view
- [x] Security header analyzer (HTTPS/HSTS/CSP/Permissions-Policy/cookie flags/TLS version/cert expiry/mixed content)
- [x] SEO analyzer (title/meta description/canonical/robots meta/structured data/OG/Twitter/sitemap/robots.txt)
- [x] DNS analyzer (A/AAAA/CNAME/MX/NS/TXT via `dns/promises`)
- [x] Hosting/CDN detector expansion (Netlify, AWS, GCP, Render, Fastly, CloudFront)
- [x] Third-party integration detector expansion (GTM, Intercom, HubSpot, Hotjar, Clarity, FB Pixel, PayPal, Firebase)
- [x] Frontend report sections for security/SEO/DNS with pass/warn/fail rows and scores
- [x] Unit tests for detector, security analyzer, SEO analyzer (12 passing)
- [x] Accessibility analyzer (real Lighthouse audit, accessibility category, reuses Playwright's Chromium)
- [x] Performance analyzer (real Lighthouse audit, FCP/LCP/CLS/TTI/TBT/Speed Index)
- [x] Frontend report sections for performance metrics and accessibility audits
- [x] Report export (JSON, CSV, and PDF via Playwright print-to-PDF)
- [x] Shareable public report links (token-based, revocable, rate-limited)
- [x] Unit tests for export CSV formatting (14 tests passing total)
- [x] Website comparison (technology diff + security/SEO/performance/accessibility score comparison)
- [x] Comparison unit tests (17 tests passing total)
- [x] Admin dashboard (users, all scans, BullMQ queue job counts, Mongo/Redis health, uptime)
- [x] Admin role promotion CLI script (`npm run admin:promote`) — no public admin-creation endpoint
- [x] Email verification (token-based, 24h expiry, stub email service that logs to console)
- [x] Password reset (token-based, 1h expiry, doesn't leak account existence)
- [x] OAuth (Google + GitHub) — links to existing accounts by email, creates pre-verified accounts otherwise
- [x] Notifications (scan completed/failed, low credits) with in-app bell dropdown, mark read/mark all read
- [x] Favorites (star toggle on scans, dashboard filter)
- [x] Scan history search/filter (by URL text, favorites-only, status)
- [x] Credits/usage metering (atomic per-scan deduction, monthly usage count, low-credit notification)
- [x] Architecture diagram enrichment: CDN placed on backbone between browser/app, third-party integrations branch off the frontend node (capped at 6, styled distinctly as dashed branches)
- [x] AI cost tracking: per-scan token usage + estimated USD cost recorded on the Scan doc, aggregated in admin health panel
- [x] Architecture generator unit tests (23 tests passing total)
- [x] OAuth callback hardened: one-time exchange code (60s TTL, Redis-backed, deleted on first use) replaces tokens-in-redirect-URL
- [x] Monthly credit refresh (BullMQ repeatable job, idempotent per calendar month, resets to plan allowance)
- [x] Real SMTP email sending via nodemailer, with automatic fallback to console-log stub when unconfigured
- [x] Rate limiting on login/register/forgot-password/reset-password and the OAuth exchange endpoint
- [x] Service-level test coverage: authService (register/login/reset/OAuth-linking), scanService (credit deduction, search routing), oauthExchangeService (single-use + TTL) — 42 tests passing total across 9 files
- [x] Vitest env setup file so tests don't require a real `.env`, in CI or locally

## Next
- [ ] Credit plans/subscription billing (currently a single fixed monthly allowance, no paid tiers)
- [ ] Controller-level integration tests (currently service-level only; controllers are thin enough that this is lower priority)
- [ ] Code-splitting the frontend bundle (Vite currently warns about the >500kB main chunk)
