# REAI Backend

Node.js + Express + TypeScript API, Playwright crawler, BullMQ job queue, and
OpenAI-backed explanation service.

## Layout

```
src/
├── config/       env, database, redis, swagger setup
├── controllers/  request/response handling only
├── services/     business logic (auth, scan orchestration)
├── repositories/ Mongoose data access
├── middleware/   auth guard, error handler
├── models/       Mongoose schemas
├── crawler/      Playwright-based public-resource crawler
├── detectors/    technology signature matching
├── analyzers/    architecture diagram generation (security/SEO/a11y/perf TODO)
├── ai/           AI explanation generation
├── analyzers/    security/SEO/DNS/architecture + Lighthouse performance & accessibility
├── queue/        BullMQ queue + worker (the actual scan pipeline)
├── routes/       Express routers + OpenAPI JSDoc annotations
└── types/        shared domain types
```

## Local dev

```bash
cp .env.example .env   # fill in OPENAI_API_KEY if you want live AI explanations
npm install
npx playwright install --with-deps chromium

# terminal 1
npm run dev          # API server, http://localhost:4000

# terminal 2
npm run worker:dev    # scan processing worker (requires Mongo + Redis running)
```

Requires a local MongoDB and Redis, or run `docker compose up mongo redis` from
the repo root.

Performance/accessibility analysis (`analyzers/lighthouseAnalyzer.ts`) runs a
real Lighthouse audit and reuses the Chromium binary installed above — no
separate Chrome install is needed. If Lighthouse fails to launch in a given
environment (e.g. missing sandbox permissions), that step is skipped and the
rest of the report still completes.

## Tests

```bash
npm test
```

## Admin access

There is no public signup path to the admin role. Promote an existing user
after they've registered normally:

```bash
npm run admin:promote -- someone@example.com
```

Admin-only endpoints live under `/api/admin` (users, all scans, queue job
counts, system health) and are guarded by `requireRole("admin")`.

## Email verification & password reset

Set `SMTP_HOST`/`SMTP_PORT`/`SMTP_USER`/`SMTP_PASS` in `.env` to send real
email via `nodemailer` (works with any standard SMTP provider — Gmail app
passwords, SES SMTP credentials, Mailgun, Resend's SMTP endpoint, etc.). If
those aren't set, `services/emailService.ts` automatically falls back to
logging the email content to the console instead — copy the
verification/reset link from the server logs to test the flow with zero
configuration. To use a provider's HTTP API instead of SMTP, swap the body
of `send()`; every caller already goes through this one module.

## OAuth (Google / GitHub)

Set `GOOGLE_CLIENT_ID`/`GOOGLE_CLIENT_SECRET` and/or
`GITHUB_CLIENT_ID`/`GITHUB_CLIENT_SECRET` in `.env` to enable the "Continue
with Google/GitHub" buttons. Register these OAuth callback URLs with each
provider:

- Google: `{BACKEND_URL}/api/auth/google/callback`
- GitHub: `{BACKEND_URL}/api/auth/github/callback`

After the provider redirects back, the backend issues REAI's own JWTs, stores
them server-side behind a random one-time code (60s TTL, deleted on first
use), and redirects to `{FRONTEND_URL}/oauth/callback?code=...`. The frontend
immediately calls `POST /api/auth/exchange` with that code to get the real
tokens — the tokens themselves never appear in a URL, browser history, or
server access log.

## API docs

Swagger UI is served at `/api/docs` once the server is running.
