import { t } from "@/lib/i18n/server";
import { cn } from "@/lib/utils";
import type { Group } from "@/components/shareholder-quota/stages/StageGroups";

/** A link to each stage on the page, with how many IPOs it has. */
export function StageChips({ groups }: { groups: Group[] }) {
  const d = t().quota.sections;
  return (
    <nav aria-label={d.nav}>
      <ul className="flex flex-wrap gap-1.5">
        {groups.map(({ id, ipos }) => (
          <li key={id}>
            <a
              href={`#${id}`}
              className={cn(
                "press inline-flex min-h-11 items-center gap-1.5 whitespace-nowrap rounded-full border px-3.5 text-sm font-medium motion-reduce:active:transform-none",
                id === "buy"
                  ? "border-primary bg-primary text-primary-foreground hover:bg-primary/90"
                  : "border-border bg-card text-foreground hover:bg-secondary active:bg-secondary"
              )}
            >
              {d[id].title}
              <span className={cn("font-mono tabular-nums", id === "buy" ? "text-primary-foreground/80" : "text-muted-foreground")}>{ipos.length}</span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
