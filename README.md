# Reverse Engineer AI (REAI)

AI-powered website analysis platform. REAI crawls the **publicly served**
surface of a website (HTML, CSS, JS, HTTP headers, robots.txt, sitemap.xml,
TLS certificate metadata, DNS records, Lighthouse audit output, and
browser-observable network requests) and produces a confidence-scored
technical architecture report: frontend/backend framework detection,
hosting & CDN provider, third-party integrations, an inferred architecture
diagram, security/SEO/accessibility/performance audits, and an AI-generated
explanation for every finding.

## Scope & guardrails

REAI is a **passive OSINT / fingerprinting** tool, in the same category as
Wappalyzer, BuiltWith, or the Mozilla Observatory. It only ever requests
resources any anonymous browser would receive by default.

REAI does **not**, and will never:

- attempt to bypass authentication or access anything behind a login
- brute-force credentials, tokens, or hidden paths
- exploit vulnerabilities or run active penetration-testing payloads
- attack, degrade, or overload a target (no flood/DoS-style requests)

Every scan is rate-limited, respects `robots.txt` for crawl behavior, and
identifies itself with a descriptive `User-Agent`.

## Monorepo layout

```
reai/
├── backend/     Node.js + Express + TypeScript API, crawler, queue, AI pipeline
├── frontend/    React + TypeScript + Tailwind dashboard
├── docs/        Architecture notes, ADRs
└── docker-compose.yml
```

See `backend/README.md` and `frontend/README.md` for service-specific docs.

## Quick start (dev)

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
docker compose up --build
```

Frontend: http://localhost:5173
Backend API: http://localhost:4000
Swagger docs: http://localhost:4000/api/docs

## Status

This is a scaffolded, working vertical slice: URL submit → crawl → technology
detection → AI explanation → report view. Security/SEO/accessibility/
performance analyzers, comparison, export, and the admin panel are stubbed
with clear TODOs and are the next modules to flesh out (see `docs/ROADMAP.md`).
