import { DateRow, DocumentLink, Fact, Foot, QuotaFacts, stageDate, TileHead } from "@/components/shareholder-quota/tiles/parts";
import { StageTrack } from "@/components/shareholder-quota/tiles/StageTrack";
import { figureFont } from "@/components/shareholder-quota/figureFont";
import { t } from "@/lib/i18n/server";
import { fill, plural } from "@/lib/i18n/locales";
import { formatIpoDate, isPastFivePmIst } from "@/lib/ipo/format";
import { cn } from "@/lib/utils";
import type { BuyBeforeIpo } from "@/lib/queries/shareholder-quota";

/** An IPO whose parent share can still be bought in time, as a full-width card: the countdown, then the dates and stage, then the figures. Stacks on phones. */
export function BuyBeforeTile({ ipo }: { ipo: BuyBeforeIpo }) {
  const { quota: { card: d }, common } = t();
  const lastDay = formatIpoDate(ipo.lastBuyDate, true);
  const bidding = stageDate(ipo, d);
  return (
    <li className="grid min-w-0 gap-4 rounded-xl border-2 border-primary bg-card p-4 shadow-card sm:p-5 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_minmax(0,1fr)] lg:gap-0 lg:divide-x lg:divide-border">
      <TileHead ipo={ipo} accent check={!isPastFivePmIst(ipo.closeDate)} link={<DocumentLink ipo={ipo} />}>
        <Countdown ipo={ipo} />
      </TileHead>
      <div className="grid min-w-0 content-start gap-3 lg:px-6">
        <DateRow flush date={lastDay ? { label: ipo.lastBuyClosed ? d.lastDayWas : d.lastDay, value: lastDay } : null} />
        <StageTrack stage={ipo.stage} />
        <p className="text-sm text-pretty text-muted-foreground">{buyingNote(ipo)}</p>
      </div>
      <div className="min-w-0 lg:pl-6">
        <Foot adminNote={ipo.note}>
          {bidding && <Fact label={bidding.label}>{bidding.value}</Fact>}
          {ipo.priceBand && <Fact label={common.priceBand}>{ipo.priceBand}</Fact>}
          <QuotaFacts ipo={ipo} />
        </Foot>
      </div>
    </li>
  );
}

/** What the buyer should know now: bidding has shut, buying is too late, the 3:30 PM cut-off, or what the stage means. */
function buyingNote(ipo: BuyBeforeIpo) {
  const d = t().quota.card;
  if (isPastFivePmIst(ipo.closeDate)) return d.closedNote;
  if (ipo.lastBuyClosed) return d.buyingClosedNote;
  if (ipo.lastBuyDate) return d.buyByNote;
  return d.stageNote[ipo.stage];
}

/** Days left to buy the parent share, in red once it is today or past. Past it, the step that is still open to earlier holders. */
function Countdown({ ipo }: { ipo: BuyBeforeIpo }) {
  const { quota: { card: d }, common } = t();
  const days = ipo.daysToLastBuy;
  if (!ipo.lastBuyDate || days === null) {
    return <p className="mt-3 font-display text-lg font-bold leading-tight text-foreground">{d.countdown.notAnnounced}</p>;
  }
  const text = ipo.lastBuyClosed ? d.countdown.tooLate : days === 0 ? common.today : days === 1 ? common.tomorrow : plural(d.countdown.daysLeft, days);
  const urgent = ipo.lastBuyClosed || days === 0;
  const close = ipo.lastBuyClosed ? formatIpoDate(ipo.closeDate) : null;
  return (
    <>
      <p className={cn("mt-3 text-2xl leading-tight tabular-nums sm:text-[28px]", figureFont(text), urgent ? "text-score-bad" : "text-foreground")}>
        {text}
      </p>
      {close && (
        <p className="mt-1.5 text-sm font-medium text-pretty text-foreground">
          {fill(d.heldBy, { date: formatIpoDate(ipo.lastBuyDate) ?? "", close })}
        </p>
      )}
    </>
  );
}
