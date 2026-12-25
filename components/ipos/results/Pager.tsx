import type { MouseEvent } from "react";
import { useLocale, useT } from "@/lib/i18n/client";
import { localePath } from "@/lib/i18n/locales";
import { PageLinks } from "@/components/layout/PageLinks";
import { PAGER } from "@/components/ui/pager";
import { isNativeClick } from "@/components/progress/ProgressLink";
import { PAGE_SIZE } from "@/components/ipos/model/query";
import { listedPagePath } from "@/components/ipos/model/url";

/** The page numbers to show: the first, the last, every fifth, and the ones around the current page. */
const pagesToLink = (page: number, pages: number) =>
  Array.from({ length: pages }, (_, index) => index + 1).filter((n) => n === 1 || n === pages || n % 5 === 0 || Math.abs(n - page) <= 1);

/** "Showing 1 to 10 of 42" with previous, next and page number links. Links are real addresses; a click swaps the page in place and keeps the filters. */
export function Pager({ page, total, onPage }: { page: number; total: number; onPage: (page: number) => void }) {
  const w = useT().ipos.pager;
  const locale = useLocale();
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const first = (page - 1) * PAGE_SIZE + 1;
  const last = Math.min(page * PAGE_SIZE, total);
  const open = (event: MouseEvent<HTMLAnchorElement>, to: number) => {
    if (isNativeClick(event, localePath(locale, listedPagePath(to)))) return;
    event.preventDefault();
    onPage(to);
  };

  return (
    <nav aria-label={w.label} className="flex flex-wrap items-center justify-between gap-3 pt-4">
      <p className="text-sm text-muted-foreground">
        {w.showing} <span className="font-mono tabular-nums">{first}</span> {w.to} <span className="font-mono tabular-nums">{last}</span> {w.of}{" "}
        <span className="font-mono tabular-nums">{total}</span>
      </p>
      <div className="flex flex-wrap items-center gap-2">
        <PageLinks
          page={page}
          pages={pages}
          numbers={pagesToLink(page, pages)}
          linkTo={(to, children, rel) => (
            <a href={localePath(locale, listedPagePath(to))} rel={rel} onClick={(event) => open(event, to)} className={PAGER}>{children}</a>
          )}
        />
      </div>
    </nav>
  );
}
