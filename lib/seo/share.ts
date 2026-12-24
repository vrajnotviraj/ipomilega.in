// Share copy for one IPO. The Share dialog and the link-preview metadata both read from here so they match.
import type { Metadata } from "next";
import { daysFromToday, formatIpoDate, isPastFivePmIst } from "@/lib/ipo/format";
import { fill, languageAlternates, type Locale, localePath, LOCALES, OG_LOCALE } from "@/lib/i18n/locales";
import type { Dictionary } from "@/messages";

export const SITE_URL = "https://www.ipomilega.in";
export const SITE_NAME = "IPO Milega";

/** Base Open Graph fields. A function because Next mutates the `images` array it resolves. */
export const openGraphBase = (lang: Locale) => ({
  siteName: SITE_NAME,
  locale: OG_LOCALE[lang],
  type: "website" as const,
  images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: `${SITE_NAME} - Prospectus analysis for every Indian IPO` }],
});

/** Canonical and hreflang set for a page, listing only the languages it exists in. */
export const alternatesFor = (lang: Locale, path: string, locales: readonly Locale[] = LOCALES) => ({
  canonical: localePath(lang, path),
  languages: languageAlternates(path, SITE_URL, locales),
});

/** Bing warns on a title over 70 characters, so a longer one drops "Limited", then its last comma or colon part, until it fits. */
export const fitTitle = (title: string, max = 70): string => {
  if (title.length <= max) return title;
  const named = title.replace(/ (Limited|Ltd\.?)(?= )/, "");
  if (named !== title) return fitTitle(named, max);
  const cut = Math.max(title.lastIndexOf(", "), title.lastIndexOf(": "));
  return cut < 0 ? title : fitTitle(title.slice(0, cut), max);
};

/** Fits the title, and keeps the layout's " | IPO Milega" suffix only while the whole title fits Google's ~60 characters; otherwise the suffix would push the page's own words off the end. */
export const titleFor = (title: string) => {
  const fitted = fitTitle(title);
  return fitted.length + " | IPO Milega".length > 60 ? { absolute: fitted } : fitted;
};

/** A /tools page's metadata: title, description, canonical with hreflang, and Open Graph. */
export const toolMetadata = (lang: Locale, path: string, title: string, description: string): Metadata => ({
  title: titleFor(title),
  description,
  alternates: alternatesFor(lang, path),
  openGraph: { ...openGraphBase(lang), title, description, url: localePath(lang, path) },
});

/** The share sentences of one language: messages/<lang>/analysis.json, "share". */
export type ShareWords = Dictionary["analysis"]["share"];

/** How long is left to apply, e.g. "Today is the last date to apply." */
export function closingLine(closing: string | null | undefined, opening: string | null | undefined, words: ShareWords): string | null {
  const toOpen = daysFromToday(opening);
  if (toOpen !== null && toOpen > 0) return toOpen === 1 ? words.opensTomorrow : fill(words.opensOn, { date: formatIpoDate(opening) ?? "" });

  const toClose = daysFromToday(closing);
  if (toClose === null) return null;
  if (isPastFivePmIst(closing)) return words.closed;
  if (toClose === 0) return words.lastDayToday;
  if (toClose === 1) return words.lastDayTomorrow;
  return fill(words.daysLeft, { count: toClose, date: formatIpoDate(closing) ?? "" });
}

/** First sentence of the text, capped at `max` characters so it stays a one-liner. */
function oneLiner(text: string | null | undefined, max: number): string | null {
  const clean = (text || "").replace(/\s+/g, " ").trim();
  if (!clean) return null;

  const firstSentence = clean.split(/(?<=[.!?।])\s/)[0] || clean;
  if (firstSentence.length <= max) return firstSentence;
  // The first sentence alone is too long, so cut the whole text at the last word that fits.
  return clean.slice(0, clean.lastIndexOf(" ", max) + 1).trim().replace(/[,.;:]$/, "") + "…";
}

export interface ShareFacts {
  companyName: string;
  slug: string;
  score?: number;
  priceBand: string | null;
  issueSize: string | null;
  minInvestment: string | null;
  /** Times subscribed in all, or null before bids come in. */
  subscribed: number | null;
  opening?: string | null;
  closing?: string | null;
  businessModel?: string | null;
}

const subscribedLine = (total: number | null, words: ShareWords) => (total === null ? null : fill(words.subscribed, { total }));

/**
 * The message a Share tap hands to the share sheet: subscription, deadline and link.
 * Plain text on purpose: only WhatsApp renders `*bold*`; Telegram, email and notes print the asterisks.
 */
export function buildShareMessage({ companyName, slug, subscribed, opening, closing }: ShareFacts, words: ShareWords, lang: Locale): string {
  return [
    fill(words.applying, { name: companyName }),
    [subscribedLine(subscribed, words), closingLine(closing, opening, words)].filter(Boolean).join("\n"),
    fill(words.fullAnalysis, { url: `${SITE_URL}${localePath(lang, `/analysis/${slug}`)}` }),
  ]
    .filter(Boolean)
    .join("\n\n");
}

/** "Acme IPO: price ₹142-150, one lot ₹15,000, issue size ₹255 Cr.", with whichever figures are known, or null with none. */
function figuresLine({ companyName, priceBand, minInvestment, issueSize }: ShareFacts, words: ShareWords): string | null {
  const figures = [
    priceBand && fill(words.price, { value: priceBand }),
    minInvestment && fill(words.oneLot, { value: minInvestment }),
    issueSize && fill(words.issueSize, { value: issueSize }),
  ].filter(Boolean);
  return figures.length ? fill(words.figures, { name: companyName, figures: figures.join(", ") }) : null;
}

/** Characters for the whole description and for its business sentence. Hindi and Gujarati get more, so the sentence that leads reaches its verb. */
const LENGTHS = { en: { description: 160, business: 110 }, hi: { description: 260, business: 200 }, gu: { description: 260, business: 200 } };

/**
 * The meta, og and twitter description, each part added while it fits the length for its language.
 * The IPO's figures lead in English. What the company does leads in Hindi and Gujarati, whose readers search "kya kaam karti hai".
 */
export function buildShareDescription(facts: ShareFacts, words: ShareWords, lang: Locale): string {
  const { companyName, score, subscribed, opening, closing, businessModel } = facts;
  const length = LENGTHS[lang];
  const blurb = oneLiner(businessModel, length.business);
  const business = blurb && fill(words.descBusiness, { name: companyName, blurb });
  const figureLines = [
    figuresLine(facts, words),
    subscribedLine(subscribed, words),
    closingLine(closing, opening, words),
    score ? fill(words.scored, { score: score.toFixed(1) }) : null,
  ];
  return (lang === "en" ? [...figureLines, business] : [business, ...figureLines])
    .filter((part): part is string => Boolean(part))
    .map((part) => (/[.!?…।]$/.test(part) ? part : `${part}.`))
    .reduce((text, part) => (text.length + 1 + part.length <= length.description ? `${text} ${part}`.trim() : text), "");
}
