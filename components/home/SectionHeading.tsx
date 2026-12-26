import { ProgressLink } from "@/components/progress/ProgressLink";
import { t } from "@/lib/i18n/server";

/** A home section's title with an optional line under it. */
export const HeadingText = ({ title, subtitle }: { title: string; subtitle?: string }) => (
  <div className="min-w-0">
    <h2 className="text-2xl font-bold leading-[1.15] tracking-[-0.025em] sm:text-[30px]">{title}</h2>
    {subtitle && <p className="mt-1 text-[15px] text-muted-foreground">{subtitle}</p>}
  </div>
);

/** The heading with a link to the full list on the right. */
export function SectionHeading({ title, subtitle, href, linkLabel, linkText = t().common.viewAll }: { title: string; subtitle?: string; href: string; linkLabel?: string; linkText?: string }) {
  return (
    <div className="mb-5 flex items-end justify-between gap-4">
      <HeadingText title={title} subtitle={subtitle} />
      <ProgressLink href={href} aria-label={linkLabel} className="-my-2.5 shrink-0 py-2.5 text-[15px] font-medium underline decoration-border underline-offset-[5px] transition-colors hover:decoration-foreground">
        {linkText}
      </ProgressLink>
    </div>
  );
}
