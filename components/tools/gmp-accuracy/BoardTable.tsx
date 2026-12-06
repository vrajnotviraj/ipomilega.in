import { t } from "@/lib/i18n/server";
import { fill } from "@/lib/i18n/locales";
import { boardLabel } from "@/lib/ipo/format";
import { gainText, NONE, oneDecimal, type summaryByBoard } from "@/lib/ipo/tools/gmp-accuracy";
import { TOOL_TD, TOOL_TH } from "@/components/tools/styles";

const TD = `${TOOL_TD} text-right font-mono tabular-nums`;

/** Mainboard against SME: IPOs, hit rate, median miss, median gain and how many listed below issue. */
export function BoardTable({ boards }: { boards: ReturnType<typeof summaryByBoard> }) {
  const { common: c, toolGmpAccuracy: d } = t();
  return (
    <table className="mt-4 w-full border-collapse text-sm">
      <thead className="border-b border-border">
        <tr>
          <th scope="col" className={TOOL_TH}>{d.boards.board}</th>
          <th scope="col" className={`${TOOL_TH} text-right`}>{d.boards.ipos}</th>
          <th scope="col" className={`${TOOL_TH} text-right`}>{d.boards.rate}</th>
          <th scope="col" className={`${TOOL_TH} text-right`}>{d.boards.miss}</th>
          <th scope="col" className={`${TOOL_TH} hidden text-right sm:table-cell`}>{d.boards.gain}</th>
          <th scope="col" className={`${TOOL_TH} text-right`}>{d.boards.below}</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-border">
        {boards.map(({ board, s }) => (
          <tr key={board}>
            <th scope="row" className="py-3 pr-4 text-left font-medium text-foreground">{boardLabel(c.board, board)}</th>
            <td className={TD}>{s.listed}</td>
            <td className={TD}>{s.hitRate === null ? NONE : `${s.hitRate}%`}</td>
            <td className={TD}>{fill(d.table.points, { value: oneDecimal(s.medianMiss) })}</td>
            <td className={`${TD} hidden sm:table-cell`}>{gainText(s.medianGain)}</td>
            <td className={TD}>{s.below}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
