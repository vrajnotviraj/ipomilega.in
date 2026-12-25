import { fill, LANG_TAG, type Locale } from "@/lib/i18n/locales";
import { t } from "@/lib/i18n/server";
import type { Row } from "@/components/ipos/model/types";

/** "Asha Steel, Bela Foods and 10 more", or the word for none. */
export function nameList(rows: Row[], max: number, lang: Locale): string {
  const { none, more } = t().ipos.meta;
  if (rows.length === 0) return none;
  const names = rows.slice(0, max).map((row) => row.name);
  if (rows.length > max) names.push(fill(more, { count: rows.length - max }));
  return new Intl.ListFormat(LANG_TAG[lang], { type: "conjunction" }).format(names);
}
