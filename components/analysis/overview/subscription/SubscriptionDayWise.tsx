import type { Ipo } from "@/types/ipo";
import { cn } from "@/lib/utils";
import { fill } from "@/lib/i18n/locales";
import { t } from "@/lib/i18n/server";
import { formatIpoDate } from "@/lib/ipo/format";
import { addWorkingDays, dayOf } from "@/lib/ipo/planner/days";
import { getSubscriptionDays } from "@/lib/queries/ipos";
import { round2 } from "@/components/analysis/analysis-facts";

const DAY_COLUMNS = ["qib", "nii", "snii", "bnii", "rii", "shareholder", "total"] as const;

/**
 * Each bidding day's last reading per category, as a table. Hidden with fewer than two days, which the category bars already show.
 * Days are numbered only when there is a reading for every working day from the opening on, else a gap or a holiday would shift the numbers.
 */
export async function SubscriptionDayWise({ ipo, name }: { ipo: Ipo; name: string }) {
  const days = await getSubscriptionDays(ipo._id);
  if (days.length < 2) return null;
  const opened = dayOf(ipo.ipo_dates?.ipo_open_date || ipo.open_date);
  const isNumbered = opened !== null && days.every(({ day }, index) => dayOf(day) === addWorkingDays(opened, index));
  const d = t().analysis;
  const s = d.signals;
  const labels: Record<(typeof DAY_COLUMNS)[number], string> = {
    qib: "QIB", nii: "NII", snii: "S-HNI", bnii: "B-HNI", rii: d.categories.retail, shareholder: d.categories.shareholders, total: d.subscription.total,
  };
  const columns = DAY_COLUMNS.filter((key) => days.some((day) => typeof day.categories[key] === "number"));
  return (
    <div className="overflow-x-auto rounded-xl border border-border bg-card p-4 sm:p-5">
      <table className="w-full text-sm">
        <caption className="mb-3 text-left text-xs text-muted-foreground">{fill(s.dayWiseCaption, { name })}</caption>
        <thead>
          <tr className="border-b border-border text-xs font-medium uppercase tracking-[0.04em] text-muted-foreground">
            <th scope="col" className="py-2 pr-3 text-left font-medium">{s.day}</th>
            {columns.map((key) => (
              <th key={key} scope="col" className="py-2 pl-3 text-right font-medium">{labels[key]}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {days.map((day, index) => (
            <tr key={day.day}>
              <th scope="row" className="whitespace-nowrap py-2 pr-3 text-left font-medium">
                {isNumbered && `${fill(s.dayN, { n: index + 1 })} `}<span className="font-mono font-normal tabular-nums text-muted-foreground">{formatIpoDate(day.day)}</span>
                {day.final && <span className="ml-1.5 text-xs font-normal text-muted-foreground">{s.final}</span>}
              </th>
              {columns.map((key) => {
                const value = day.categories[key];
                return (
                  <td key={key} className={cn("py-2 pl-3 text-right font-mono tabular-nums", key === "total" && "font-medium")}>
                    {typeof value === "number" ? `${round2(value)}x` : "-"}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
