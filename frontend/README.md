# REAI Frontend

React + TypeScript + Vite + Tailwind dashboard.

## Local dev

```bash
cp .env.example .env
npm install
npm run dev   # http://localhost:5173
```

Requires the backend API running at the URL configured in `VITE_API_URL`
(defaults to `http://localhost:4000/api`).

## Structure

```
src/
├── app/         App.tsx (routes)
├── pages/       route-level page components
├── components/  reusable UI (Layout, ConfidenceBadge, DetectionCard, ...)
├── hooks/       TanStack Query hooks wrapping the API client
├── store/       Redux Toolkit slices (auth)
├── lib/         API client, shared types
└── styles/      Tailwind entrypoint
```

## Design tokens

Defined in `tailwind.config.js`: a graphite surface scale (`canvas` →
`surface` → `surface-raised`), a signal-green accent used for primary actions
and evidence highlighting, and a dedicated `tier-*` color per confidence
level (`verified` / `high` / `estimated` / `unknown`) used consistently by
`ConfidenceBadge` and the architecture diagram.
