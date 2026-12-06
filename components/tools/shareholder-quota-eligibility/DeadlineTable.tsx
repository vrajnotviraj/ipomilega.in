import { t } from "@/lib/i18n/server";
import { formatIpoDate, formatRupeesPaise } from "@/lib/ipo/format";
import { shortName, type ParentGroup } from "@/lib/ipo/tools/shareholder-quota-eligibility";
import { stageLabel } from "@/components/tools/shareholder-quota-eligibility/verdict";

/**
 * Every parent and IPO in one table, soonest deadline first. The record date shows as stored; when missing, the cell
 * reads "Trading day after the last date".
 */
export function DeadlineTable({ groups }: { groups: ParentGroup[] }) {
  const d = t().toolShareholderQuotaEligibility.table;
  const head = "px-3 py-2 text-left text-xs font-medium text-muted-foreground";
  const cell = "px-3 py-2.5 align-top";
  return (
    <div className="overflow-x-auto rounded-xl border border-border bg-card">
      <table className="w-full min-w-[640px] border-collapse text-sm">
        <caption className="sr-only">{d.caption}</caption>
        <thead className="bg-secondary">
          <tr>
            <th scope="col" className={head}>{d.parent}</th>
            <th scope="col" className={head}>{d.ipo}</th>
            <th scope="col" className={head}>{d.stage}</th>
            <th scope="col" className={head}>{d.lastBuy}</th>
            <th scope="col" className={head}>{d.record}</th>
            <th scope="col" className={`${head} text-right`}>{d.cost}</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {groups.flatMap((group) =>
            group.entries.map((entry, index) => (
              <tr key={`${group.slug}-${entry.id}`}>
                <th scope="row" className={`${cell} text-left font-medium`}>
                  {index === 0 ? <a href={`#${group.slug}`} className="text-foreground underline decoration-primary/40 underline-offset-4 hover:decoration-primary">{group.name}</a> : <span className="sr-only">{group.name}</span>}
                </th>
                <td className={`${cell} text-foreground`}>{shortName(entry.name)}</td>
                <td className={`${cell} text-muted-foreground`}>{stageLabel(entry)}</td>
                <td className={`${cell} whitespace-nowrap font-mono tabular-nums text-foreground`}>
                  {formatIpoDate(entry.lastBuyDate, true) ?? <span className="font-sans text-muted-foreground">{d.notSet}</span>}
                </td>
                <td className={`${cell} text-muted-foreground`}>
                  {entry.recordDate ? <span className="whitespace-nowrap font-mono tabular-nums text-foreground">{formatIpoDate(entry.recordDate, true)}</span> : entry.lastBuyDate ? d.recordAfter : d.notSet}
                </td>
                <td className={`${cell} whitespace-nowrap text-right font-mono tabular-nums text-foreground`}>
                  {index === 0 && group.quote ? formatRupeesPaise(group.quote.price) : ""}
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
