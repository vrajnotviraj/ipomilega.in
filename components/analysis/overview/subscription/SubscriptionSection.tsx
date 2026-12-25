import type { Ipo } from "@/types/ipo";
import { fill } from "@/lib/i18n/locales";
import { t } from "@/lib/i18n/server";
import { isSubscriptionMoving, parseGainValue } from "@/lib/ipo/format";
import { AllotmentOddsTiles } from "@/components/ipo-shared/AllotmentOddsTiles";
import { hasAllotmentOdds } from "@/components/analysis/analysis-facts";
import { CARD_TITLE } from "@/components/analysis/primitives";
import { SubscriptionByCategory } from "./SubscriptionByCategory";
import { SubscriptionDayWise } from "./SubscriptionDayWise";

/** Total subscription, allotment odds, then the category bars beside the day-wise table. Nothing before bids come in. */
export function SubscriptionSection({ ipo, name }: { ipo: Ipo; name: string }) {
  const d = t().analysis;
  const hasOdds = hasAllotmentOdds(ipo);
  if (!hasOdds && parseGainValue(ipo.total_sr) === null) return null;

  return (
    <section id="subscription" aria-labelledby="subscription-title" className="space-y-4 pt-4">
      <h2 id="subscription-title" className={CARD_TITLE}>{fill(d.signals.subscriptionTitle, { name })}</h2>
      <SubscriptionLead ipo={ipo} name={name} />
      {hasOdds && (
        <AllotmentOddsTiles ipo={ipo} companyName={name} format="ratio" variant="card" heading={fill(d.odds.heading, { name })} caption={d.odds.caption} />
      )}
      {/* One column each for whichever of the two has data. */}
      <div className="grid grid-cols-1 items-start gap-4 lg:auto-cols-fr lg:grid-flow-col lg:grid-cols-none">
        <SubscriptionByCategory ipo={ipo} />
        <SubscriptionDayWise ipo={ipo} name={name} />
      </div>
    </section>
  );
}

/** Total subscription in a sentence, so far while bidding is open. */
function SubscriptionLead({ ipo, name }: { ipo: Ipo; name: string }) {
  const s = t().analysis.signals;
  const total = parseGainValue(ipo.total_sr);
  if (total === null) return null;
  return <p className="max-w-[65ch] text-pretty">{fill(isSubscriptionMoving(ipo) ? s.subscriptionSoFar : s.subscriptionFinal, { name, total })}</p>;
}
