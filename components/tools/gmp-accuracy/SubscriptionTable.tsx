import { t } from "@/lib/i18n/server";
import { gainText, type bySubscription } from "@/lib/ipo/tools/gmp-accuracy";
import { TOOL_TD, TOOL_TH } from "@/components/tools/styles";

const TD = `${TOOL_TD} text-right font-mono tabular-nums`;

/** Listing gains by subscription band: IPOs, median gain and how many listed below issue. */
export function SubscriptionTable({ bands }: { bands: ReturnType<typeof bySubscription> }) {
  const d = t().toolGmpAccuracy.subscription;
  return (
    <table className="mt-4 w-full border-collapse text-sm">
      <thead className="border-b border-border">
        <tr>
          <th scope="col" className={TOOL_TH}>{d.band}</th>
          <th scope="col" className={`${TOOL_TH} text-right`}>{d.ipos}</th>
          <th scope="col" className={`${TOOL_TH} text-right`}>{d.gain}</th>
          <th scope="col" className={`${TOOL_TH} text-right`}>{d.below}</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-border">
        {bands.map((band) => (
          <tr key={band.key}>
            <th scope="row" className="py-3 pr-4 text-left font-medium text-foreground">{d.bands[band.key]}</th>
            <td className={TD}>{band.count}</td>
            <td className={TD}>{gainText(band.medianGain)}</td>
            <td className={TD}>{band.below}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
