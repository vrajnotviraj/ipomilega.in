"use client";

import { useState, type ReactNode } from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useT } from "@/lib/i18n/client";
import { fill } from "@/lib/i18n/locales";
import { useBrowserValue } from "@/lib/hooks/useBrowserValue";

export type SearchGroup = { id: string; heading: ReactNode; rows: { name: string; row: ReactNode }[] };

const readQuery = () => new URLSearchParams(window.location.search).get("q");

/**
 * The page's one client island: a name filter over the server-rendered groups. `?q=` deep-links a search;
 * it is read in the browser (not through useSearchParams) so the cached page stays static.
 */
export function StatusSearch({ head, groups }: { head: ReactNode; groups: SearchGroup[] }) {
  const d = useT().toolAllotmentStatus.search;
  const fromUrl = useBrowserValue(readQuery);
  const [typed, setTyped] = useState<string | null>(null);
  const q = typed ?? fromUrl ?? "";

  function onChange(value: string) {
    setTyped(value);
    const url = new URL(window.location.href);
    if (value) url.searchParams.set("q", value);
    else url.searchParams.delete("q");
    window.history.replaceState(null, "", url);
  }

  const needle = q.trim().toLowerCase();
  const shown = groups
    .map((group) => ({ ...group, rows: group.rows.filter((row) => row.name.toLowerCase().includes(needle)) }))
    .filter((group) => group.rows.length > 0);

  return (
    <div>
      <label htmlFor="allotment-search" className="text-sm font-medium text-foreground">{d.label}</label>
      <div className="relative mt-1.5 max-w-md">
        <Search aria-hidden className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" strokeWidth={2} />
        <Input
          id="allotment-search"
          type="search"
          value={q}
          onChange={(event) => onChange(event.target.value)}
          placeholder={d.placeholder}
          autoComplete="off"
          className="h-11 pl-9"
        />
      </div>

      <div aria-live="polite">
        {shown.length === 0 && <p className="mt-6 text-sm text-muted-foreground">{fill(d.none, { q: q.trim() })}</p>}
        {shown.map((group) => (
          <section key={group.id} aria-labelledby={`group-${group.id}`} className="mt-10">
            {group.heading}
            <table className="mt-4 w-full text-left text-sm max-lg:block">
              {head}
              <tbody className="max-lg:grid max-lg:gap-3">{group.rows.map((row) => row.row)}</tbody>
            </table>
          </section>
        ))}
      </div>
    </div>
  );
}
