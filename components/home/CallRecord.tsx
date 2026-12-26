import { APPLY_FROM, BID_CALL_RECORD } from '@/lib/ipo/listing-call/bid-call';
import { t } from '@/lib/i18n/server';
import { ProgressLink } from '@/components/progress/ProgressLink';
import { fill } from '@/lib/i18n/locales';

const { apply, avoid } = BID_CALL_RECORD;
const FIGURES = { from: APPLY_FROM, applyUp: apply.winners, applyIpos: apply.ipos, avoidUp: avoid.winners, avoidIpos: avoid.ipos };

/** How the Apply and Avoid rule did in 2026, with a link to how it works. */
export function CallRecord() {
  const d = t().home.callRecord;
  return (
    <p className="rounded-xl bg-secondary px-5 py-4 text-[15px] tabular-nums">
      {fill(d.text, FIGURES)}{' '}
      <ProgressLink href="/about#how-we-call" className="whitespace-nowrap font-medium underline decoration-foreground/30 underline-offset-4 transition-colors hover:decoration-foreground">
        {d.link}
      </ProgressLink>
    </p>
  );
}
