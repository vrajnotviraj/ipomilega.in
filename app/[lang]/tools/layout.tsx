import { LocaleProvider } from "@/lib/i18n/client";
import { clientDictionary, setLocale } from "@/lib/i18n/server";

/** Gives the tools' client parts the dictionary with every tool's copy; the root layout leaves each tool's copy out of every other page. */
export default async function ToolsLayout({ children, params }: { children: React.ReactNode; params: Promise<{ lang: string }> }) {
  const lang = setLocale((await params).lang);
  return <LocaleProvider locale={lang} dictionary={clientDictionary(lang)}>{children}</LocaleProvider>;
}
