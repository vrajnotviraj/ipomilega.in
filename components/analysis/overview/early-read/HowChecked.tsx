import { EARLY_READ_RECORD } from "@/lib/ipo/listing-call/early-read";
import { t } from "@/lib/i18n/server";
import { Filled } from "@/components/tools/Filled";
import { Disclosure } from "@/components/ui/Disclosure";

/** The back-test behind the early read: its size, each group's record and what it cannot say. */
export function HowChecked() {
  const { analysis, ipo } = t();
  const d = analysis.earlyRead.checked;
  const { ipos, winners } = EARLY_READ_RECORD;
  return (
    <Disclosure label={d.title} className="border-t border-border">
      <div className="max-w-[60ch] space-y-3 text-pretty text-sm text-muted-foreground">
        <p><Filled template={d.body} values={{ ipos, winners }} /></p>
        <table className="w-full text-left">
          <thead className="text-xs">
            <tr>
              <th scope="col" className="py-1.5 pr-3 font-medium">{d.read}</th>
              <th scope="col" className="py-1.5 text-right font-medium">{d.result}</th>
            </tr>
          </thead>
          <tbody className="text-foreground">
            {(["strong", "unclear", "weak"] as const).map((call) => (
              <tr key={call} className="border-t border-border">
                <th scope="row" className="py-1.5 pr-3 font-medium">{ipo.earlyRead.calls[call]}</th>
                <td className="py-1.5 text-right"><Filled template={d.count} values={EARLY_READ_RECORD[call]} /></td>
              </tr>
            ))}
          </tbody>
        </table>
        <p>{d.limits}</p>
      </div>
    </Disclosure>
  );
}
