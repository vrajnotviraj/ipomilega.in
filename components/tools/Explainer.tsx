import { cn } from "@/lib/utils";
import { TOOL_H2 } from "@/components/tools/styles";

/** An explainer on a tool page: heading and text kept under 65ch on the left, and from lg its key figures in a card on the right (under the text below lg). */
export function Explainer({ id, title, aside, className, children }: {
  id: string;
  title: string;
  aside?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section aria-labelledby={id} className={cn("grid gap-6 lg:grid-cols-[minmax(0,65ch)_minmax(0,24rem)] lg:items-start lg:justify-between lg:gap-x-12", className)}>
      <div className="min-w-0">
        <h2 id={id} className={TOOL_H2}>{title}</h2>
        {children}
      </div>
      {aside}
    </section>
  );
}

/** The side card: an optional title (the IPO worked through), label and mono figure per row split by hairlines, then an optional note. */
export function FigureCard({ label, title, rows, children }: {
  label: string;
  title?: string;
  rows: { label: string; value: React.ReactNode }[];
  children?: React.ReactNode;
}) {
  return (
    <aside aria-label={title ? `${label}: ${title}` : label} className="rounded-xl border border-border bg-card p-5">
      {title && <p className="mb-3 font-display text-lg font-bold tracking-[-0.015em] text-balance text-foreground">{title}</p>}
      <dl className="divide-y divide-border">
        {rows.map((row) => (
          <div key={row.label} className="flex items-baseline justify-between gap-4 py-2.5 first:pt-0 last:pb-0">
            <dt className="text-sm text-muted-foreground">{row.label}</dt>
            <dd className="text-right font-mono text-base font-medium tabular-nums text-foreground">{row.value}</dd>
          </div>
        ))}
      </dl>
      {children}
    </aside>
  );
}
