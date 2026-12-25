'use client';

import { APPLY_FROM, BID_CALL_RECORD } from '@/lib/ipo/listing-call/bid-call';
import { useT } from '@/lib/i18n/client';
import { ProgressLink } from '@/components/progress/ProgressLink';
import { Filled } from '@/components/tools/Filled';

const { apply, avoid } = BID_CALL_RECORD;
const FIGURES = { from: APPLY_FROM, applyUp: apply.winners, applyIpos: apply.ipos, avoidUp: avoid.winners, avoidIpos: avoid.ipos };

/** How the Apply and Avoid rule did in 2026, with a link to how it works. */
export function CallRecord() {
  const d = useT().home.live;
  return (
    <p className="mt-4 rounded-xl bg-secondary px-4 py-3 text-pretty text-sm">
      <Filled template={d.record} values={FIGURES} />{' '}
      <ProgressLink href="/about#how-we-call" className="whitespace-nowrap font-medium underline decoration-foreground/30 underline-offset-4 transition-colors hover:decoration-foreground">
        {d.recordLink}
      </ProgressLink>
    </p>
  );
}
