"use client";

import { Copy } from "lucide-react";
import { toast } from "sonner";
import { useT } from "@/lib/i18n/client";
import { fill } from "@/lib/i18n/locales";

/** Copies the summary sentence plus the page URL, so whoever quotes it also cites it. */
export function CopyStat({ text, url }: { text: string; url: string }) {
  const d = useT().toolGmpAccuracy.answer;
  async function copy() {
    try {
      await navigator.clipboard.writeText(`${text}\n${fill(d.source, { url })}`);
      toast.success(d.copied, { description: d.copiedHint });
    } catch {
      toast.error(d.copyFailed);
    }
  }

  return (
    <button
      type="button"
      onClick={copy}
      className="press inline-flex min-h-11 items-center gap-2 rounded-full border border-border bg-card px-4 text-sm font-medium text-foreground hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <Copy className="size-4" strokeWidth={2} aria-hidden="true" />
      {d.copy}
    </button>
  );
}
