import { HomePageIpoProps } from '@/types/ipo-with-analysis';
import { ProgressLink } from '@/components/progress/ProgressLink';
import { adjustedScoreOf, scoreColorOnInk } from '@/lib/ipo/score';
import { t } from '@/lib/i18n/server';

type Entry = { item: HomePageIpoProps; status: 'open' | 'upcoming' };

const isNamed = ({ item }: Entry) => Boolean(item.ipo?.slug && item.ipo.upcoming_ipo_2025);

/** Full-bleed ink band scrolling every live and upcoming IPO with its score. Those with an analysis link to it. Pauses on hover. */
export function IpoTicker({ live, upcoming }: { live: HomePageIpoProps[]; upcoming: HomePageIpoProps[] }) {
  const entries: Entry[] = [
    ...live.map((item) => ({ item, status: 'open' as const })),
    ...upcoming.map((item) => ({ item, status: 'upcoming' as const })),
  ].filter(isNamed);
  if (entries.length === 0) return null;

  const durationSeconds = Math.min(90, Math.max(20, entries.length * 5));

  return (
    <div className="overflow-hidden bg-primary text-primary-foreground motion-reduce:overflow-x-auto [mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)]">
      <div
        className="animate-ticker flex w-max items-center py-3 hover:[animation-play-state:paused] focus-within:[animation-play-state:paused] motion-reduce:animate-none"
        style={{ animationDuration: `${durationSeconds}s` }}
      >
        {/* Two copies so the loop never shows a gap; the second is hidden from assistive tech. */}
        {[0, 1].map((copy) => (
          <div key={copy} className="flex shrink-0 items-center" aria-hidden={copy === 1 || undefined}>
            {entries.map(({ item, status }) => <TickerItem key={item._id} item={item} status={status} isCopy={copy === 1} />)}
          </div>
        ))}
      </div>
    </div>
  );
}

/** One IPO's name, score and status. A plain span while its analysis is pending. */
function TickerItem({ item, status, isCopy }: Entry & { isCopy: boolean }) {
  const score = adjustedScoreOf(item);
  const className = "flex shrink-0 items-center gap-2 whitespace-nowrap border-r border-primary-foreground/15 px-5 text-sm text-primary-foreground/85";
  const content = (
    <>
      <span className="font-display font-bold">{item.ipo.upcoming_ipo_2025}</span>
      {score > 0 && (
        <span className={`font-mono font-medium tabular-nums ${scoreColorOnInk(score)}`}>{score.toFixed(1)}</span>
      )}
      <span className="text-xs font-medium uppercase tracking-[0.04em] text-primary-foreground/60">{t().home.ticker[status]}</span>
    </>
  );
  if (!item.analysis) return <span className={className}>{content}</span>;
  return (
    <ProgressLink href={`/analysis/${item.ipo.slug}`} tabIndex={isCopy ? -1 : undefined} className={`${className} transition-colors hover:text-primary-foreground`}>
      {content}
    </ProgressLink>
  );
}
