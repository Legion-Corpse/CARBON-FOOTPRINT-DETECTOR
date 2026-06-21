# Carbon Baseline — Phase 1 + 2 + 3

A personal carbon-footprint app that leads with **correcting misperceptions**, ships
every number with a **range + source**, and uses **no bank linking and no GPS** — just
a one-time survey and periodic check-ins.

This repo is **feature-complete across all three phases**: onboarding + misperception
quiz + baseline estimate (P1), feasibility-filtered recommendation engine + weekly
check-in + trend chart (P2), and Pods + Systemic Lever surfacing + PWA (P3).

## ⚠️  Data integrity status

**All seeded emission factors are unverified placeholders** (`verified = false`).
They exist so the flow renders; they are NOT accurate. The UI flags every unverified
number with a badge and a warning, and the seed script prints a loud warning.

Before this goes near real users, replace the values + sources in
`prisma/seed/factors.india.ts` with cited India factors (e.g. CEA CO2 Baseline
Database, India GHG Program, IPCC EFDB) and set `verified: true`.

The single component `components/emission/EmissionValue.tsx` is the only sanctioned
way to render an emission number — its prop contract makes a bare, sourceless, or
range-less value a TypeScript error.

## Stack

Next.js 15 (App Router) · TypeScript · Tailwind + shadcn-style UI · Prisma + Postgres
(Neon) · Auth.js (email magic link) · Recharts · PWA (manifest + service worker) · Vercel.

## Setup

```bash
npm install
cp .env.example .env          # fill in DATABASE_URL, DIRECT_URL, AUTH_SECRET, EMAIL_*
npx prisma migrate dev        # create schema
npm run db:seed               # load UNVERIFIED placeholder factors + quiz items + action cards
npm run dev
```

`AUTH_SECRET`: generate with `npx auth secret`. `EMAIL_SERVER`/`EMAIL_FROM`: any SMTP
(Mailtrap/Ethereal for dev).

## Scripts

| Script             | Purpose                                            |
| ------------------ | -------------------------------------------------- |
| `npm run dev`      | Dev server                                         |
| `npm run build`    | `prisma generate` + production build               |
| `npm run test`     | Vitest (31 tests: estimate, factors, recommend, pods) |
| `npm run db:seed`  | Seed unverified placeholder data                   |
| `npm run db:migrate` | Prisma migrate dev                               |

## Full user flow

1. `/sign-in` — passwordless email link.
2. `/onboarding/quiz` — rank actions by impact, reveal the sourced actual ranking.
3. `/onboarding/survey` — one-time baseline survey → `BaselineProfile`.
4. `/results` — per-category estimate as ranges with clickable sources, an explicit
   "what this does NOT measure" panel, unverified-data flags, and (after a check-in)
   a confidence-band trend chart.
5. `/recommendations` — actions filtered to what's feasible for your profile, ranked
   by impact-per-effort (not raw impact); adopt / consider / reject each. Adopted
   cards surface the linked systemic lever ("Bigger picture" disclosure).
6. `/check-in` — 2-minute "did anything change?" flow that recalculates the estimate
   and snapshots it to the trend.
7. `/levers` — public page listing all systemic levers with their linked action cards.
8. `/pods` — create or join a small group; share aggregate adoption stats (no
   individual data, no leaderboard).
9. `/pods/[code]` — per-category aggregate stats for a pod (privacy-first: counts only).
10. `/offline` — shown by the service worker when the device is offline.

## Architecture notes

- `lib/estimate` — pure baseline calc engine (no DB), returns per-category ranges and
  propagates `verified` / `available` so the UI can never present unverified or
  missing data as accurate.
- `lib/factors` — region-aware factor lookup returning a typed
  `verified | unverified | missing` result.
- `lib/recommend` — pure feasibility filter (cumulative budget tags, subset match) +
  impact-per-effort ranking. Filter runs BEFORE ranking.
- `lib/pods` — invite code generator (6-char, confusion-char-free) + normalise/validate helpers.
- PWA: `app/manifest.ts` (Next.js route), `public/sw.js` (network-only for `/api/*`,
  network-first with offline fallback for navigation, cache-first for static assets).
- Region-aware from day one (default `IN`); schema supports multiple regions.

## Anti-goals (intentionally not built, per spec §7)

No bank/financial data integration, no GPS or location tracking, no leaderboards,
no per-user data shown to other pod members, no carbon offsets.
