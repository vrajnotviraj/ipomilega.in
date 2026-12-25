'use client';

import { IpoSectionProps } from '@/types/ipo-with-analysis';
import { ClosedIpoCard } from '@/components/home/ipo-card/ClosedIpoCard';
import { SectionHeading } from '@/components/home/SectionHeading';
import { useBoard } from '@/components/home/BoardContext';
import { bySubscription } from '@/components/home/by-subscription';
import { Clock } from 'lucide-react';
import { getIpoType } from '@/lib/ipo/format';
import { afterCloseSteps } from '@/components/ipo-shared/lifecycle/lifecycle';
import { groupByNextStep } from '@/components/ipo-shared/lifecycle/group-by-next-step';
import { useT } from '@/lib/i18n/client';
import { fill } from '@/lib/i18n/locales';

/** IPOs whose bidding has closed but which have not listed yet, for the chosen board. */
export function ClosedIposSection({ ipos }: IpoSectionProps) {
  const d = useT();
  const h = d.home.closed;
  const { board } = useBoard();
  const boardIpos = ipos.filter((item) => getIpoType(item.ipo) === board).sort(bySubscription);
  if (boardIpos.length === 0) return null;

  return (
    <section className="py-8 sm:py-12">
      <SectionHeading title={h.title} href="/ipos?filter=closed" linkLabel={fill(h.viewAllLabel, { count: ipos.length })} linkText={d.common.viewAll} />
      <div className="mt-8 space-y-10">
        {groupByNextStep(boardIpos, ({ ipo }) => afterCloseSteps(ipo), d).map(({ caption, isToday, items }) => (
          <div key={caption}>
            <h3 className="mb-4 flex items-center gap-2 text-sm font-medium text-muted-foreground">
              {isToday ? (
                <span className="rounded-full bg-brand-accent px-2.5 py-0.5 text-xs font-medium text-primary">{caption}</span>
              ) : (
                <>
                  <Clock className="size-4" strokeWidth={2} aria-hidden="true" />
                  {caption}
                </>
              )}
              <span className="font-mono text-xs tabular-nums">({items.length})</span>
            </h3>
            <div className="reveal-stagger grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((item) => (
                <ClosedIpoCard key={item._id} ipo={item.ipo} analysis={item.analysis} />
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
