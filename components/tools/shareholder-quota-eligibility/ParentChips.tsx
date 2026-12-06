import { t } from "@/lib/i18n/server";
import { fill } from "@/lib/i18n/locales";
import { formatIpoDate } from "@/lib/ipo/format";
import { nextDeadline, type ParentGroup } from "@/lib/ipo/tools/shareholder-quota-eligibility";
import { cn } from "@/lib/utils";

/** The chip's note: buy by a date, too late, no date yet, or over. */
function chipNote(group: ParentGroup, deadline: string | null) {
  const d = t().toolShareholderQuotaEligibility.chips;
  if (deadline) return fill(d.buyBy, { date: formatIpoDate(deadline) ?? "" });
  const status = group.entries[0].status;
  if (status === "tooLate") return d.tooLate;
  if (status === "noDate") return d.noDate;
  return d.over;
}

/** Every parent as a jump link to its section; parents with a last day to buy still ahead are filled ink. */
export function ParentChips({ groups }: { groups: ParentGroup[] }) {
  const d = t().toolShareholderQuotaEligibility.chips;
  return (
    <nav aria-label={d.label} className="mt-6">
      <ul className="flex flex-wrap gap-2">
        {groups.map((group) => {
          const deadline = nextDeadline(group);
          return (
            <li key={group.slug}>
              <a
                href={`#${group.slug}`}
                className={cn(
                  "press inline-flex min-h-11 items-center gap-1.5 rounded-full px-4 text-sm font-medium",
                  deadline ? "bg-primary text-primary-foreground" : "border border-border bg-card text-foreground hover:bg-secondary"
                )}
              >
                {group.name}
                <span className={deadline ? "text-primary-foreground/80" : "text-muted-foreground"}>· {chipNote(group, deadline)}</span>
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
