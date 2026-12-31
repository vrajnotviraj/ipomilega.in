import { ProgressLink } from "@/components/progress/ProgressLink";
import { CallChip } from "@/components/home/CallChip";
import { IpoRow } from "@/components/home/rows/IpoRow";
import { stepOf, type HomeIpo } from "@/components/home/model/home-board";
import { oddsText, stepText } from "@/components/home/words";
import { TOOL_PATH } from "@/components/layout/nav-links";
import { formatTimes } from "@/lib/ipo/format";
import { t } from "@/lib/i18n/server";
import { cn } from "@/lib/utils";

/** An IPO waiting for its allotment or listing: what comes next, the retail odds (the subscription without a retail split) and our call. */
export function ClosedRow({ ipo }: { ipo: HomeIpo }) {
  const { common, home: { ipo: d } } = t();
  const allotmentDays = stepOf(ipo, "Allot").days;
  const allotmentIsDue = allotmentDays !== null && allotmentDays <= 0;
  const odds = oddsText(ipo.odds.retail);
  return (
    <IpoRow
      ipo={ipo}
      value={odds ?? formatTimes(ipo.subscribed)}
      label={odds ? d.retailOdds : common.subscribed}
      note={
        <>
          <span className={cn(allotmentDays === 0 && "rounded-full bg-brand-accent px-2 text-[13px] font-medium text-foreground")}>{stepText(ipo, allotmentDays !== null && allotmentDays < 0 ? "List" : "Allot")}</span>
          {allotmentIsDue && <CheckAllotment className="max-sm:hidden" />}
        </>
      }
    >
      <div className="col-span-2 col-start-2 flex items-center gap-4 empty:hidden sm:ml-2">
        {ipo.bidCall && <CallChip call={ipo.bidCall} />}
        {allotmentIsDue && <CheckAllotment className="sm:hidden" />}
      </div>
    </IpoRow>
  );
}

/** Sits above the row's own link. Its line hides while the name shows one, so a row never has two. */
const CheckAllotment = ({ className }: { className: string }) => (
  <ProgressLink href={TOOL_PATH.allotmentStatus} className={cn("link-line relative z-10 -my-2 py-2 text-sm font-medium whitespace-nowrap text-foreground group-has-[h3_a:hover]:decoration-transparent", className)}>
    {t().common.checkAllotment}
  </ProgressLink>
);
