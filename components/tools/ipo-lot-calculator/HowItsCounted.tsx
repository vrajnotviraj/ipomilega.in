import { t } from "@/lib/i18n/server";
import { fill, plural } from "@/lib/i18n/locales";
import { formatRupees } from "@/lib/ipo/format";
import { costOf, RETAIL_CAP, type LotIpo } from "@/lib/ipo/tools/ipo-lot-calculator";
import { Explainer, FigureCard } from "@/components/tools/Explainer";

/** The formula in sentences, worked through with `example` (today's default IPO), with its lot ladder in a side card. */
export function HowItsCounted({ example }: { example: LotIpo }) {
  const d = t().toolLotCalculator;
  const { plan, name } = example;
  const lots = (count: number) => plural(d.lots, count);
  const [retail, shni, bhni] = plan.rungs;
  const price = Math.round((plan.lotCost / plan.lotShares) * 100) / 100;

  const ladder = (count: number) => <>{lots(count)}<span className="block text-xs font-normal text-muted-foreground">{formatRupees(costOf(plan, count))}</span></>;

  return (
    <Explainer
      id="lot-how-title"
      title={d.how.title}
      aside={
        <FigureCard
          label={d.how.title}
          title={name}
          rows={[
            { label: d.table.lot, value: fill(d.table.shares, { count: plan.lotShares.toLocaleString("en-IN") }) },
            { label: d.table.oneLot, value: formatRupees(plan.lotCost) },
            { label: d.table.retailMax, value: ladder(retail.maxLots!) },
            { label: d.table.shniMin, value: ladder(shni.minLots) },
            { label: d.table.bhniMin, value: ladder(bhni.minLots) },
          ]}
        />
      }
    >
      <div className="mt-3 grid gap-3 text-pretty text-foreground">
        <p>{fill(d.how.lot, { name, shares: plan.lotShares.toLocaleString("en-IN"), price: formatRupees(price), cost: formatRupees(plan.lotCost) })}</p>
        <p>
          {plan.sme
            ? fill(d.how.sme, { name, min: lots(retail.minLots), minCost: formatRupees(costOf(plan, retail.minLots)) })
            : fill(d.how.retail, { cost: formatRupees(plan.lotCost), lots: (RETAIL_CAP / plan.lotCost).toFixed(2), max: lots(retail.maxLots!), maxCost: formatRupees(costOf(plan, retail.maxLots!)) })}
        </p>
        <p>{fill(d.how.nii, { shni: lots(shni.minLots), shniCost: formatRupees(costOf(plan, shni.minLots)), bhni: lots(bhni.minLots), bhniCost: formatRupees(costOf(plan, bhni.minLots)) })}</p>
        <p className="text-muted-foreground">{d.how.formula}</p>
      </div>
    </Explainer>
  );
}
