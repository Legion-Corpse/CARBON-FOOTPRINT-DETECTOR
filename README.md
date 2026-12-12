# Carbon Baseline

A web app that estimates a person's carbon footprint from a one-time survey and short weekly check-ins, and shows every number as a range with a source.

I built it because most carbon calculators ask for bank data or location tracking and then show a single confident figure. Here the user answers a short survey instead, starts with a quiz that checks which everyday actions they think matter most, and gets per-category estimates as ranges with links to where each factor came from. It then suggests actions that are feasible for that person and tracks changes over time. This is an estimate app that works from self-reported answers, and it does not detect or measure emissions. The repository name says "detector", but there is no sensor or ML model in it.

## Data status

All seeded emission factors in `prisma/seed/factors.india.ts` are unverified placeholders (`verified = false`). They are there so the whole flow renders, and they are not accurate figures. The UI marks every unverified number with a badge and a warning, and the seed script prints a warning when it loads them. Before showing the app to real users, the values and sources in that file need to be replaced with cited India factors (for example from the CEA CO2 Baseline Database, the India GHG Program or the IPCC emission factor database) and set to `verified: true`. I have not deployed the app, so there is no live demo.

## What it does

- Passwordless sign-in with an email magic link.
- A misperception quiz where the user ranks actions by impact and then sees the sourced ranking.
- A one-time baseline survey, followed by a results page with per-category ranges, clickable sources, flags for unverified data and a panel on what the estimate does not measure.
- Recommendations filtered by what is feasible for the user's profile, then ranked by impact per effort. The user can adopt, consider or reject each one.
- A two-minute weekly check-in that recalculates the estimate and adds a point to a trend chart with a confidence band.
- Pods, which are small groups that share aggregate adoption counts only, with no per-person data and no leaderboard.
- A public page of systemic levers linked to the action cards, and an installable PWA with an offline page.

I left out bank or financial data, GPS or location tracking, leaderboards and carbon offsets on purpose.

## How it works

```
quiz -> survey -> estimate (lib/estimate) -> recommend (lib/recommend) -> check-in -> new estimate
                        |
                  factors lookup (lib/factors): verified | unverified | missing
```

- `lib/estimate` is a pure calculation module with no database access. It returns per-category ranges and carries the `verified` and `available` flags forward, so the UI cannot show unverified or missing data as if it were accurate.
- `lib/factors` looks up emission factors by region (default `IN`) and returns a typed `verified`, `unverified` or `missing` result.
- `lib/recommend` filters actions by feasibility first and ranks by impact per effort second.
- `lib/pods` generates six-character invite codes without easily confused characters and validates them.
- `components/emission/EmissionValue.tsx` is the only component that renders an emission number. Its props require a range and a source, so a bare value is a TypeScript error.
- The service worker (`public/sw.js`) is network-only for `/api`, network-first with an offline fallback for navigation and cache-first for static assets.

## Tech stack

TypeScript, Next.js 15 (App Router), React 19, Tailwind with shadcn-style components, Recharts, Prisma with Postgres (Neon), Auth.js with Nodemailer, Vitest and Testing Library.

## Getting started

```bash
npm install
cp .env.example .env          # fill in DATABASE_URL, DIRECT_URL, AUTH_SECRET, EMAIL_SERVER, EMAIL_FROM
npx prisma migrate dev        # create the schema
npm run db:seed               # load placeholder factors, quiz items and action cards
npm run dev
```

Generate `AUTH_SECRET` with `npx auth secret`. `EMAIL_SERVER` and `EMAIL_FROM` can point at any SMTP service, and Mailtrap or Ethereal work for development. No migrations are committed yet, so `migrate dev` creates the first one from `prisma/schema.prisma`.

| Script | Purpose |
|---|---|
| `npm run dev` | Development server |
| `npm run build` | `prisma generate` and production build |
| `npm run lint` | Next.js lint |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run test` | Vitest |
| `npm run db:seed` | Seed placeholder data |

## Project structure

```
app/           pages and API routes (onboarding, results, recommendations, check-in, levers, pods)
components/    emission display, quiz, survey, trend chart, pods, UI primitives
lib/           estimate, factors, recommend, pods, auth, db
prisma/        schema and seed data (factors, quiz items, actions)
public/        service worker and icons
```

## Testing

```bash
npm run test
```

There are 31 test cases in five files, covering the estimate engine, factor lookup, recommendation filtering and ranking, pod helpers and the `EmissionValue` component.

## Status and limitations

The three planned stages (estimate, recommendations with check-ins, and pods with PWA support) are implemented as a demo. The numbers it shows are placeholders until the emission factors are replaced, so the output should not be used as a real footprint. There is no committed migration history and no CI. Hosting was planned for Vercel, but I have not deployed it.

## Credits

Written by Abhyuday Gupta.
