import type { ReactNode } from "react";
import { useT } from "@/lib/i18n/client";
import { fill, plural } from "@/lib/i18n/locales";
import { formatRupeesPaise, gainColor, signedRupees } from "@/lib/ipo/format";
import { PROFIT_RULES, unsignedRupees, type profitOf } from "@/lib/ipo/tools/ipo-profit-calculator";

type Result = ReturnType<typeof profitOf>;

/** A template with one {amount} slot filled by a node, so the figure can carry its own type. */
function withFigure(template: string, values: Record<string, string | number>, figure: ReactNode) {
  const [before, after = ""] = fill(template, values).split("{amount}");
  return <>{before}{figure}{after}</>;
}

/** The three-line receipt (gross, charges, tax), then what you keep. Only the gross line carries a sign and colour. */
export function Receipt({ result, lots, longTerm, note }: { result: Result | null; lots: number; longTerm: boolean; note: string | null }) {
  const d = useT().toolProfitCalculator.receipt;
  if (!result) return <p className="text-sm text-pretty text-muted-foreground">{d.empty}</p>;

  const { charges } = result;
  const lines = [
    [d.stt, charges.stt], [d.exchange, charges.exchange], [d.sebi, charges.sebi], [d.gst, charges.gst], [d.dp, charges.dp], [d.brokerage, charges.brokerage],
  ] as const;
  const lost = result.net < 0;
  const lotWords = plural(d.lots, lots);

  return (
    <div>
      <div className="divide-y divide-border">
        <Line label={d.gross}>
          <span className={gainColor(result.gross)}>{signedRupees(result.gross)}</span>
        </Line>
        <div className="py-3">
          <details className="group">
            <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 [&::-webkit-details-marker]:hidden">
              <span className="text-sm text-foreground">
                {d.charges}
                <span className="ml-2 text-xs text-muted-foreground underline decoration-dotted underline-offset-4 group-open:no-underline">{d.itemise}</span>
              </span>
              <span className="font-mono tabular-nums text-foreground">-{unsignedRupees(charges.total)}</span>
            </summary>
            <ul className="mt-2 space-y-1 rounded-lg bg-secondary px-3 py-2.5 text-xs text-muted-foreground">
              {lines.map(([label, value]) => (
                <li key={label} className="flex justify-between gap-4">
                  <span>{label}</span>
                  <span className="font-mono tabular-nums">{formatRupeesPaise(value)}</span>
                </li>
              ))}
            </ul>
          </details>
        </div>
        <Line label={fill(d.tax, { rate: `${result.rate}%` })}>-{unsignedRupees(result.tax)}</Line>
      </div>

      <p className="mt-4 border-t-2 border-foreground pt-4 font-display text-xl font-bold tracking-[-0.015em] text-balance text-foreground sm:text-2xl">
        {withFigure(lost ? d.lose : d.keep, { lots: lotWords }, (
          <span className="font-mono text-[28px] font-medium tracking-normal tabular-nums sm:text-[32px]">{unsignedRupees(result.net)}</span>
        ))}
      </p>
      {lost && (
        <p className="mt-2 text-sm text-pretty text-foreground">
          {fill(longTerm ? d.lossLong : d.lossShort, { years: PROFIT_RULES.carryForwardYears })}
        </p>
      )}
      {note && <p className="mt-3 text-xs text-pretty text-muted-foreground">{note}</p>}
    </div>
  );
}

function Line({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex min-h-11 items-center justify-between gap-4 py-3">
      <span className="text-sm text-foreground">{label}</span>
      <span className="font-mono tabular-nums text-foreground">{children}</span>
    </div>
  );
}
