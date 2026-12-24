import { DateRow, DocumentLink, Fact, Foot, QuotaFacts, stageDate, Tile, TileHead } from "@/components/shareholder-quota/tiles/parts";
import { StageTrack } from "@/components/shareholder-quota/tiles/StageTrack";
import { t } from "@/lib/i18n/server";
import { formatIpoDate, formatTimes, isPastFivePmIst, parseGainValue } from "@/lib/ipo/format";
import { getIpoBuckets } from "@/lib/queries/ipos";
import type { QuotaIpo } from "@/lib/queries/shareholder-quota";

/** A SEBI approved, DRHP filed, closed or listed IPO. Once bidding has shut the tile turns quiet and keeps its old dates, with how far each pool was subscribed. */
export async function QuotaTile({ ipo }: { ipo: QuotaIpo }) {
  const { quota: { card: d }, common } = t();
  const closed = Boolean(isPastFivePmIst(ipo.closeDate));
  const stage = stageDate(ipo, d);
  const listed = closed && ipo.listingDate ? { label: d.listedOn, value: formatIpoDate(ipo.listingDate, true) ?? "" } : null;
  const bids = closed ? await closedIpo(ipo.slug) : undefined;
  const shareholderBids = parseGainValue(bids?.shareholder_sr);
  const retailBids = parseGainValue(bids?.rii_sr);
  return (
    <Tile tone={closed ? "quiet" : undefined}>
      <TileHead ipo={ipo} check={!closed} link={<DocumentLink ipo={ipo} />} />
      <DateRow date={listed ?? stage} />
      <StageTrack stage={ipo.stage} />
      <Foot adminNote={ipo.note}>
        {closed && ipo.lastBuyDate && <Fact label={d.lastDayWas}>{formatIpoDate(ipo.lastBuyDate, true)}</Fact>}
        {listed && stage && <Fact label={stage.label}>{stage.value}</Fact>}
        {closed && ipo.priceBand && <Fact label={common.priceBand}>{ipo.priceBand}</Fact>}
        <QuotaFacts ipo={ipo} />
        {shareholderBids !== null && <Fact label={d.shareholderSubscribed}>{formatTimes(shareholderBids)}</Fact>}
        {retailBids !== null && <Fact label={d.retailSubscribed}>{formatTimes(retailBids)}</Fact>}
      </Foot>
    </Tile>
  );
}

/** The IPO with this slug once its bidding has closed, for its subscription figures. */
async function closedIpo(slug: string) {
  if (!slug) return undefined;
  const { closed, past } = await getIpoBuckets();
  return [...closed, ...past].find(({ ipo }) => ipo.slug === slug)?.ipo;
}
