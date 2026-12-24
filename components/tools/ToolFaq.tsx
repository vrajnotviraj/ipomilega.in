import type { ReactNode } from "react";
import { TOOL_H2 } from "@/components/tools/styles";

/** A page's questions, every answer in visible text (no FAQPage markup). */
export function ToolFaq({ id, title, items, className = "mt-12" }: { id: string; title: string; items: { q: string; a: ReactNode }[]; className?: string }) {
  return (
    <section aria-labelledby={id} className={className}>
      <h2 id={id} className={TOOL_H2}>{title}</h2>
      <dl className="mt-3 grid gap-x-12 lg:grid-cols-2">
        {items.map((faq) => (
          <div key={faq.q} className="border-t border-border py-4">
            <dt className="font-display text-base font-bold leading-snug tracking-[-0.01em] text-foreground">{faq.q}</dt>
            <dd className="mt-0.5 max-w-[70ch] text-pretty text-muted-foreground">{faq.a}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
