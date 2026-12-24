import { ProgressLink } from "@/components/progress/ProgressLink";
import { t } from "@/lib/i18n/server";
import { formatIpoDate } from "@/lib/ipo/format";
import { parentSlug, shortName } from "@/lib/ipo/tools/shareholder-quota-eligibility";
import type { Group } from "@/components/shareholder-quota/stages/StageGroups";
import { stageDate } from "@/components/shareholder-quota/tiles/parts";
import { TOOL_PATH } from "@/components/layout/nav-links";

const UPCOMING = new Set(["buy", "approved", "filed", "rumoured"]);

/** The answer above the fold: every upcoming quota IPO with its parent and last day to buy, dated rows first (the groups already run that way). */
export function QuotaTable({ groups }: { groups: Group[] }) {
  const { quota: d } = t();
  const rows = groups.filter((group) => UPCOMING.has(group.id)).flatMap((group) => group.ipos.map((ipo) => ({ ipo, group: group.id })));
  if (rows.length === 0) return null;
  const head = "px-3 py-2 text-left text-xs font-medium text-muted-foreground";
  const cell = "px-3 py-2.5 align-top";
  return (
    <div className="relative overflow-x-auto rounded-xl border border-border bg-card" tabIndex={0} role="region" aria-label={d.table.caption}>
      <table className="w-full min-w-[640px] border-collapse text-sm">
        <caption className="px-3 pt-3 text-left font-display text-base font-bold text-foreground">{d.table.caption}</caption>
        <thead>
          <tr className="border-b border-border">
            <th scope="col" className={head}>{d.table.ipo}</th>
            <th scope="col" className={head}>{d.table.parent}</th>
            <th scope="col" className={head}>{d.table.stage}</th>
            <th scope="col" className={head}>{d.table.lastBuy}</th>
            <th scope="col" className={head}>{d.table.bidding}</th>
            <th scope="col" className={head}><span className="sr-only">{d.card.checkEligible}</span></th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {rows.map(({ ipo, group }) => {
            const lastBuy = formatIpoDate(ipo.lastBuyDate, true);
            const dates = ipo.stage === "dates" ? stageDate(ipo, d.card)?.value : null;
            return (
              <tr key={ipo.id}>
                <th scope="row" className={`${cell} text-left font-medium`}>
                  <a href={`#${group}`} className="text-foreground underline decoration-primary/40 underline-offset-4 hover:decoration-primary">{shortName(ipo.name)}</a>
                </th>
                <td className={`${cell} text-foreground`}>{ipo.parents.map(shortName).join(" / ")}</td>
                <td className={`${cell} text-muted-foreground`}>{d.stages[ipo.stage]}</td>
                {/* No RHP yet: one line across both columns. A rumoured quota is unconfirmed, so its row does not say when to buy. */}
                {!lastBuy && ipo.stage !== "dates" ? (
                  <td colSpan={2} className={`${cell} text-muted-foreground`}>{group === "rumoured" ? d.table.noDates : d.table.buyAnyDay}</td>
                ) : (
                  <>
                    <td className={`${cell} whitespace-nowrap font-mono tabular-nums text-foreground`}>
                      {lastBuy ?? <span className="font-sans text-muted-foreground">{d.table.notAnnounced}</span>}
                    </td>
                    <td className={`${cell} whitespace-nowrap font-mono tabular-nums text-muted-foreground`}>
                      {dates ?? <span className="font-sans">{d.table.notAnnounced}</span>}
                    </td>
                  </>
                )}
                <td className="px-3 py-0 text-right align-middle">
                  {ipo.parents[0] && (
                    <ProgressLink
                      href={`${TOOL_PATH.shareholderQuotaEligibility}#${parentSlug(ipo.parents[0])}`}
                      className="inline-flex min-h-11 items-center whitespace-nowrap text-xs font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                    >
                      {d.card.checkEligible}<span className="sr-only">: {shortName(ipo.parents[0])}</span>
                    </ProgressLink>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
