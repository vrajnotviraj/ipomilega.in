import { APPLY_FROM } from '@/lib/ipo/listing-call/bid-call';
import type { AllotmentCategoryDef } from '@/lib/ipo/format';

const RETAIL = { typical: 3.1, dayBefore: 3.7, earlier: 11 };

/**
 * Medians of the 125 IPOs that opened 8 Sep to 17 Dec 2026 and listed. `typical` is the final subscription (46 IPOs for S-HNI and B-HNI).
 * `dayBefore` and `earlier` are its growth from the last reading one and two trading days before the close (about 88 IPOs, 42 for S-HNI and B-HNI).
 * shortcut: the growth is from evening readings, so a morning estimate runs low; use the reading's time once intraday history exists.
 */
const FINAL_SUBSCRIPTION = {
  total: { typical: 4.5, dayBefore: 6.4, earlier: 20 },
  retail: RETAIL,
  shni: { typical: 9.8, dayBefore: 7.1, earlier: 24 },
  bhni: { typical: 13, dayBefore: 9.8, earlier: 41 },
  shareholder: RETAIL, // only 2 of the IPOs had this quota
} satisfies Record<AllotmentCategoryDef['key'] | 'total', object>;

/** Median listing gain in % of the same 125 IPOs by final total subscription: under 5x (64 IPOs), 5 to 10x (10), 10x and up (51), and all of them. */
const TYPICAL_GAIN = { under5: 0, from5: 2.3, from10: 13.9, all: 2.2 };

/** Trading days left to bid: 0 on the closing day, 1 the day before, 2 any earlier. */
export type DaysLeft = 0 | 1 | 2;

/** Times subscribed when bidding closes: the live figure on the closing day, its usual growth before that, or the typical figure when there are no bids yet. */
export function finalSubscription(category: keyof typeof FINAL_SUBSCRIPTION, live: number | null, daysLeft: DaysLeft): number {
  const { typical, dayBefore, earlier } = FINAL_SUBSCRIPTION[category];
  if (!live) return typical;
  return live * [1, dayBefore, earlier][daysLeft];
}

/** The listing gain in % that is typical of past IPOs with the same total demand, or of all of them before bids come in. */
export function typicalGain(liveTotal: number | null, daysLeft: DaysLeft): number {
  if (!liveTotal) return TYPICAL_GAIN.all;
  const total = finalSubscription('total', liveTotal, daysLeft);
  if (total >= 10) return TYPICAL_GAIN.from10;
  return total >= APPLY_FROM ? TYPICAL_GAIN.from5 : TYPICAL_GAIN.under5;
}
