# IPO Milega design system

Direction **C1 "Market green"**. This file is the source of truth for how ipomilega.in looks and reads. When a rule here conflicts with existing code, the rule wins and the code gets updated.

- Tokens: [`tokens.css`](tokens.css)
- Logo files: [`logo/`](logo)
- Visual board with the rejected options: [`brand-board.html`](brand-board.html). Open it in a browser. Only the C1 board applies.

## 1. Brand

| | |
|---|---|
| Audience | Indian retail investors, mostly on phones, bidding through their broker's UPI flow |
| Promise | You know whether an IPO is worth it, and your odds, before you bid |
| Core idea | "Milega?" Will I get it? |
| Tagline | **Milega? Check first.** |
| Personality | Bold, plain-spoken, a little cheeky. Never hype. |
| Avoid | Tip-channel hype, casino energy, crypto neon, paper-and-serif nostalgia |

## 2. Logo

**Mark:** three candlesticks on a shared base that read as an M. The first opens tall, the second dips, and the third, in marigold, closes above where the first opened. That's the listing-day breakout.

| File | Use |
|---|---|
| `logo/mark.svg` | Default, on chalk or white |
| `logo/mark-reversed.svg` | On the ink green, for example dark panels |
| `logo/app-icon.svg` | Favicon, apple-icon and social avatar. Ink tile with chalk candles. |
| `logo/app-icon-marigold.svg` | Secondary icon, for promo tiles only |

**Geometry** (64-unit grid): candle bodies are 12 wide with radius 3. Wicks are 2.5 wide with round caps. Bodies sit at x = 8, 26 and 44. The marigold candle is always the rightmost one.

**Wordmark:** `IPO Milega` in Schibsted Grotesk. "IPO" is Black (900) and "Milega" is Medium (500), both in ink green. The contrast comes from weight only. Tracking is -0.045em.

**Rules**
- Clear space is the width of one candle body on every side.
- Minimum size is 16px for the mark. Below 24px, drop the wicks and use the app-icon form.
- Never recolour the candles, add a gradient, rotate, outline, or tint "Milega". The only colours are ink green, chalk and marigold.

## 3. Colour

One ink and one accent. Data colours are separate and only mean up, down or caution.

| Token | Hex | Role |
|---|---|---|
| `--foreground`, `--primary`, `--brand-mark` | `#0F3B2E` | **Market green.** Text, headings, logo, primary buttons |
| `--brand-accent` | `#F0A92E` | **Marigold.** Fills only: the breakout candle, "today" chips, the arrow circle in the main CTA, the underline on highlighted words |
| `--background` | `#FAFAF6` | **Chalk.** The page |
| `--card`, `--popover` | `#FFFFFF` | Cards and inputs |
| `--secondary`, `--muted`, `--accent` | `#F3F2EB` | **Surface.** Quiet panels, hover fills, tab strips |
| `--muted-foreground` | `#5E6B63` | Secondary text, labels, captions |
| `--border`, `--input` | `#E3E0D6` | Hairlines |
| `--score-good` | `#157A3A` | Gains, scores above 6, odds 60% and up |
| `--score-mid` | `#94620C` | Scores above 3 up to 6, odds 25–59%. A text-safe amber, not marigold. |
| `--score-bad`, `--destructive` | `#B23A24` | Losses, scores 3 and below, odds under 25%, closing today |
| `--score-good-on-ink`, `--score-mid-on-ink`, `--score-bad-on-ink` | 45% of the data colour mixed into chalk | The same three data colours on ink panels, where the plain ones are too dark to read |
| `--chart-1..5` | ink, gain, marigold, loss, muted | Chart series only. Revenue is chart-1, expense chart-5. Profit uses `--score-good` or `--score-bad`. |

