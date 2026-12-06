import { ArrowUpRight, FileText } from "lucide-react";
import { ProgressLink } from "@/components/progress/ProgressLink";
import { CalendarLinks } from "@/components/tools/shareholder-quota-eligibility/CalendarLinks";
import { dateOf, isActive, stageLabel, verdict } from "@/components/tools/shareholder-quota-eligibility/verdict";
import { t } from "@/lib/i18n/server";
import { fill, plural } from "@/lib/i18n/locales";
import { daysFromToday, formatRupees } from "@/lib/ipo/format";
import { percentText } from "@/lib/ipo/tools/ipo-allotment-chances";
import { shortName, type Entry } from "@/lib/ipo/tools/shareholder-quota-eligibility";
import { cn } from "@/lib/utils";

/** Chances in 0..1 from the shareholder draw, the retail draw, and either of the two bids. */
export type Odds = { shareholder: number | null; retail: number | null; both: number | null };

function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <>
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="text-right font-mono font-medium tabular-nums text-foreground">{children}</dd>
    </>
  );
}

/** One IPO under the parent: name and documents, the verdict, the countdown, and the figures. */
export function IpoVerdict({ entry, parent, odds }: { entry: Entry; parent: string; odds?: Odds }) {
  const { toolShareholderQuotaEligibility: d, quota } = t();
  const days = entry.status === "buy" ? daysFromToday(entry.lastBuyDate) : null;
  const percent = entry.quotaPercent !== null ? fill(d.facts.quotaOf, { percent: entry.quotaPercent }) : null;
  const quotaValue = entry.quotaSizeCr !== null ? `${formatRupees(entry.quotaSizeCr)} Cr${percent ? `, ${percent}` : ""}` : percent;
  const shareholderOdds = isActive(entry) ? odds?.shareholder ?? null : null;

  return (
    <li className="grid min-w-0 gap-2 py-4">
      <div className="flex items-start justify-between gap-2">
        <h3 className="min-w-0 font-display text-[17px] font-bold leading-snug text-balance break-words text-foreground">
          {entry.slug ? (
            <ProgressLink href={`/analysis/${entry.slug}`} className="underline decoration-dotted decoration-primary/50 underline-offset-4 hover:decoration-solid">
              {shortName(entry.name)} IPO
              <ArrowUpRight aria-hidden className="ml-0.5 -mt-0.5 inline-block size-[0.9em] align-middle text-primary/70" />
            </ProgressLink>
          ) : (
            `${shortName(entry.name)} IPO`
          )}
          <span className="ml-2 inline-block rounded-full bg-secondary px-2.5 py-0.5 align-middle font-sans text-xs font-medium text-muted-foreground">
            {stageLabel(entry)}
          </span>
        </h3>
        {entry.documentUrl && (
          <a
            href={entry.documentUrl}
            target="_blank"
            rel="noopener noreferrer nofollow"
            title={d.actions.document}
            className="press -mr-2 -mt-2.5 inline-flex size-11 shrink-0 items-center justify-center rounded-full text-primary hover:bg-secondary"
          >
            <FileText aria-hidden className="size-[18px]" strokeWidth={2} />
            <span className="sr-only">{d.actions.document} {fill(quota.card.documentFor, { name: entry.name })}</span>
          </a>
        )}
      </div>

      <p className="max-w-[70ch] text-pretty text-foreground">{verdict(entry, parent)}</p>
      {days !== null && days >= 0 && (
        <p className={cn("text-sm font-medium text-pretty", days === 0 ? "text-score-bad" : "text-foreground")}>
          {days === 0 ? d.verdict.today : plural(d.verdict.daysLeft, days)} {fill(d.verdict.after, { date: dateOf(entry.lastBuyDate) })}
        </p>
      )}

      {(quotaValue || shareholderOdds !== null) && (
        <dl className="grid max-w-md grid-cols-[minmax(0,1fr)_auto] gap-x-3 gap-y-1 text-sm">
          {quotaValue && <Fact label={d.facts.quota}>{quotaValue}</Fact>}
          {shareholderOdds !== null && <Fact label={d.facts.oddsShareholder}>{percentText(shareholderOdds)}</Fact>}
          {shareholderOdds !== null && odds?.both != null && <Fact label={d.facts.oddsBoth}>{percentText(odds.both)}</Fact>}
        </dl>
      )}
      {entry.status === "buy" && <CalendarLinks entry={entry} parent={parent} />}
    </li>
  );
}
