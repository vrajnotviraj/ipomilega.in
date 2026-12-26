import { IpoCard } from "@/components/home/cards/IpoCard";
import type { HomeIpo } from "@/components/home/model/home-board";
import { sizeText, stepText } from "@/components/home/words";
import { t } from "@/lib/i18n/server";

/** An IPO opening in the next few days: its size, price and our score. */
export function UpcomingCard({ ipo }: { ipo: HomeIpo }) {
  const { common, home: { ipo: d } } = t();
  const isRange = ipo.priceBand?.includes("-");
  return (
    <IpoCard
      ipo={ipo}
      main={{ label: common.issueSize, value: sizeText(ipo) }}
      side={[
        { label: isRange ? d.priceRange : d.price, value: ipo.priceBand?.replace("-", "–") ?? null },
        { label: d.ourScore, value: ipo.score > 0 ? `${ipo.score.toFixed(1)}/10` : null },
      ]}
      foot={[stepText(ipo, "Open"), stepText(ipo, "Close")]}
    />
  );
}
