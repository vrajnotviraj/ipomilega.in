import { cn } from "@/lib/utils";
import { formatIstTimestamp, isoTimestamp } from "@/lib/ipo/format";

/** "Updated 30 Sep, 15:35 IST" with the time in a <time>, or nothing when `raw` does not parse. */
export function UpdatedAt({ raw, label, className }: { raw: string | null | undefined; label: string; className?: string }) {
  const text = formatIstTimestamp(raw);
  if (!text) return null;
  return (
    <p className={cn("text-xs text-muted-foreground", className)}>
      {label} <time dateTime={isoTimestamp(raw) ?? undefined} className="font-mono tabular-nums">{text}</time>
    </p>
  );
}
