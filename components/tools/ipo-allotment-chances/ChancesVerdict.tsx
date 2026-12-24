"use client";

import { Filled } from "@/components/tools/Filled";
import { formatIstTimestamp, formatRupees, formatTimes, getProbabilityColor } from "@/lib/ipo/format";
import { categoriesFor, isCertain, oddsFor, oddsText, percentText, type ChanceIpo, type Odds, type Query } from "@/lib/ipo/tools/ipo-allotment-chances";
import { useT } from "@/lib/i18n/client";
import { fill } from "@/lib/i18n/locales";
import { cn } from "@/lib/utils";

/** The verdict: the odds as a big figure, the sentence and its inputs, then per category, expected allotments and money blocked. */
export function ChancesVerdict({ ipo, q, odds, whatIf, hasLive }: { ipo: ChanceIpo | null; q: Query; odds: Odds; whatIf: number | null; hasLive: boolean }) {
  const { common: c, ipo: words, toolAllotmentChances: d } = useT();
  const category = words.categories[q.category];
  const oneIn = odds.n === null ? c.na : fill(c.oneIn, { n: odds.n });
  const times = formatTimes(odds.subscription);
  const capturedAt = formatIstTimestamp(ipo?.subscription_captured_at);
  const partial = odds.p !== null && odds.p < 1;

  return (
    <div aria-live="polite" className="mt-6 border-t border-border pt-6">
      {!hasLive && <p className="mb-4 max-w-[60ch] text-sm text-pretty text-muted-foreground">{ipo ? fill(d.result.noData, { name: ipo.name }) : d.result.manual}</p>}
      <p className="text-xs font-medium uppercase tracking-[0.04em] text-muted-foreground">{d.result.label}</p>
      <p className={cn("mt-1 font-mono text-[40px] font-medium leading-none tabular-nums sm:text-5xl", getProbabilityColor(odds.p === null ? null : odds.p * 100))}>
        {oddsText(odds, { ...c, allIn: "100%" })}
      </p>
      <p className="mt-3 max-w-[60ch] text-lg text-pretty text-foreground">
        {isCertain(odds) && fill(d.result.full, { category })}
        {partial && <Filled template={d.result.one} values={{ odds: oneIn, category }} />}
        {partial && q.pans > 1 && odds.family !== null && <> <Filled template={d.result.family} values={{ pans: q.pans, percent: percentText(odds.family) }} /></>}
      </p>
      {whatIf === null && partial && (
        <p className="mt-1 text-sm text-muted-foreground"><Filled template={d.result.proof} values={{ category, times, odds: oneIn }} /></p>
      )}
      {odds.p !== null && (
        <p className="mt-3 max-w-[70ch] text-xs text-pretty text-muted-foreground">
          <Filled template={d.result.inputs} values={{ category, times }} />{" "}
          {whatIf !== null ? d.result.yours : (
            <>
              {capturedAt && <Filled template={d.result.asOf} values={{ time: capturedAt }} />}
              {ipo?.stage === "live" && ipo.subscription_is_provisional && <> {d.result.provisional}</>}
            </>
          )}
        </p>
      )}

      <dl className="mt-6 grid gap-4 sm:grid-cols-3 sm:gap-0 sm:divide-x sm:divide-border">
        {ipo && hasLive && (
          <div className="sm:pr-5">
            <dt className="text-xs text-muted-foreground">{d.result.perCategory}</dt>
            <dd className="mt-1.5 space-y-1">
              {categoriesFor(ipo).map((key) => {
                const each = oddsFor(ipo, key, 1);
                return (
                  <div key={key} className="flex justify-between gap-3 text-sm">
                    <span className="text-foreground">{words.categories[key]}</span>
                    <span className={isCertain(each) ? "text-score-good" : "font-mono tabular-nums text-foreground"}>{oddsText(each, { ...c, allIn: d.result.allIn })}</span>
                  </div>
                );
              })}
            </dd>
          </div>
        )}
        {odds.expected !== null && (
          <div className="sm:px-5">
            <dt className="text-xs text-muted-foreground"><Filled template={d.result.expected[q.pans === 1 ? "one" : "other"]} values={{ pans: q.pans }} /></dt>
            <dd className="mt-1.5 font-mono text-lg font-medium tabular-nums text-foreground">{Number(odds.expected.toFixed(2))}</dd>
          </div>
        )}
        {odds.amount !== null && odds.blocked !== null && (
          <div className="sm:pl-5">
            <dt className="text-xs text-muted-foreground">{d.result.blocked}</dt>
            <dd className="mt-1.5 font-mono text-lg font-medium tabular-nums text-foreground">{formatRupees(odds.amount)}</dd>
            {q.pans > 1 && <dd className="text-xs text-muted-foreground"><Filled template={d.result.blockedTotal} values={{ amount: formatRupees(odds.blocked), pans: q.pans }} /></dd>}
          </div>
        )}
      </dl>
      {odds.withRetail !== null && partial && (
        <p className="mt-4 text-sm text-foreground"><Filled template={d.result.both} values={{ percent: percentText(odds.withRetail) }} /></p>
      )}
      {odds.usesCombinedNii && <p className="mt-3 text-xs text-muted-foreground">{d.result.combinedNii}</p>}
    </div>
  );
}
