'use client';

import { ArrowUpRight, Clock } from 'lucide-react';
import { daysFromToday, formatIpoDate, formatTimes, getAllotmentCheckUrl, parseGainValue } from '@/lib/ipo/format';
import { scoreOf } from '@/lib/ipo/score';
import { cn } from '@/lib/utils';
import { useT } from '@/lib/i18n/client';
import { ProspectusPoints } from '@/components/ipo-shared/ProspectusPoints';
import { LifecycleTrack } from '@/components/ipo-shared/lifecycle/LifecycleTrack';
import { afterCloseSteps } from '@/components/ipo-shared/lifecycle/lifecycle';
import { CardHeader, IpoCardProps } from './CardParts';

/**
 * Card for an IPO whose bidding has closed but has not listed: subscription, our call,
 * what happens next with the allotment, demat and listing dates, and the allotment check.
 */
export function ClosedIpoCard({ ipo, analysis }: IpoCardProps) {
  const allotmentDays = daysFromToday(ipo?.ipo_dates?.basis_of_allotment);

  return (
    <article
      className={cn(
        'flex flex-col gap-4 rounded-xl border p-4 sm:p-5',
        allotmentDays === 0 ? 'card-lift border-primary bg-card' : 'border-transparent bg-secondary'
      )}
    >
      <CardHeader ipo={ipo} analysis={analysis} aside={<Subscribed times={parseGainValue(ipo?.total_sr)} />} />
      <LifecycleTrack steps={afterCloseSteps(ipo)} className="border-y border-primary/10 py-3.5" />
      <ProspectusPoints ipo={ipo} hasAnalysis={scoreOf({ analysis }) > 0} />

      <AllotmentAction ipo={ipo} allotmentDays={allotmentDays} />
    </article>
  );
}

/** Total subscription as a mono figure for the card's top right. */
function Subscribed({ times }: { times: number | null }) {
  const c = useT().common;
  return (
    <div className="shrink-0 text-right">
      <div className="font-mono text-lg font-medium leading-tight tabular-nums">{formatTimes(times)}</div>
      <div className="text-xs text-muted-foreground">{c.subscribed}</div>
    </div>
  );
}

type AllotmentProps = { ipo: IpoCardProps['ipo']; allotmentDays: number | null };

/** "Check allotment" pill once the basis of allotment is out (solid on the day), else "out soon" on the day, else the allotment date. */
function AllotmentAction({ ipo, allotmentDays }: AllotmentProps) {
  const c = useT().common;
  const checkUrl = getAllotmentCheckUrl(ipo);

  if (!checkUrl) {
    return (
      <div className="inline-flex items-center justify-center gap-1.5 rounded-full border border-dashed border-primary/20 py-2 text-xs text-muted-foreground">
        <Clock className="size-3.5" strokeWidth={2} />
        <AllotmentWait ipo={ipo} allotmentDays={allotmentDays} />
      </div>
    );
  }

  return (
    <a
      href={checkUrl}
      target="_blank"
      rel="noopener noreferrer"
      data-tour="check-allotment"
      className={cn(
        'group inline-flex items-center justify-center gap-1 rounded-full py-2 text-sm font-medium press',
        allotmentDays === 0
          ? 'glint bg-primary text-primary-foreground hover:bg-primary/90'
          : 'border border-primary/25 text-foreground hover:border-primary/40 hover:bg-card'
      )}
    >
      {c.checkAllotment}
      <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" strokeWidth={2} />
    </a>
  );
}

/** When the allotment is due: "out soon" on the day, else its date. */
function AllotmentWait({ ipo, allotmentDays }: AllotmentProps) {
  const { common: c, home } = useT();
  const d = home.closedCard;
  if (allotmentDays === null) return d.allotmentDateTba;
  if (allotmentDays === 0) return d.allotmentOutSoon;
  return (
    <span>
      {d.allotment} <span className="font-mono tabular-nums">{formatIpoDate(ipo?.ipo_dates?.basis_of_allotment) ?? c.tba}</span>
    </span>
  );
}
