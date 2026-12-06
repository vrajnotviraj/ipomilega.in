import { t } from "@/lib/i18n/server";
import { fill } from "@/lib/i18n/locales";
import { formatIstTimestamp } from "@/lib/ipo/format";
import { TwoPools } from "@/components/shareholder-quota/hero/TwoPools";

/** The page title, the update time and the stage links, with the two-pools panel beside them (under them on phones). A compact band: the list table sits below it. */
export function Hero({ checkedAt, latestChange, children }: { checkedAt: string | null; latestChange: string | null; children: React.ReactNode }) {
  const d = t().quota;
  const lastChecked = formatIstTimestamp(checkedAt);
  return (
    <header className="grid gap-x-10 gap-y-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,30rem)] lg:items-start">
      <div className="min-w-0">
        <h1 className="type-hero text-[32px] text-balance break-words text-foreground sm:text-[40px]">
          {d.hero.before} <span className="highlight">{d.hero.highlight}</span> {fill(d.hero.after, { year: new Date().getFullYear() })}
        </h1>
        <p className="mt-3 max-w-[60ch] text-pretty text-foreground">{d.hero.lede}</p>
        {lastChecked && (
          <p className="mt-1 text-sm text-muted-foreground">
            {d.lastChecked} <time dateTime={checkedAt ?? undefined} className="font-mono tabular-nums">{lastChecked}</time>.
          </p>
        )}
        {latestChange && <p className="text-sm text-muted-foreground">{latestChange}</p>}
        <div className="mt-6">{children}</div>
      </div>
      <TwoPools />
    </header>
  );
}
