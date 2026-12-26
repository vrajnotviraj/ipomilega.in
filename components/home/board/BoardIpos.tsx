import type { ReactNode } from "react";
import { SectionHeading } from "@/components/home/SectionHeading";
import { OpenCard } from "@/components/home/cards/OpenCard";
import { UpcomingCard } from "@/components/home/cards/UpcomingCard";
import { ClosedRow } from "@/components/home/rows/ClosedRow";
import { ListedRow } from "@/components/home/rows/ListedRow";
import { NewsletterSignup } from "@/components/home/NewsletterSignup";
import { sharedStep, SOON_DAYS, type HomeBoard } from "@/components/home/model/home-board";
import { fill } from "@/lib/i18n/locales";
import { t } from "@/lib/i18n/server";
import { cn } from "@/lib/utils";

/** One board: the open IPOs, else the next ones, as cards. Then the closed and listed ones as lists. */
export function BoardIpos({ open, soon, closed, listed }: HomeBoard) {
  const d = t().home;
  const showSize = sharedStep(open, "Close") !== null;
  const openCards = open.length > 0 && <CardGrid>{open.map((ipo) => <OpenCard key={ipo.id} ipo={ipo} showSize={showSize} />)}</CardGrid>;
  const soonCards = soon.length > 0 && <CardGrid>{soon.map((ipo) => <UpcomingCard key={ipo.id} ipo={ipo} />)}</CardGrid>;
  return (
    <>
      {openCards || soonCards || <NewsletterSignup />}
      {openCards && soonCards && (
        <section className="pt-10 sm:pt-12">
          <SectionHeading title={d.openingSoon.title} subtitle={fill(d.openingSoon.subtitle, { days: SOON_DAYS })} href="/ipos?filter=upcoming" linkLabel={d.openingSoon.viewAll} />
          {soonCards}
        </section>
      )}
      <Lists closed={closed} listed={listed} />
    </>
  );
}

const CardGrid = ({ children }: { children: ReactNode }) => (
  <div className="grid grid-cols-1 gap-3 md:grid-cols-2 md:gap-5 min-[72.5rem]:grid-cols-3">{children}</div>
);

/** Bidding closed beside Recently listed, stacked on small screens. */
function Lists({ closed, listed }: Pick<HomeBoard, "closed" | "listed">) {
  const d = t().home;
  return (
    <div className={cn("grid grid-cols-1 gap-x-14", closed.length > 0 && listed.length > 0 && "lg:grid-cols-2")}>
      {closed.length > 0 && (
        <section className="min-w-0 pt-10 sm:pt-12">
          <SectionHeading title={d.closed.title} href="/ipos?filter=closed" linkLabel={d.closed.viewAll} />
          <ul className="border-t border-border">{closed.map((ipo) => <ClosedRow key={ipo.id} ipo={ipo} />)}</ul>
        </section>
      )}
      {listed.length > 0 && (
        <section className="min-w-0 pt-10 sm:pt-12">
          <SectionHeading title={d.listed.title} href="/ipos?filter=past" linkLabel={d.listed.viewAll} />
          <ul className="border-t border-border">{listed.map((ipo) => <ListedRow key={ipo.id} ipo={ipo} />)}</ul>
        </section>
      )}
    </div>
  );
}
