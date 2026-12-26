import { CallChip } from "@/components/home/CallChip";
import { IpoCard } from "@/components/home/cards/IpoCard";
import type { HomeIpo } from "@/components/home/model/home-board";
import { oddsText, sizeText, stepText } from "@/components/home/words";
import { formatTimes } from "@/lib/ipo/format";
import { fill } from "@/lib/i18n/locales";
import { t } from "@/lib/i18n/server";

/** An IPO open for bidding: our call and the allotment odds. The last fact is the issue size when the heading already gives the closing day. */
export function OpenCard({ ipo, showSize }: { ipo: HomeIpo; showSize: boolean }) {
  const { common, home: { ipo: d } } = t();
  const { retail, shni, bhni } = ipo.odds;
  const hasBids = ipo.subscribed !== null;
  return (
    <IpoCard
      ipo={ipo}
      chip={ipo.bidCall && <CallChip call={ipo.bidCall} />}
      main={{ label: d.retailOdds, value: oddsText(retail) }}
      missing={hasBids ? d.notPublished : d.awaited}
      side={retail === null ? [] : [{ label: d.smallHni, value: oddsText(shni) }, { label: d.bigHni, value: oddsText(bhni) }]}
      foot={[hasBids ? fill(d.subscribed, { times: formatTimes(ipo.subscribed) }) : d.noBids, showSize ? `${common.issueSize} ${sizeText(ipo)}` : stepText(ipo, "Close")]}
    />
  );
}
