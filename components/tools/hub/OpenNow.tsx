import { ArrowRight, Calculator, Percent } from "lucide-react";
import { ProgressLink } from "@/components/progress/ProgressLink";
import { BidCallPill } from "@/components/ipo-shared/listing-call/BidCallPill";
import { IpoLogo } from "@/components/ipo-shared/IpoLogo";
import { IpoTitleLink } from "@/components/ipo-shared/IpoTitleLink";
import { LiveLabel } from "@/components/ui/LiveLabel";
import { UpdatedAt } from "@/components/ui/UpdatedAt";
import { TOOL_PATH } from "@/components/layout/nav-links";
import { Filled } from "@/components/tools/Filled";
import {
  formatIpoDate, formatRupees, formatTimes, getAllotmentProbability, getProbabilityColor,
} from "@/lib/ipo/format";
import { t } from "@/lib/i18n/server";
import { fill, plural } from "@/lib/i18n/locales";
import { cn } from "@/lib/utils";
import type { nextOpeningOf, openNowOf } from "@/lib/ipo/tools/hub";

type Open = ReturnType<typeof openNowOf>[number];
type Next = ReturnType<typeof nextOpeningOf>[number];

const MAX_CARDS = 6;

const button = "press inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full px-4 text-sm font-medium whitespace-nowrap";
const todayChip = "rounded-full bg-brand-accent px-2.5 py-0.5 text-xs font-medium text-foreground";

/**
 * The IPOs open for bidding, closing soonest first. Each card shows our call, the subscription, the retail odds and the
 * minimum bid, and links into the chances and lot tools. When nothing is open, the next IPOs to open.
 */
export function OpenNow({ ipos, asOf, next }: { ipos: Open[]; asOf: string | null; next: Next[] }) {
  const d = t().tools.openNow;
  if (ipos.length === 0) return next.length ? <NothingOpen next={next} /> : null;
  const hidden = ipos.length - MAX_CARDS;
  return (
    <section aria-labelledby="open-now-title" className="rounded-[18px] bg-secondary p-4 sm:p-5">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <h2 id="open-now-title" className="font-display text-xl font-bold tracking-[-0.015em] text-foreground">{d.title}</h2>
        <LiveLabel />
        <UpdatedAt raw={asOf} label={d.asOf} className="w-full text-sm sm:ml-auto sm:w-auto" />
      </div>
      {/* Phones: a sideways row that shows the edge of the next card. From sm: a grid. */}
      <ul className="-mx-4 mt-4 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 pb-1 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-3">
        {ipos.slice(0, MAX_CARDS).map((ipo) => (
          <li key={ipo.slug} className="w-[85%] shrink-0 snap-start sm:w-auto">
            <OpenCard ipo={ipo} />
          </li>
        ))}
      </ul>
      {hidden > 0 && (
        <ProgressLink href="/ipos" className="press mt-4 inline-flex min-h-11 items-center gap-2 text-sm font-medium text-primary">
          {plural(d.more, hidden)} <ArrowRight aria-hidden className="size-4" strokeWidth={2} />
        </ProgressLink>
      )}
    </section>
  );
}

function Closes({ days, raw }: { days: number | null; raw: string | undefined }) {
  const d = t().tools.openNow;
  if (days === 0) return <span className={todayChip}>{d.closesToday}</span>;
  if (days === 1) return <span className={todayChip}>{d.closesTomorrow}</span>;
  const date = formatIpoDate(raw);
  // Proportional with tabular figures: a mono date inside body text sets a wide gap ("Closes 7  Dec").
  return date ? <span className="text-muted-foreground tabular-nums">{fill(d.closesOn, { date })}</span> : null;
}

