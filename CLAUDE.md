# IPO Milega

Next.js 15 (App Router) + Tailwind v4 site for Indian IPO tracking and prospectus analysis.

## Design

Read `design-system/DESIGN.md` before any UI, styling, copy or logo change. It defines the colours, type, components, motion and performance budget. `design-system/tokens.css` holds the token values that `app/globals.css` should match.

## Code map

- `app/[lang]/`: every page, once per language. English is served at the bare path through a rewrite in `next.config.ts`; `/hi` and `/gu` are Hindi and Gujarati. Each page and `generateMetadata` calls `setLocale(lang)` first.
- `lib/i18n/`: `locales.ts` (languages, `localePath`, hreflang, `fill` and `plural`), `server.ts` (`t()` and `locale()` for server components), `client.tsx` (`useT()`, `useLocale()` and the provider the layout renders). `messages/<lang>/<area>.json` hold the words, one file per site area; `messages/index.ts` types Hindi and Gujarati against English, so a missing key fails the build. `messages/messages.check.mjs` checks that every Hindi and Gujarati key exists in English and keeps its {placeholders}.
- `lib/queries/translations.ts`: the engine's translated analysis and article text, laid over the English document with `localize`.
- `components/analysis/`: the IPO details page. `header/` is the sticky header and section tabs, `overview/` the top of the page (summary, timeline, odds, GMP, where the money goes), `overview/add-to-calendar/` the timeline's Add to calendar button, `sections/` the scored sections.
- `components/home/`: home page sections and the IPO cards.
- `components/ipos/`: the /ipos list page. `model/` holds the row types, cell values, per-status sort and quick-filter table (`views.ts`), filtering and URL params; `filters/` the status tiles, search/board/sort/quick-filter bar and URL sync; `table/` the sortable table, pager and score pill; `open-now/` the strip of open IPOs. `views.check.mjs` checks sorting and quick filters.
- `components/shareholder-quota/`: the /ipos/shareholder-quota page, in the order it reads. `hero/` is the title and the two-pools panel (the issue bar and the rules); `stages/` the stage links (`StageChips`) and the stage groups on one shared tile grid (`columns.ts` picks 3 or 4 columns; `columns.check.mjs` checks it); `tiles/` the Buy before, quota and rumour tiles, the stage track and their shared parts (`parts.tsx`); `guide/` How to apply and the questions. `figureFont.ts` picks mono or the display face for a figure, `summary.ts` writes the one-line list for the meta description, `QuotaTeaser.tsx` is the teaser on home and /ipos. `e2e/shareholder-quota.e2e.mjs` checks the rendered page. Page copy lives in `messages/<lang>/quota.json`.
- `components/planner/`: the /ipos/planner page. `PlannerClient` holds the inputs and lays out the form, verdict, day-by-day bids, money timeline and left-out list, one file each. `usePlan` waits for a typing pause, then asks `/api/planner` (deep search, cached a day in `lib/queries/planner.ts`) while `PlanLoader` shows.
- `components/tools/`: the /tools hub (`hub/`) and one folder per tool, named by its URL slug, plus the parts every tool page shares: `ToolHeader`, `ToolFaq`, `OtherTools`, `Filled` (a message template with its figures in mono) and the class strings in `styles.ts`. Tool paths come from `TOOL_PATH` in `components/layout/nav-links.ts`. Each tool's copy is `messages/<lang>/tool-<slug>.json`; the root layout leaves it out of the client dictionary and `app/[lang]/tools/layout.tsx` adds it back on /tools pages.
- `components/ipo-shared/`: pieces used on more than one page (logo, odds tiles, lifecycle steps and track). `lifecycle.check.mjs` checks the timeline caption the steps pick.
- `lib/ipo/format.ts`: parsing and formatting of IPO data, in labelled sections. It has no runtime imports, so `*.check.mjs` scripts run it under plain Node.
- `lib/ipo/planner/`: the IPO planner. `days.ts` counts working days, `ipo.ts` turns an IPO into bid options and dates, `plan.ts` picks the bids. `plan.check.mjs` checks it against brute force.
- `lib/ipo/calendar/`: the Add to calendar export. `events.ts` turns an IPO's dates into events, `ics.ts` writes the .ics file, `google.ts` builds Google Calendar links. `calendar.check.mjs` checks them.
- `lib/ipo/tools/`: one pure file plus `.check.mjs` per tool, named by its URL slug; `hub.ts` the /tools hub figures.
- `lib/blog/merge.ts`: which GMP, subscription and listing posts redirect to their section on the analysis page, and the links rewritten to match. `merge.check.mjs` checks it.
- `lib/ipo/quota.ts`: the shareholder quota lists: admin overrides and hides applied, rumours apart, and the per-request split into Buy before, approved, filed, closed and listed. `quota.check.mjs` checks it.
- `lib/ipo/score.ts`: the IPO score: section-score mean, QIB adjustment, score bands and colours. It imports `@/lib/ipo/format`, so `score.check.mjs` registers a resolve hook for `@/` paths.
