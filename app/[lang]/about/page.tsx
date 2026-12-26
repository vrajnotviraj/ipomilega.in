import { Metadata } from "next";
import { alternatesFor, openGraphBase } from "@/lib/seo/share";
import { setLocale, t } from "@/lib/i18n/server";
import { fill, localePath } from "@/lib/i18n/locales";
import { APPLY_FROM, BID_CALL_RECORD } from "@/lib/ipo/listing-call/bid-call";
import { ScoreMethodology } from "@/components/about/ScoreMethodology";

const { ipos, apply, avoid } = BID_CALL_RECORD;
const CALL_FIGURES = {
  from: APPLY_FROM, ipos,
  applyIpos: apply.ipos, applyUp: apply.listedUp, applyGain: apply.averageGain,
  avoidIpos: avoid.ipos, avoidUp: avoid.listedUp, avoidGain: avoid.averageGain,
};

// The same two columns as the "What we do" cards, so the text lines up with them.
const COLUMNS = "grid gap-x-6 lg:grid-cols-2";

// Without it Next lets the CDN keep the page for a year.
export const revalidate = 600;

type Params = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const lang = setLocale((await params).lang);
  const { title, description } = t().about.meta;
  return {
    title,
    description,
    alternates: alternatesFor(lang, "/about"),
    openGraph: { ...openGraphBase(lang), title, description, url: localePath(lang, "/about") },
  };
}

/** The /about page: what the site does, how scores and the Apply, Avoid or Wait call work, where data comes from, how content is made, corrections and what it isn't. */
export default async function AboutPage({ params }: Params) {
  setLocale((await params).lang);
  const d = t().about;
  return (
    <div className="app-container pt-24 sm:pt-28">
      <section className={`${COLUMNS} gap-y-5 py-8 lg:items-end`}>
        <h1 className="type-hero text-balance text-[44px] sm:text-[72px]">
          {d.titleStart} <span className="highlight">{d.titleHighlight}</span>
        </h1>
        <p className="max-w-[65ch] text-pretty text-lg text-muted-foreground">{d.intro}</p>
      </section>

      <section className="py-8 sm:py-12">
        <h2 className="type-h2">{d.whatWeDo.heading}</h2>
        <p className="mt-3 max-w-[65ch] text-pretty text-muted-foreground">{d.whatWeDo.lead}</p>

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6">
          {d.whatWeDo.items.map((item) => (
            <div key={item.title} className="rounded-xl border border-border bg-card p-5 sm:p-6">
              <h3 className="mb-2 text-lg font-bold tracking-[-0.015em] sm:text-xl">{item.title}</h3>
              <p className="text-pretty text-sm text-muted-foreground">{item.body}</p>
            </div>
          ))}
        </div>
      </section>

      <ScoreMethodology />

      <div className="divide-y divide-border py-4 sm:py-6">
        <Topic id="how-we-call" heading={d.call.heading}>
          {d.call.paragraphs.map((paragraph) => <p key={paragraph}>{fill(paragraph, CALL_FIGURES)}</p>)}
        </Topic>
        <Topic heading={d.data.heading}>
          <p>{d.data.body}</p>
        </Topic>
        <Topic id="how-content-is-made" heading={d.content.heading}>
          {d.content.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
        </Topic>
        <Topic heading={d.corrections.heading}>
          <p>
            {d.corrections.before}{" "}
            <a
              href="https://x.com/ipomilega"
              target="_blank"
              rel="noopener noreferrer"
              className="text-foreground underline decoration-border underline-offset-4 transition-colors hover:decoration-foreground"
            >
              @ipomilega
            </a>{" "}
            {d.corrections.after}
          </p>
        </Topic>
        <Topic heading={d.notAdvice.heading}>
          <p>{d.notAdvice.body}</p>
        </Topic>
      </div>
    </div>
  );
}

/** A heading with its text beside it from lg, under it below. */
function Topic({ id, heading, children }: { id?: string; heading: string; children: React.ReactNode }) {
  return (
    <section className={`${COLUMNS} gap-y-4 py-8 sm:py-12`}>
      <h2 id={id} className="type-h2 scroll-mt-24 text-balance">{heading}</h2>
      <div className="max-w-[65ch] space-y-4 text-pretty text-muted-foreground">{children}</div>
    </section>
  );
}
