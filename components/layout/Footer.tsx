"use client";

import { usePathname } from "next/navigation";
import { Logo } from "@/components/layout/Logo";
import { ProgressLink } from "@/components/progress/ProgressLink";
import { Disclaimer } from "@/components/ui/Disclaimer";
import { TOOL_LINKS } from "@/components/layout/nav-links";
import { useT } from "@/lib/i18n/client";
import { bareSitePath } from "@/lib/i18n/locales";
import { Festive } from "@/components/festive/Festive";

// The site index: every IPO list view, the tools, then the reading pages. Keys name labels in common.footer, common.nav and tools.cards.
const FOOTER_GROUPS = [
  {
    title: "ipos",
    links: [
      { href: "/ipos?filter=live", key: "live" },
      { href: "/ipos?filter=upcoming", key: "upcoming" },
      { href: "/ipos?filter=closed", key: "closed" },
      { href: "/ipos?filter=past", key: "listed" },
      { href: "/ipos/shareholder-quota", key: "quotaIpos" },
      { href: "/ipos", key: "all" },
    ],
  },
  { title: "tools", links: TOOL_LINKS },
  {
    title: "read",
    links: [
      { href: "/blogs", key: "blogs" },
      { href: "/about", key: "about" },
    ],
  },
] as const;

/** Site footer on every page: logo, tagline, the site index, the disclaimer and the copyright line. */
export function Footer() {
  const { common: d, tools } = useT();
  const pathname = bareSitePath(usePathname());
  const toolNames = Object.fromEntries(Object.entries(tools.cards).map(([key, card]) => [key, card.name])) as Record<keyof typeof tools.cards, string>;
  const label = { ...d.footer, ...toolNames, ipos: d.nav.ipos, tools: d.nav.tools, blogs: d.nav.blogs };
  return (
    <footer className="app-container mt-16">
      {/* The home hero shows its own. */}
      {pathname !== "/" && <Festive />}
      <div className="grid gap-8 border-t border-border py-12 sm:grid-cols-3 lg:grid-cols-[1fr_auto_auto_auto] lg:gap-16">
        <div className="space-y-2 sm:col-span-3 lg:col-span-1">
          <Logo size="lg" />
          <p className="text-sm text-muted-foreground">{d.tagline}</p>
        </div>
        {FOOTER_GROUPS.map((group) => (
          <nav key={group.title} aria-label={label[group.title]}>
            <p className="text-xs font-medium uppercase tracking-[0.04em] text-muted-foreground">{label[group.title]}</p>
            <ul className="mt-3 space-y-2">
              {group.links.map((link) => (
                <li key={link.href}>
                  <ProgressLink
                    href={link.href}
                    className="underline-grow text-sm font-medium text-foreground/80 transition-colors hover:text-foreground active:text-foreground"
                  >
                    {label[link.key]}
                  </ProgressLink>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="space-y-3 border-t border-border py-6 text-xs text-muted-foreground">
        <Disclaimer className="text-pretty" />
        <p>
          © <span className="font-mono tabular-nums" suppressHydrationWarning>{new Date().getFullYear()}</span> {d.footer.rights}
        </p>
      </div>
    </footer>
  );
}
