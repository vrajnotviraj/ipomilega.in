import { useT } from "@/lib/i18n/client";
import { fill } from "@/lib/i18n/locales";
import { APPLY_FROM } from "@/lib/ipo/listing-call/bid-call";
import { splitByDemand, winsOf } from "@/components/ipos/model/listed";
import type { Row } from "@/components/ipos/model/types";
import { MiniGainsChart } from "@/components/ipos/results/GainsChart";

/** Ink strip under the other stages: how past IPOs listed, with a button to the listed ones. */
export function ResultsTeaser({ rows, onOpen }: { rows: Row[]; onOpen: () => void }) {
  const w = useT().ipos.results;
  if (rows.length === 0) return null;
  const { strong, thin } = splitByDemand(rows);
  const open = () => {
    onOpen();
    window.scrollTo({ top: 0 });
  };
  return (
    <section className="mt-11 grid items-center gap-x-10 gap-y-5 rounded-[18px] bg-primary px-5 py-6 text-primary-foreground sm:px-8 lg:grid-cols-[minmax(0,1fr)_260px_auto]">
      <div>
        <h2 className="text-[22px] font-bold tracking-[-0.02em]">{w.teaserTitle}</h2>
        <ul className="mt-1.5 text-primary-foreground/80">
          <li>{fill(w.teaserStrong, { times: APPLY_FROM, ...winsOf(strong, "listingDay") })}</li>
          <li>{fill(w.teaserThin, { times: APPLY_FROM, ...winsOf(thin, "listingDay") })}</li>
        </ul>
      </div>
      <MiniGainsChart rows={rows} />
      <button type="button" onClick={open} className="h-11 rounded-full bg-background px-5 text-sm font-medium text-foreground press focus-visible:outline-brand-accent">{w.seeAll}</button>
    </section>
  );
}
