import type { Ipo } from '@/types/ipo';
import { parseIpoDate } from '@/lib/ipo/format';

/** The IPO fields that date a change on its page. */
type LiveFields = Partial<Pick<Ipo, 'subscription_captured_at' | 'listing_price' | 'ipo_dates'>>;

/** When an IPO's page last changed for a reader: its analysis edit, its last subscription reading or its listing, whichever is latest. */
export function entityModifiedAt(editedAt: Date | string | undefined, ipo: LiveFields | undefined): string | undefined {
  const listedOn = ipo?.listing_price ? parseIpoDate(ipo.ipo_dates?.ipo_listing_date) : null;
  const times = [editedAt, ipo?.subscription_captured_at, listedOn].map((date) => (date ? new Date(date).getTime() : NaN)).filter((time) => !Number.isNaN(time));
  return times.length ? new Date(Math.max(...times)).toISOString() : undefined;
}
