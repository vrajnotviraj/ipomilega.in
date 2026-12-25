import type { Ipo } from '@/types/ipo';
import { issuePrice } from '@/lib/ipo/format';

/** How SME IPOs did against the market index over the next year, by where they closed on listing day, 2022 to 2025 (the engine's research round 3). A past record, never a forecast. */
export const BELOW_ISSUE_RECORD = { below: 161, belowBeat: 31, others: 605, othersBeat: 260 } as const;

/** True when the listing-day close is under the issue price. False when either is unknown. */
export function closedBelowIssue(ipo: Pick<Ipo, 'listing_close' | 'price_band'>): boolean {
  const close = Number(ipo.listing_close);
  const issue = issuePrice(ipo);
  return close > 0 && issue !== null && close < issue;
}