**Rules**
- **Marigold is never text on chalk or white** (1.9:1). It's allowed as text only on ink green (6.2:1).
- Keep marigold to a small area (Itten's contrast of extension): at most one marigold element per card and per screen region.
- Gain green sits close to the brand green. Always pair a gain with its sign or arrow (`+38.23%`, ↑), so colour is never the only signal.
- Shadows are tinted with the ink (`rgb(15 59 46 / …)`), never black.
- Light theme only. The site has no theme toggle, so there is no dark palette to maintain.

**Contrast** (WCAG, all at least 4.5:1 for text):

| Pair | Ratio |
|---|---|
| Ink on chalk / white / surface | 11.9 / 12.5 / 11.1 |
| Muted on chalk / white / surface | 5.3 / 5.6 / 5.0 |
| Gain on chalk / white | 5.1 / 5.3 |
| Amber (`--score-mid`) on chalk | 5.0 |
| Loss on chalk / white | 5.7 / 6.0 |
| Chalk on ink, marigold on ink | 11.9 / 6.2 |

## 4. Typography

| Role | Family | Weights | Tailwind |
|---|---|---|---|
| Display | Schibsted Grotesk (variable) | 700 headings, 900 hero and wordmark | `font-display` |
| Body | Figtree (variable) | 400, 500, 600 | `font-sans` (default) |
| Figures | DM Mono | 400, 500 | `font-mono` |
| Hindi and Gujarati text | Noto Sans Devanagari, Noto Sans Gujarati (variable) | fallbacks in both stacks | after Figtree and Schibsted in `font-sans` and `font-display` |

Load them with `next/font/google` in `app/[lang]/layout.tsx`. Preload only Figtree, which is the LCP text; set `preload: false` on the rest. English pages fetch four font files: two variable, plus DM Mono's two weights. A Hindi or Gujarati page fetches one more, the Noto face for its script, because the Latin faces have no glyphs for it; the browser only downloads it when that script appears. Headings in those scripts drop the negative tracking and use line-height 1.2 (`:lang()` rule at the end of `globals.css`): the marks above and below the line need the room.

**Scale** (mobile to desktop)

| Use | Size | Weight | Tracking | Leading |
|---|---|---|---|---|
| Hero (home band) | 32 → 40px | 900 | -0.035em | 0.95 |
| Home section title (h2) | 24 → 30px | 700 | -0.025em | 1.15 |
| Page title (h1) | 44 → 60px | 900 | -0.035em | 0.95 |
| Section title (h2) | 32 → 44px | 700 | -0.03em | 1.05 |
| Card title | 18 → 20px | 700 | -0.015em | 1.2 |
| Body | 16px | 400 | 0 | 1.55 |
| Small | 14px | 400 / 500 | 0 | 1.5 |
| Label | 12px | 500 | +0.04em, uppercase allowed | 1.3 |
| Figure | 14–18px mono | 500 | 0, `tabular-nums` | 1.2 |

Exception, /ipos/shareholder-quota only: the page reads as a compact reference, so its title is 32 → 40px, the stage headings 18 → 20px and the How to apply and Questions titles 20 → 24px. The Buy before countdown is mono at 24 → 28px and the rules values 18 → 20px. Hindi and Gujarati set both in the display face, since DM Mono has no Devanagari or Gujarati glyphs.

**Rules**
- Every number (prices, subscription, odds, dates, counts) is `font-mono tabular-nums`. Exception, the home page's own sections: large figures use the display face and small ones the body face, so a card reads as one voice.
- Sentence case for headings and buttons. Uppercase only for short labels such as `MAINBOARD` and `LIVE`.
- No serif and no italics for emphasis. Highlight a phrase with ink plus a marigold underline (`text-decoration-color: var(--brand-accent)`, thickness 0.14em, offset 0.1em).
- Headings use `text-wrap: balance` and paragraphs `text-wrap: pretty`. Keep body text under about 65 characters per line.
- `font-serif` is retired. Replace it with `font-display` when touching a file.

## 5. Space, shape and depth

- **Container:** `.app-container`, max 1280px, gutters 16 / 24 / 32px.
- **Spacing scale:** Tailwind's 4px scale. Card padding is 16–20px, the gap between cards is 16–24px, and home sections are `py-8 sm:py-12`, so stacked sections sit 64px apart on phones and 96px from sm.
- **Radius:** chips and buttons are full pills, cards 12px (`rounded-xl`), large panels 18px, inner tiles 8px. Nested radii shrink from the outside in.
- **Borders:** 1px `--border`. Cards have a border or a surface fill, never both plus a shadow.
- **Depth:** cards rest with `--shadow-card` and lift to `--shadow-lift` on hover (the `card-lift` utility).
- **Z-index:** content 0–10, sticky bars 40, header 50, overlays and sidebar 40–50, skip link 60, progress bar 60 (it takes no clicks, so it never covers the skip link). Nothing else.

## 6. Components

These are the site's existing patterns, restyled with the tokens above.

- **Hero:** compact band, not a full-screen opener. Tagline h1 with one highlighted phrase and a subline. No counts, no CTA, no side panel and no announcement banner. Exception: /ipos/shareholder-quota explains the idea on an ink panel beside the title (under it below lg), titled "Two shots at one IPO": the issue drawn to scale as a bar, nine parts chalk at 35% for retail, HNI and QIB and one part marigold for the quota at its 10% cap, a two-item key saying who bids in each, the line that the two bids are not multiple bids, then the three rules (1 share, ₹2 lakh, record date "set in the RHP") in a row split by hairlines. It is static: it sits above the fold. Rule values are mono only when they are figures (1, ₹2 lakh); words such as "Record date" use the display face. The last-checked line sits under the subline, and the section chips with counts under that, in the title column; the Buy before chip is filled ink, since it is the one stage to act on. Under the hero band, full width (never in the title column, where it would stretch the ink panel), a real table answers the search before any tile: every upcoming quota IPO with its parent share, stage, last day to buy and bidding dates (one muted "Dates not announced yet" across both when neither exists), and a trailing "Am I eligible?" link to the checker in its own column with a 44px target, dated rows first, scrolling inside its own box on phones. Below it, each non-empty stage (Buy before, SEBI approved, DRHP filed, Rumoured, Bidding closed, Recently listed) is a group: an h2 with its count, the hint in full (it says how sure the stage is, so it is never cut to one line), then white tiles. Buy before sits first on a row of its own as full-width cards: name, parent and countdown; the last-day row, stage track and buying note; the figures, three columns split by hairlines from lg, stacked below. Once the last day has passed while bidding is still open, a line under "Too late to buy" says earlier holders can still bid and until when. The other groups share one grid (1 column on phones, 2 on tablets, 3 from lg, 3 or 4 from xl, whichever leaves fewer empty slots); a group spans as many columns as it has tiles, so small groups share a row. Every tile has the same four parts on rows shared through CSS subgrid: name and "Hold 1 share of" the parent, with an "Am I eligible?" text link to the checker while bidding is still ahead; a hairline date row (label left, mono date right); the stage track; the figures (each parent's closing price on one line with its day, issue size, quota), pinned to the foot. The offer document (or, for a rumour, the announcement) is a round 44px icon link top right of the name, with its label as a tooltip and screen-reader text. A rumour whose draft or SEBI approval lapsed stops its stage track at that step with a hollow red ring holding an ×, labelled "Approval lapsed" or "Draft lapsed" in `--destructive`, and its text row says a fresh draft is needed. Tiles carry no stage note: the group heading and hint already say the stage. So tiles in a row are equal height and line up. The Buy before card has a 2px ink border, the marigold underline on the parent and the countdown under the parent. Bidding closed and Recently listed tiles are flat surface tiles. Under the grid, past a hairline, How to apply is a five-step timeline in time order (last day to buy, next trading day, RHP date, IPO opens, allotment), each with a small uppercase "when" label: a vertical ink rail on phones, one row from md whose hairline track fills with ink segment by segment (`grow-in`, each segment's range starting later) as it scrolls in. The RHP date dot is marigold, the one deadline that decides eligibility. Questions follow, all answers open, in two columns from lg.
- **Header:** logo left and nav right. The active link uses `aria-current="page"` and the `underline-grow` utility.
- **Section heading (home):** display h2 with an optional 15px muted line on the left, an underlined "View all" on the right. The first heading holds the Mainboard and SME switch instead.
- **Home IPO card:** white card with a 1px border and `card-lift`, 3 columns from 1160px, 2 from 768px. Row 1 is the trimmed logo (at most 180 by 56px, every logo about the same area) with our call at the right; the name and board go under both. Then one large figure at the left edge and two small ones at the right edge, then two facts over a hairline. The three parts share rows through subgrid. The whole card is the link. Open: retail odds, HNI odds, subscription. Opening soon: issue size, price range, our score.
- **Home IPO row:** Bidding closed and Recently listed, five each, side by side from lg. A 44px logo tile, the name with what happens next under it, one figure at the right. "Allotment today" is the marigold chip.
- **Call chip (home):** Apply and Avoid as a solid `--score-good` or `--score-bad` pill with white text, Wait as a white pill with a border. Always an icon and a word, all the same width.
- **Home with nothing open:** the heading says what opens next, with those IPOs as cards when it is within 5 days. Beyond that the newsletter signup takes the cards' place.
- **Buttons:**
  - Primary is a pill on `--primary` with chalk text, with the trailing arrow in a marigold circle.
  - Secondary is a pill with a 1px border.
  - Pressed state is `scale(0.98)`.
- **Chips:** pill, 12px text. The "today" chip is a marigold fill with ink text, and the live chip uses a `pulse-ring` dot.
- **Empty state:** the shared `EmptyState` component. Dashed border in `--border`, surface icon tile, display title, one-line hint.
- **Score:** coloured by `getRiskTextColor`. In lists it is `ScorePill`, a mono `tabular-nums` pill with a smaller `/10` on an 11% tint of its own colour. On the analysis page the headline score is a display-700 figure. Shows a muted `–` when there is no analysis.
- **BidCallPill:** Apply, Avoid or Wait as a 12px pill, always an icon and a word so colour is never the only signal: check in `--score-good`, cross in `--score-bad`, clock in ink, each on an 8% tint of its colour mixed into white, never into transparent (Wait on surface). Colours and icons live in `bid-call-look.ts`. Renders nothing once the IPO lists.
- **Thin QIB flag:** a 12px pill in `--score-bad` on its 8% tint, a flag icon and "Only 1% for QIBs", on IPOs that give QIBs under 10% of the issue. It sits beside the board name in the IPO list and beside the stage chip on the details page, where the subscription card also says why.
- **IPO list columns (/ipos):** from lg each panel carries its own column titles in a surface strip at its top, on the same grid as its rows.
- **Call panel (analysis page):** the same icon, word and tint at display size, 48 → 72px (40 → 72px in Hindi and Gujarati), on a 12px panel. Under it, in this order: why (the subscription figure), what to do next, on Apply and Avoid how that call did on the IPO's board as counts ("74 of 82"), then in small muted text what the call covers and the limits (on Wait, the rule's record). No marigold and no promise of a return.
- **Early read (SME, IPO page):** a white bordered 12px panel under the call, always quieter than it: label at 24 → 30px with its own icon (rising line in `--score-good`, dash in ink, falling line in `--score-mid`; red stays with Avoid), one count sentence, then at most 4 reasons. A reason is a check or amber triangle, a tag, "For" or "Against" and an unnumbered bar, and opens to one sentence. Two columns from lg. One closed `Disclosure` once the call is Apply or Avoid. Never a percentage for this IPO.
- **Disclosure:** a full-width text button with `aria-expanded` and a chevron level with the first line of the label, at least 44px tall, closed at first.
- **Call record strip (home):** one 15px sentence of counts on a surface panel under the quota link, linking to `/about#how-we-call`.
- **Company checks ("Before you hold it"):** white 18px panel, two columns from md, rows split by hairlines, flags first. A flag is an amber triangle and "Watch", a pass a green check and "Clear". A check without data is left out.
- **Prospectus facts ("What the prospectus says"):** white 18px panel after the company checks. First one line of counts, the points to look at in display type and the rest at 14px, each with the icon its rows use: amber triangle for look, green check for clear, muted info circle for good to know, muted question mark for not found. Then the page strip: the prospectus as one line from first page to last, a tall amber mark for each point to look at and a short ink mark for every other fact. Then two columns from lg: at most 5 points with the rest behind a `Disclosure`, and the other facts folded by topic. A row is one sentence and its mono page number, and opens to why it matters. Never a score, a total grade or red.
- **IPO list header (/ipos):** title 34 → 44px (smaller than other pages, so the first IPO shows on the first screen), the date with today's line, then search and board beside it. The title reads "Listed IPOs" on the Listed tab.
- **Stage tabs (/ipos):** Open, Upcoming, Closed, Listed with counts, one shown at a time. The ink underline marks the chosen tab. The first stage with IPOs opens. Search covers every stage and opens the one with the match.
- **IPO rows (/ipos):** grouped under the next date ("Closes today" on marigold), each group a white panel. A row shows two figures and our call (score while upcoming); the arrow unfolds dates and the rest. Columns from lg, two lines below.
- **Results panel (/ipos, Listed):** ink panel with how many listed above the issue price, the same split at our call's subscription, and a chart of gains whose bars filter the list. Under the other tabs a small strip of it leads to Listed.
- **Lifecycle track:** Open, Close, Allot and List as four dots on a line. Done is ink, today marigold, future hollow.
- **Analysis summary panel:** white 18px panel with the h1, then the call panel beside a bordered score panel of the same height (score, verdict, key facts at its foot), then the headline figures as three full-width tiles and the timeline. Once listed there is no call, so the score panel takes the full row with the key facts beside the score.
- **About page:** from lg each heading sits left and its text right, on the same two columns as the "What we do" cards.

