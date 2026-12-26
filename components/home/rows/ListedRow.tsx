import { IpoRow } from "@/components/home/rows/IpoRow";
import { stepOf, type HomeIpo } from "@/components/home/model/home-board";
import { gainColor } from "@/lib/ipo/format";
import { APPLY_FROM } from "@/lib/ipo/listing-call/bid-call";
import { fill } from "@/lib/i18n/locales";
import { t } from "@/lib/i18n/server";

/** A listed IPO: what our call was and its listing-day gain. */
export function ListedRow({ ipo }: { ipo: HomeIpo }) {
  const { common, home: { ipo: d }, ipo: words } = t();
  const { days, date } = stepOf(ipo, "List");
  const call = ipo.subscribed === null ? null : ipo.subscribed >= APPLY_FROM ? "apply" : "avoid";
  return (
    <IpoRow
      ipo={ipo}
      note={call && fill(d.ourCallWas, { call: words.bidCall[call] })}
      value={ipo.listingGain === null ? <span className="font-medium text-muted-foreground">{d.awaited}</span> : <span className={gainColor(ipo.listingGain)}>{gainText(ipo.listingGain)}</span>}
      label={days === null ? common.status.listed : fill(words.lifecycle.list.past, { date })}
    />
  );
}

/** "+19.8%" or "−10.4%" */
const gainText = (gain: number) => `${gain < 0 ? "−" : "+"}${Math.abs(gain).toFixed(1)}%`;
