import type { ProspectusFact } from "@/lib/ipo/company/prospectus-facts";
import { fill } from "@/lib/i18n/locales";
import { t } from "@/lib/i18n/server";
import { cn } from "@/lib/utils";

/** The prospectus as one line from its first page to its last, with a mark where each fact sits. A picture only: every fact's row has its page number. */
export function PageStrip({ facts, pages }: { facts: ProspectusFact[]; pages: number }) {
  const d = t().analysis.prospectus;
  // Tall marks last, so a short one on the same page never covers them.
  const marks = facts.filter(({ page }) => page !== null && page <= pages).sort((a, b) => Number(a.tone === "look") - Number(b.tone === "look"));
  if (marks.length === 0) return null;
  return (
    <figure className="mt-6">
      <div aria-hidden className="relative h-9 border-b-2 border-primary/25">
        {marks.map(({ name, page, tone }) => (
          <span
            key={name}
            className={cn("absolute bottom-0 -translate-x-1/2 rounded-t-full", tone === "look" ? "h-8 w-1 bg-score-mid" : "h-3.5 w-0.5 bg-primary/35")}
            style={{ left: `${((page! - 0.5) / pages) * 100}%` }}
          />
        ))}
      </div>
      <div aria-hidden className="mt-1.5 flex justify-between font-mono text-xs tabular-nums text-muted-foreground">
        <span>{fill(d.page, { page: 1 })}</span>
        <span>{fill(d.page, { page: pages })}</span>
      </div>
      <figcaption className="mt-1 text-pretty text-xs text-muted-foreground">{d.strip}</figcaption>
    </figure>
  );
}