## 7. Motion

Motion follows the same rules Apple's interfaces do: things move like physical objects, every movement means something, touch gets an instant response, and nothing makes you wait. Each animation below names the feeling it is for and the natural movement it borrows from. If a new animation can't fill in both columns, it doesn't ship.

- **Easing:** `--ease-out` for colour and fades. `--ease-spring` (a lightly damped spring, about 3% overshoot, written with CSS `linear()`) for anything that moves; browsers without `linear()` fall back to `--ease-out`. Durations: fast (150ms) for colour, base (250ms) for hover, slow (500ms) for springs and reveals. Presses respond in 100ms.
- **Properties:** only `transform` and `opacity`. No animating layout, `clip-path` or filters.
- **Load:** nothing animates above the fold on load. Scroll-driven animations use `animation-timeline: view()`, so anything already fully on screen starts at rest and costs nothing. All motion is CSS; no JS animation library and no IntersectionObserver.
- Everything is disabled under `prefers-reduced-motion: reduce`.

| Utility | Feeling | Natural reference | Used on |
|---|---|---|---|
| `card-lift` | "It responds to me" | A cork bobbing up on water and settling | Cards: float up on hover, dip on press |
| `press` | Something gave way under my finger | A pressed spring pushing back | Pills, segmented control, pager, "View all" |
| `reveal`, `reveal-stagger` | Calm, things arriving in order | Leaves landing and settling, one after another | Sections below the fold, card grids, table rows and the lists on the details page, in waves of three |
| `grow-in` | A value filling up to where it belongs; progress toward today | Water filling a channel, a stem growing toward light | Subscription, money and risk-mix bars, the issue timeline's progress line, the reached part of a lifecycle track, the planner's money timeline, the shareholder quota How to apply rail |
| `bloom` | The verdict opening up | A flower opening from its centre | The score radar |
| `dot-in` | Each point of a score counted out | Beads catching light one by one | Every 10-dot score scale |
| `gain-rise` / `gain-sink` (via `gainMotion`) | Optimism or caution, without alarm | Bubbles rise, stones sink | Listing gain figures |
| `pulse-ring` | "This is happening now" | A ripple where a drop just landed | Live badge, today's step on a lifecycle track or the issue timeline |
| `glint` | Anticipation: results are out | Sunlight glinting off water | The solid "Check allotment" on allotment day |
| `link-line`, `link-quiet` | This goes somewhere | A pencil line inked over | Every text link: a 1px line at 35% that turns solid on hover. Quiet hides it until hover (titles, footer, breadcrumbs). One line per row at a time |
| `underline-grow`, `row-hover` | Where am I pointing | — | Nav and tabs, list rows |

