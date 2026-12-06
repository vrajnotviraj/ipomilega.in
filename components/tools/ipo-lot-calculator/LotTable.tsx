import { ProgressLink } from "@/components/progress/ProgressLink";
import { t } from "@/lib/i18n/server";
import { fill, plural } from "@/lib/i18n/locales";
import { formatIpoDate, formatRupees } from "@/lib/ipo/format";
import { costOf, type LotIpo } from "@/lib/ipo/tools/ipo-lot-calculator";
import { TOOL_H2 } from "@/components/tools/styles";

const TH = "px-3 py-3 text-right font-medium first:pl-0 first:text-left";
const TD = "px-3 py-3 text-right align-top";
// The row heading is its own class: text-right and text-left on one element resolve by stylesheet order, not class order.
const ROW_TH = "py-3 pr-3 text-left align-top font-sans font-medium";

/** Every open and upcoming IPO's lot table in one real table: lot size, one lot, retail max, sHNI and bHNI minimums. */
export function LotTable({ ipos }: { ipos: LotIpo[] }) {
  const d = t().toolLotCalculator;
  const lots = (count: number) => plural(d.lots, count);
  const cell = (ipo: LotIpo, count: number) => (
    <>
      {lots(count)}
      <div className="text-xs text-muted-foreground">{formatRupees(costOf(ipo.plan, count))}</div>
    </>
  );

  return (
    <section aria-labelledby="lot-table-title">
      <h2 id="lot-table-title" className={TOOL_H2}>{d.table.title}</h2>
      <div tabIndex={0} role="region" aria-labelledby="lot-table-title" className="mt-4 overflow-x-auto outline-none focus-visible:ring-2 focus-visible:ring-ring/30 rounded-xl border border-border bg-card px-4 sm:px-5">
        <table className="w-full min-w-[640px] text-sm">
          <caption className="sr-only">{d.table.title}</caption>
          <thead>
            <tr className="border-b border-border text-xs uppercase tracking-[0.04em] text-muted-foreground">
              <th scope="col" className={TH}>{d.table.ipo}</th>
              <th scope="col" className={TH}>{d.table.lot}</th>
              <th scope="col" className={TH}>{d.table.oneLot}</th>
              <th scope="col" className={TH}>{d.table.retailMax}</th>
              <th scope="col" className={TH}>{d.table.shniMin}</th>
              <th scope="col" className={TH}>{d.table.bhniMin}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border font-mono tabular-nums text-foreground">
            {ipos.map((ipo, index) => (
              <tr key={ipo.slug ?? index}>
                <th scope="row" className={ROW_TH}>
                  {ipo.analysis && ipo.slug ? <ProgressLink href={`/analysis/${ipo.slug}`} className="underline-grow">{ipo.name}</ProgressLink> : ipo.name}
                  <div className="mt-0.5 flex flex-wrap gap-x-2 text-xs font-normal text-muted-foreground">
                    <span>{ipo.open ? d.table.open : fill(d.table.opens, { date: formatIpoDate(ipo.date) ?? "-" })}</span>
                    {ipo.plan.sme && <span className="font-medium uppercase tracking-[0.04em]">{d.table.sme}</span>}
                  </div>
                </th>
                <td className={TD}>{fill(d.table.shares, { count: ipo.plan.lotShares.toLocaleString("en-IN") })}</td>
                <td className={TD}>{formatRupees(ipo.plan.lotCost)}</td>
                <td className={TD}>{cell(ipo, ipo.plan.rungs[0].maxLots!)}</td>
                <td className={TD}>{cell(ipo, ipo.plan.rungs[1].minLots)}</td>
                <td className={TD}>{cell(ipo, ipo.plan.rungs[2].minLots)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
