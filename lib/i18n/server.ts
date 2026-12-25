import "server-only";
import { cache } from "react";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/lib/i18n/locales";
import { DICTIONARIES, type Dictionary } from "@/messages";

// One box per request, so two requests in different languages never see each other's choice.
const requestLocale = cache(() => ({ current: DEFAULT_LOCALE as Locale }));

/** Called first in every layout, page and generateMetadata under app/[lang]. Returns the language the route param names. */
export const setLocale = (param: string): Locale => {
  const locale = isLocale(param) ? param : DEFAULT_LOCALE;
  requestLocale().current = locale;
  return locale;
};

/** The dictionary for client components. Leaves out two server-only parts of the IPO page: the GMP questions, which would put the word in every page's source, and the prospectus facts, for their size. */
export const clientDictionary = (lang: Locale) =>
  ({ ...DICTIONARIES[lang], analysis: { ...DICTIONARIES[lang].analysis, gmpQuestions: undefined, prospectus: undefined } }) as unknown as Dictionary;

export const locale = () => requestLocale().current;

/** This request's dictionary, for server components. Client components use useT(). */
export const t = (): Dictionary => DICTIONARIES[locale()];
