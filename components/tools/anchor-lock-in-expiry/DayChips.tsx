import { t } from "@/lib/i18n/server";
import { plural } from "@/lib/i18n/locales";
import { dayLabel, isoOfDay, type byEndDay } from "@/lib/ipo/tools/anchor-lock-in-expiry";
import { cn } from "@/lib/utils";

/** The next few lock-in end days as jump links to the table, today's on a marigold chip. */
export function DayChips({ days, today, tag }: { days: ReturnType<typeof byEndDay>; today: number; tag: string }) {
  const d = t().toolAnchorLockInExpiry.chips;
  if (days.length === 0) return null;
  return (
    <nav aria-label={d.label} className="mt-6">
      <ul className="flex flex-wrap gap-2">
        {days.map((group) => (
          <li key={group.day}>
            <a
              href={`#day-${isoOfDay(group.day)}`}
              className={cn(
                "press inline-flex min-h-11 items-center gap-1.5 rounded-full px-4 text-sm font-medium text-foreground",
                group.day === today ? "bg-brand-accent" : "border border-border bg-card hover:bg-secondary"
              )}
            >
              {group.day === today ? d.today : <span className="font-mono tabular-nums">{dayLabel(group.day, tag)}</span>}
              <span className="text-muted-foreground">· {plural(d.count, group.items.length)}</span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
