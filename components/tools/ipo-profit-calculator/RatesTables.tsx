import { t } from "@/lib/i18n/server";
import { fill } from "@/lib/i18n/locales";
import { PROFIT_RULES, rateWithCess } from "@/lib/ipo/tools/ipo-profit-calculator";
import { TOOL_H2, TOOL_TD as TD, TOOL_TH as TH } from "@/components/tools/styles";

/** The tax rates for the year (with cess) and the sell-side charges, as two tables. */
export function RatesTables() {
  const d = t().toolProfitCalculator;
  const taxRows = [
    [d.form.short, d.rates.shortRate, PROFIT_RULES.stcgRate, d.rates.shortSection],
    [d.form.long, d.rates.longRate, PROFIT_RULES.ltcgRate, d.rates.longSection],
  ] as const;
  const chargeRows = [
    ["STT", d.rates.sttAmount], [d.receipt.exchange, d.rates.exchangeAmount], [d.receipt.sebi, d.rates.sebiAmount],
    ["GST", d.rates.gstAmount], [d.receipt.dp, d.rates.dpAmount], [d.rates.stamp, d.rates.stampAmount],
  ] as const;
  return (
    <section aria-labelledby="pc-rates" className="mt-14 grid gap-10 lg:grid-cols-2">
      <div className="min-w-0">
        <h2 id="pc-rates" className={TOOL_H2}>{fill(d.rates.title, { fy: PROFIT_RULES.fy })}</h2>
        <table className="mt-4 w-full border-collapse text-sm">
          <thead className="border-b border-border">
            <tr>
              <th scope="col" className={TH}>{d.rates.holding}</th>
              <th scope="col" className={TH}>{d.rates.rate}</th>
              <th scope="col" className={TH}>{d.rates.withCess}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {taxRows.map(([held, rate, base, section]) => (
              <tr key={held}>
                <th scope="row" className={`${TD} text-left font-medium text-foreground`}>
                  {held}
                  <span className="mt-0.5 block text-xs font-normal text-muted-foreground">{d.rates.section}, {section}</span>
                </th>
                <td className={TD}>{rate}</td>
                <td className={`${TD} font-mono tabular-nums`}>{rateWithCess(base)}%</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-3 text-xs text-pretty text-muted-foreground">{d.rates.note}</p>
      </div>
      <div className="min-w-0">
        <h2 className={TOOL_H2}>{d.rates.chargesTitle}</h2>
        <table className="mt-4 w-full border-collapse text-sm">
          <thead className="border-b border-border">
            <tr>
              <th scope="col" className={TH}>{d.rates.charge}</th>
              <th scope="col" className={TH}>{d.rates.amount}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {chargeRows.map(([charge, amount]) => (
              <tr key={charge}>
                <th scope="row" className={`${TD} text-left font-medium text-foreground`}>{charge}</th>
                <td className={`${TD} text-pretty`}>{amount}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
