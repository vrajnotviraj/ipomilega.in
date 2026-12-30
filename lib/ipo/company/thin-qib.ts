import type { Ipo } from '@/types/ipo';

// Of 521 mainboard IPOs since 2019, six gave QIBs about 1%, none gave 2% to 10%, and the rest gave 10% or more.
const THIN_BELOW_PERCENT = 10;

/**
 * The percent of the issue set aside for QIBs when it is so small that a little money fills it many times over, else null.
 * 0 is a fixed-price issue without a QIB part, so it has no QIB figure to be misled by.
 */
export const thinQibPercent = (ipo: Pick<Ipo, 'issue'> | null | undefined): number | null => {
  const percent = ipo?.issue?.quota_percent?.qib;
  return percent && percent < THIN_BELOW_PERCENT ? Math.round(percent * 10) / 10 : null;
};
