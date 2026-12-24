import type { HomePageIpoProps } from '@/types/ipo-with-analysis';
import { parseGainValue } from '@/lib/ipo/format';

const timesSubscribed = ({ ipo }: HomePageIpoProps) => parseGainValue(ipo?.total_sr) ?? -1;

/** Comparator: highest total subscription first, IPOs without bids last. */
export const bySubscription = (a: HomePageIpoProps, b: HomePageIpoProps) => timesSubscribed(b) - timesSubscribed(a);
