import { t } from "@/lib/i18n/server";
import { fill, plural } from "@/lib/i18n/locales";
import { formatRupees, gainColor, signedRupees } from "@/lib/ipo/format";
import { defaultCase, unsignedRupees, type ProfitRow } from "@/lib/ipo/tools/ipo-profit-calculator";
import { Explainer, FigureCard } from "@/components/tools/Explainer";
import { Filled } from "@/components/tools/Filled";

/** A worked example from the latest listing (when there is one) with its receipt in a side card, then the formula in words. */
export function Example({ row }: { row: ProfitRow | undefined }) {
  const { example: d, receipt: r } = t().toolProfitCalculator;
  if (!row) {
    return (
      <Explainer id="pc-example" title={d.title} className="mt-14">
        <p className="mt-4 text-pretty text-muted-foreground">{d.formula}</p>
      </Explainer>
    );
  }

  const result = defaultCase(row);
  const lost = result.net < 0;
  const sentence = fill(lost ? d.loss : d.gain, {
    name: row.name,
    sell: formatRupees(row.sell),
    issue: formatRupees(row.issue),
    shares: row.lotShares * row.lots,
    gross: lost ? signedRupees(result.gross) : unsignedRupees(result.gross),
    charges: unsignedRupees(result.charges.total),
    tax: unsignedRupees(result.tax),
    net: unsignedRupees(result.net),
  });

  return (
    <Explainer
      id="pc-example"
      title={d.title}
      className="mt-14"
      aside={(
        <FigureCard
          label={d.title}
          title={row.name}
          rows={[
            { label: r.gross, value: <span className={gainColor(result.gross)}>{signedRupees(result.gross)}</span> },
            { label: r.charges, value: `-${unsignedRupees(result.charges.total)}` },
            { label: fill(r.tax, { rate: `${result.rate}%` }), value: `-${unsignedRupees(result.tax)}` },
          ]}
        >
          <p className="mt-4 border-t border-border pt-4 font-medium text-foreground">
            <Filled template={lost ? r.lose : r.keep} values={{ amount: unsignedRupees(result.net), lots: plural(r.lots, row.lots) }} />
          </p>
        </FigureCard>
      )}
    >
      <p className="mt-4 text-pretty text-foreground">{sentence}</p>
      <p className="mt-4 text-pretty text-muted-foreground">{d.formula}</p>
    </Explainer>
  );
}
