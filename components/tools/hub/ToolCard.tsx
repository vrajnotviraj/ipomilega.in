import { ArrowUpRight, type LucideIcon } from "lucide-react";
import { ProgressLink } from "@/components/progress/ProgressLink";
import { cn } from "@/lib/utils";

/**
 * One tool on the hub: icon, tool name, the question it answers (the link, stretched over the whole card), what you get,
 * then today's figure or a few real rows from the data.
 */
export function ToolCard({ href, icon: Icon, name, question, pitch, figure, preview, featured = false, className }: {
  href: string;
  icon: LucideIcon;
  name: string;
  question: string;
  pitch: string;
  figure: React.ReactNode;
  preview?: React.ReactNode;
  featured?: boolean;
  className?: string;
}) {
  return (
    <article
      className={cn(
        "card-lift group relative flex flex-col rounded-xl bg-card p-5 has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-ring",
        featured ? "border-2 border-primary" : "border border-border",
        className
      )}
    >
      <div className="flex items-start gap-3.5">
        <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-lg bg-secondary text-foreground">
          <Icon className="size-5" strokeWidth={1.75} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium text-muted-foreground">{name}</p>
          <h3 className={cn("mt-0.5 font-display font-bold leading-tight tracking-[-0.015em] text-balance text-foreground", featured ? "text-xl sm:text-2xl" : "text-lg sm:text-xl")}>
            {/* The ::after covers the card so the whole tile is the hit area; no position on the link itself, or it would shrink to the text. */}
            <ProgressLink href={href} className="outline-none after:absolute after:inset-0 after:rounded-xl">
              {question}
            </ProgressLink>
          </h3>
        </div>
        <ArrowUpRight
          aria-hidden
          className="size-5 shrink-0 text-muted-foreground transition-[transform,color] duration-(--duration-base) ease-(--ease-out) group-hover:text-foreground motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:translate-x-0.5"
          strokeWidth={1.75}
        />
      </div>
      <p className="mt-3 text-sm text-pretty text-muted-foreground">{pitch}</p>
      {(preview || figure) && (
        <div className="mt-auto pt-4">
          {preview ?? <p className="border-t border-border pt-4 text-sm font-medium text-pretty text-foreground">{figure}</p>}
        </div>
      )}
    </article>
  );
}
