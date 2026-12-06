import { t } from "@/lib/i18n/server";
import { formatRupees, gainColor, signedRupees } from "@/lib/ipo/format";
import { defaultCase, type ProfitRow } from "@/lib/ipo/tools/ipo-profit-calculator";
import { ProgressLink } from "@/components/progress/ProgressLink";
import { TOOL_TD as TD, TOOL_TH as TH } from "@/components/tools/styles";

/** Every IPO on the calculator with the default case worked out: issue, shares, sell price, gross and what you keep. */
export function ProfitTable({ rows }: { rows: ProfitRow[] }) {
  const d = t().toolProfitCalculator.table;
  return (
    <table className="mt-4 w-full border-collapse text-sm">
      <caption className="mb-3 max-w-[65ch] text-left text-xs text-pretty text-muted-foreground">{d.caption}</caption>
      <thead className="border-b border-border">
        <tr>
          <th scope="col" className={TH}>{d.ipo}</th>
          <th scope="col" className={`${TH} hidden sm:table-cell`}>{d.issue}</th>
          <th scope="col" className={`${TH} hidden sm:table-cell`}>{d.shares}</th>
          <th scope="col" className={TH}>{d.sell}</th>
          <th scope="col" className={`${TH} text-right`}>{d.gross}</th>
          <th scope="col" className={`${TH} text-right`}>{d.net}</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-border">
        {rows.map((row) => {
          const result = defaultCase(row);
          const shares = row.lotShares * row.lots;
          return (
            <tr key={`${row.stage}-${row.slug ?? row.name}`}>
              <th scope="row" className={`${TD} text-left font-medium text-foreground`}>
                {row.hasAnalysis && row.slug ? <ProgressLink href={`/analysis/${row.slug}`} className="underline-grow">{row.name}</ProgressLink> : row.name}
                <span className="mt-0.5 block font-mono text-xs font-normal tabular-nums text-muted-foreground sm:hidden">
                  {formatRupees(row.issue)} × {shares}
                </span>
              </th>
              <td className={`${TD} hidden font-mono tabular-nums sm:table-cell`}>{formatRupees(row.issue)}</td>
              <td className={`${TD} hidden font-mono tabular-nums sm:table-cell`}>{shares}</td>
              <td className={TD}>
                <span className="font-mono tabular-nums">{formatRupees(row.sell)}</span>
                <span className="mt-0.5 block text-xs text-muted-foreground">{row.source === "listing" ? d.listedTag : d.gmpTag}</span>
              </td>
              <td className={`${TD} text-right font-mono tabular-nums ${gainColor(result.gross)}`}>{signedRupees(result.gross)}</td>
              <td className={`${TD} text-right font-mono font-medium tabular-nums text-foreground`}>{signedRupees(result.net)}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
