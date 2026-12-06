import { LocaleProvider } from "@/lib/i18n/client";
import { setLocale } from "@/lib/i18n/server";
import { DICTIONARIES } from "@/messages";

/** Gives the tools' client parts the whole dictionary; the root layout leaves each tool's copy out of every other page. */
export default async function ToolsLayout({ children, params }: { children: React.ReactNode; params: Promise<{ lang: string }> }) {
  const lang = setLocale((await params).lang);
  return <LocaleProvider locale={lang} dictionary={DICTIONARIES[lang]}>{children}</LocaleProvider>;
}
