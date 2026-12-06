"use client";

import { formatIstTimestamp, formatTimes } from "@/lib/ipo/format";
import { oddsText, queryOf, type ChanceIpo, type Odds, type Query } from "@/lib/ipo/tools/ipo-allotment-chances";
import { useLocale, useT } from "@/lib/i18n/client";
import { fill, localePath } from "@/lib/i18n/locales";
import { SITE_URL } from "@/lib/seo/share";
import { TOOL_PATH } from "@/components/layout/nav-links";

/** The lottery line, and a WhatsApp share of the live odds (hidden for a what-if figure or no IPO). */
export function ShareRow({ ipo, q, odds, canShare }: { ipo: ChanceIpo | null; q: Query; odds: Odds; canShare: boolean }) {
  const { common: c, ipo: words, toolAllotmentChances: d } = useT();
  const locale = useLocale();
  const time = formatIstTimestamp(ipo?.subscription_captured_at);
  const values = { name: ipo?.name ?? "", odds: oddsText(odds, { ...c, allIn: "100%" }), category: words.categories[q.category], times: formatTimes(odds.subscription), time: time ?? "" };
  const text = fill(time ? d.result.shareText : d.result.shareTextNoTime, values);
  const url = `${SITE_URL}${localePath(locale, TOOL_PATH.allotmentChances)}?${queryOf(q, true)}`;
  return (
    <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-4">
      <p className="text-sm text-foreground">{d.result.lottery}</p>
      {ipo && canShare && (
        <a
          href={`https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="press inline-flex min-h-11 items-center rounded-full border border-border px-4 text-sm font-medium text-foreground hover:bg-secondary"
        >
          {d.result.share}
        </a>
      )}
    </div>
  );
}