/** One open IPO: logo, name, close, and our call with the total subscription it rests on; then retail odds and the min bid, each beside its tool link. */
function OpenCard({ ipo }: { ipo: Open }) {
  const { common: c, tools } = t();
  const d = tools.openNow;
  // Only what the call needs, since the pill's props are sent to the browser.
  const { total_sr, listing_price, closing_date, ipo_dates } = ipo.ipo;
  const oddsColor = getProbabilityColor(ipo.everyoneGetsALot ? 100 : getAllotmentProbability(ipo.retail));
  return (
    <article className="@container flex h-full flex-col rounded-xl border border-border bg-card p-4">
      <div className="flex items-start gap-3">
        <IpoLogo src={ipo.ipo.image_url} name={ipo.name} size="lg" />
        <div className="min-w-0 flex-1">
          <h3 className="font-display font-bold leading-tight tracking-[-0.015em] text-balance text-foreground">
            <IpoTitleLink ipo={ipo.ipo} hasAnalysis={ipo.hasAnalysis} />
          </h3>
          <p className="mt-1.5 flex flex-wrap items-center gap-2 text-sm">
            <Closes days={ipo.closesIn} raw={ipo.closes} />
            {ipo.sme && <span className="rounded-full border border-border px-2 py-0.5 text-xs font-medium text-muted-foreground">{c.board.sme}</span>}
          </p>
          <p className="mt-2 flex flex-wrap items-center gap-2 text-sm font-medium text-foreground">
            <BidCallPill ipo={{ total_sr, listing_price, closing_date, ipo_dates }} />
            {ipo.total !== null && <span><Filled template={d.total} values={{ times: formatTimes(ipo.total) }} /></span>}
          </p>
        </div>
      </div>
      <div className="mt-auto pt-4">
        <div className="grid grid-cols-1 gap-x-3 gap-y-2 border-t border-border pt-4 @min-[18rem]:grid-cols-[minmax(0,1fr)_auto] @min-[18rem]:items-center @min-[18rem]:gap-y-3">
          <p className="min-w-0 text-sm">
            {ipo.retail === null ? (
              <span className="text-muted-foreground">{d.noReading}</span>
            ) : (
              <>
                <span className="block font-medium text-foreground"><Filled template={d.retail} values={{ times: formatTimes(ipo.retail) }} /></span>
                <span className={cn("block font-medium", oddsColor)}>
                  {ipo.everyoneGetsALot ? d.everyone : <Filled template={d.odds} values={{ n: ipo.oddsN ?? "" }} />}
                </span>
              </>
            )}
          </p>
          <ProgressLink href={`${TOOL_PATH.allotmentChances}?ipo=${ipo.slug}`} className={cn(button, "bg-primary text-primary-foreground hover:bg-primary/90")}>
            <Percent aria-hidden className="size-4" strokeWidth={2} />
            {d.chances}
          </ProgressLink>
          <p className="mt-2 min-w-0 text-sm @min-[18rem]:mt-0">
            <span className="block font-medium text-foreground">
              {ipo.minBid ? <Filled template={d.minBid} values={{ amount: formatRupees(ipo.minBid) }} /> : <span className="text-muted-foreground">{d.noBid}</span>}
            </span>
          </p>
          <ProgressLink href={`${TOOL_PATH.lotCalculator}?ipo=${ipo.slug}`} className={cn(button, "border border-border bg-card text-foreground hover:bg-secondary")}>
            <Calculator aria-hidden className="size-4" strokeWidth={2} />
            {d.lots}
          </ProgressLink>
        </div>
      </div>
    </article>
  );
}

/** Nothing open: the next IPOs to open, with their dates. */
function NothingOpen({ next }: { next: Next[] }) {
  const d = t().tools.openNow;
  return (
    <section aria-labelledby="open-now-title" className="rounded-[18px] bg-secondary p-4 sm:p-5">
      <h2 id="open-now-title" className="font-display text-xl font-bold tracking-[-0.015em] text-foreground">{d.emptyTitle}</h2>
      <p className="mt-1 text-sm text-muted-foreground">{d.emptyHint}</p>
      <ul className="mt-4 grid gap-3 sm:grid-cols-3">
        {next.map((ipo) => (
          <li key={ipo.name} className="flex items-center gap-3 rounded-xl border border-border bg-card p-4">
            <IpoLogo src={ipo.ipo.image_url} name={ipo.name} size="lg" />
            <div className="min-w-0">
              <h3 className="font-display font-bold leading-tight tracking-[-0.015em] text-foreground">
                <IpoTitleLink ipo={ipo.ipo} hasAnalysis={ipo.hasAnalysis} />
              </h3>
              <p className="mt-1 text-sm">
                {ipo.days === 0 ? (
                  <span className={todayChip}>{d.opensToday}</span>
                ) : (
                  <span className="text-muted-foreground tabular-nums">{fill(d.opensOn, { date: formatIpoDate(ipo.opens) ?? ipo.opens })}</span>
                )}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