## 8. Voice

- Write from the investor's side: "Allotment today", "Closes tomorrow", "Your odds".
- Plain and specific. Use real numbers, and no exclamation marks.
- Errors say what happened and what to do: "Connection failed. Please try again."
- Never promise returns. Every analysis page keeps the not-investment-advice note.

## 9. Performance budget

Every design change has to keep these numbers:

- Homepage Lighthouse (mobile) performance must not drop below master's. Accessibility 100, best practices 100, SEO 100. CLS 0.
- CSS is inlined into the HTML (`experimental.inlineCss`), so every KB is paid on every page. Keep utilities compact and don't let Tailwind scan docs folders (see the `@source not` lines in `app/globals.css`).
- The financial trend is two bar charts: revenue (with expense only when the source states it), then profit after tax on its own scale. Every bar carries its figure, so there is no value axis or tooltip. A part-year period gets a note under the charts.
- Charts (recharts) load through `next/dynamic` and stay out of the first-load bundle. Analytics load on idle.
- Four font files at most on English pages, five on Hindi and Gujarati pages. Only the LCP font is preloaded.
- Animations are CSS only and move only `transform` and `opacity`. Don't add a JS animation library. Infinite animations (`pulse-ring`, `glint`) stay small and composited.

## 10. Checklist for any UI change

- [ ] Every colour comes from a token in this file.
- [ ] Marigold is used only as a fill or on ink, in one small area.
- [ ] Numbers use mono with tabular figures.
- [ ] Headings use `font-display` in sentence case.
- [ ] Interactive elements have hover, pressed and `:focus-visible` states.
- [ ] Works at 360px wide with no horizontal scroll.
- [ ] Lighthouse compared against master before merging.
