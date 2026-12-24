import { CalendarClock } from "lucide-react";
import { ProgressLink } from "@/components/progress/ProgressLink";
import { EmptyState } from "@/components/ui/EmptyState";
import { TOOL_PATH } from "@/components/layout/nav-links";
import { TOOL_H2 } from "@/components/tools/styles";
import { boardLabel, formatIpoDate, formatTimes } from "@/lib/ipo/format";
import { categoriesFor, isCertain, oddsFor, oddsText, type ChanceIpo } from "@/lib/ipo/tools/ipo-allotment-chances";
import { fill } from "@/lib/i18n/locales";
import { t } from "@/lib/i18n/server";

/** Every open, just closed and upcoming IPO with 1 in N and the subscription per category, server-rendered for crawlers. */
export function ChancesTable({ ipos }: { ipos: ChanceIpo[] }) {
  const { common: c, ipo: words, toolAllotmentChances: d } = t();
  // The shareholder column only when some IPO on the list has a quota.
  const board = (value: string) => (value === "SME" || value === "Mainboard" ? boardLabel(c.board, value) : null);
  const keys = categoriesFor(null).filter((key) => key !== "shareholder" || ipos.some((ipo) => categoriesFor(ipo).includes("shareholder")));

  return (
    <section aria-labelledby="chances-table" className="mt-14">
      <h2 id="chances-table" className={TOOL_H2}>{d.table.title}</h2>
      {ipos.length === 0 ? (
        <EmptyState icon={CalendarClock} title={d.table.empty} hint={d.table.emptyHint} />
      ) : (
        <div className="relative mt-4 overflow-x-auto rounded-xl border border-border bg-card">
          <table className="w-full min-w-[560px] text-left text-sm">
            <caption className="px-4 pt-3 text-left text-xs text-pretty text-muted-foreground">{d.table.caption}</caption>
            <thead>
              <tr className="border-b border-border text-xs text-muted-foreground">
                <th scope="col" className="px-4 py-3 font-medium">{d.table.ipo}</th>
                {keys.map((key) => <th key={key} scope="col" className="px-3 py-3 text-right font-medium">{words.categories[key]}</th>)}
                <th scope="col" className="px-4 py-3 text-right font-medium"><span className="sr-only">{d.table.check}</span></th>
              </tr>
            </thead>
            <tbody>
              {ipos.map((ipo) => {
                const date = formatIpoDate(ipo.stage === "upcoming" ? ipo.opens : ipo.closes);
                const dateLine = { live: d.table.closes, closed: d.table.closed, upcoming: d.table.opens }[ipo.stage];
                return (
                  <tr key={ipo.slug} className="border-b border-border transition-colors duration-200 last:border-0 hover:bg-primary/[0.04]">
                    <th scope="row" className="px-4 py-3 font-normal">
                      <span className="font-display font-bold text-foreground">
                        {ipo.hasAnalysis ? <ProgressLink href={`/analysis/${ipo.slug}`} className="underline-grow">{ipo.name}</ProgressLink> : ipo.name}
                      </span>
                      <span className="mt-0.5 block text-xs text-muted-foreground">
                        {[date && fill(dateLine, { date }), board(ipo.board)].filter(Boolean).join(", ")}
                      </span>
                    </th>
                    {keys.map((key) => {
                      const odds = categoriesFor(ipo).includes(key) ? oddsFor(ipo, key, 1) : null;
                      return (
                        <td key={key} className="px-3 py-3 text-right">
                          {odds?.n ? (
                            <>
                              <span className={`block font-medium ${isCertain(odds) ? "text-score-good" : "font-mono tabular-nums text-foreground"}`}>{oddsText(odds, { ...c, allIn: d.result.allIn })}</span>
                              <span className="block font-mono text-xs tabular-nums text-muted-foreground">{formatTimes(odds.subscription)}</span>
                            </>
                          ) : (
                            <span className="text-muted-foreground">{c.na}</span>
                          )}
                        </td>
                      );
                    })}
                    <td className="px-4 py-3 text-right">
                      <ProgressLink href={`${TOOL_PATH.allotmentChances}?ipo=${ipo.slug}#calculator`} className="underline-grow whitespace-nowrap font-medium text-primary">
                        {d.table.check}<span className="sr-only">: {ipo.name}</span>
                      </ProgressLink>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
