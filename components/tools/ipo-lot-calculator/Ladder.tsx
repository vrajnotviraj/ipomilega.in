"use client";

import { useT } from "@/lib/i18n/client";
import { fill, plural } from "@/lib/i18n/locales";
import { formatRupees } from "@/lib/ipo/format";
import { costOf, rungPayment, upiMaxLots, type LotIpo, type Rung, type Tier } from "@/lib/ipo/tools/ipo-lot-calculator";

const CHIP = "rounded-full px-2.5 py-0.5 text-xs font-medium";

/** Retail, sHNI and bHNI as rungs: lot range, money range and how to pay. The reader's rung is tinted; the minimum is marked. */
export function Ladder({ ipo, tier }: { ipo: LotIpo; tier: Tier | null }) {
  const d = useT().toolLotCalculator;
  const { plan } = ipo;
  const single = (rung: Rung) => rung.maxLots === rung.minLots;

  /** "1 to 13 lots", "2 lots" or "70+ lots". */
  const lotRange = (rung: Rung) => {
    if (rung.maxLots === null) return fill(d.ladder.from, { min: rung.minLots });
    if (single(rung)) return plural(d.lots, rung.minLots);
    return fill(d.ladder.range, { min: rung.minLots, max: rung.maxLots });
  };

  /** "₹14,454 up to ₹1,87,902", "₹2,73,600" or "₹10,11,780+". */
  const moneyRange = (rung: Rung) => {
    const from = formatRupees(costOf(plan, rung.minLots));
    if (rung.maxLots === null) return `${from}+`;
    if (single(rung)) return from;
    return `${from} ${fill(d.ladder.upTo, { max: formatRupees(costOf(plan, rung.maxLots)) })}`;
  };

  return (
    <div className="mt-6">
      <h3 className="font-display text-lg font-bold tracking-[-0.015em] text-balance text-foreground sm:text-xl">{fill(d.ladder.title, { name: ipo.name })}</h3>
      <ol className="mt-3 divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
        {plan.rungs.map((rung) => {
          const payment = rungPayment(plan, rung);
          return (
            <li key={rung.tier} className={`grid gap-1 px-4 py-3.5 sm:grid-cols-[9rem_minmax(0,1fr)_auto] sm:items-center sm:gap-4 sm:px-5 ${rung.tier === tier ? "bg-secondary" : ""}`}>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-display font-bold text-foreground">{d.tier[rung.tier]}</span>
                  {rung.tier === tier && <span className={`${CHIP} bg-primary text-primary-foreground`}>{d.ladder.you}</span>}
                  {rung.tier === "retail" && <span className={`${CHIP} border border-border text-foreground`}>{d.ladder.minimum}</span>}
                </div>
                <div className="text-xs text-muted-foreground">{d.ladder.limit[rung.tier]}</div>
              </div>
              <div className="font-mono text-sm tabular-nums text-foreground">
                {lotRange(rung)}
                <span className="text-muted-foreground"> · {moneyRange(rung)}</span>
              </div>
              <div className="text-xs text-muted-foreground sm:text-right">
                {payment === "split" ? fill(d.ladder.split, { lots: upiMaxLots(plan) }) : d.ladder[payment]}
              </div>
            </li>
          );
        })}
      </ol>
      {!plan.fromRows && <p className="mt-2 text-xs text-muted-foreground">{d.ladder.computed}</p>}
    </div>
  );
}
