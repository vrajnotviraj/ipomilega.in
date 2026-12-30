# IPO Milega

A read-only web app for tracking Indian IPOs. It shows what's live, upcoming and closed, calls each open issue Apply, Avoid or Wait for the listing, and shows a scored analysis and blog posts for each one.

It's built on Next.js 15 (App Router), TypeScript, MongoDB and Tailwind CSS. There is no login: every page is public.

## What it does

- Lists live, upcoming, closed and past IPOs, split by mainboard and SME.
- Shows each IPO's score on fundamentals, risk, flexibility, performance and timing.
- Calls each IPO Apply, Avoid or Wait for the listing, from total subscription (`lib/ipo/listing-call/bid-call.ts`, which also holds the rule's record on 345 IPOs that opened in 2026). It is not investment advice.
- Gives SME IPOs an early read while the call is still Wait, from anchor investors, lead managers, company value and share sold (`lib/ipo/listing-call/early-read.ts`). It shows how similar past IPOs did on listing day.
- Checks each company for the usual reasons a share disappoints its owners (`lib/ipo/company/trap-checks.ts`). These describe the company and do not predict the listing.
- Shows what each prospectus states as plain facts with page numbers (`lib/ipo/company/prospectus-facts.ts`). They do not feed the call or the score.
- Charts financials with Recharts.
- Serves published blog posts.
- Serves every page in English, Hindi (`/hi`) and Gujarati (`/gu`). UI words live in `messages/`; the engine translates analyses and posts once into the `translations` collection.

Everything that writes data (scrapers, AI analysis, the admin panel and blog editor) lives in the separate `ipomilega-engine` service. On a fresh database you'll see empty lists until the engine loads some `ipos` documents.

## Setup

You need Node.js 20+ and a MongoDB database (local or Atlas).

```bash
git clone <this-repo>
cd ipomilega.in
npm install
cp .env.example .env.local
npm run dev
```

Fill in `.env.local`:

| Variable | What it's for |
| :--- | :--- |
| `MONGODB_URI`, `MONGODB_DB` | Your database |
| `REVALIDATE_SECRET` | Lets the engine refresh cached pages. Empty keeps the endpoint shut |
| `NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN` | Optional analytics |

Open [http://localhost:3000](http://localhost:3000).

## Cache refresh

The engine calls `POST /api/revalidate` with `Authorization: Bearer <REVALIDATE_SECRET>` after it writes, so cached pages refresh.

## Scripts

| Command | What it does |
| :--- | :--- |
| `npm run dev` | Dev server |
| `npm run build` | Production build |
| `npm run start` | Serves the production build |
| `npm run lint` | ESLint |
| `npm test` | Every `*.check.mjs` check |
| `npm run test:e2e` | Browser tests against a running site (`E2E_URL`) |

## Project layout

```
app/          Routes: pages, layouts, read-only API handlers, OG images
components/   UI, grouped by area (home, ipo, blog, charts, layout, ui)
hooks/        React hooks
lib/          Server helpers: Mongo, queries, formatting, i18n
messages/     UI words per language (en, hi, gu), one JSON per site area
types/        Data models
public/       Static assets
```

## Deploying

Railway runs the site as one service in Singapore; its settings live in `.railway/railway.ts` and go live with `railway config apply` (Railway CLI 5.42.1 or newer). The build reads no database: every page renders on its first visit and is then cached. Set the same variables there.
