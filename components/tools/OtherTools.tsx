import { t } from "@/lib/i18n/server";
import { TOOL_LINKS } from "@/components/layout/nav-links";
import { ProgressLink } from "@/components/progress/ProgressLink";
import { TOOL_H2, TOOL_PILL } from "@/components/tools/styles";

/** Every tool but `current` as link pills, then `extra` links (analysis pages, /ipos, /tools). */
export function OtherTools({ id, title, current, extra = [], className = "mt-10" }: {
  id: string;
  title: string;
  current: string;
  extra?: { href: string; label: string }[];
  className?: string;
}) {
  const names = t().tools.cards;
  const links = [...TOOL_LINKS.filter((tool) => tool.href !== current).map((tool) => ({ href: tool.href, label: names[tool.key].name })), ...extra];
  return (
    <nav aria-labelledby={id} className={className}>
      <h2 id={id} className={TOOL_H2}>{title}</h2>
      <ul className="mt-3 flex flex-wrap gap-2">
        {links.map((link) => (
          <li key={link.href}>
            <ProgressLink href={link.href} className={TOOL_PILL}>{link.label}</ProgressLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
