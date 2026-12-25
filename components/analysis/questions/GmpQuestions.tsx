import type { IpoComprehensiveAnalysis } from "@/types/ipo-comprehensive-analysis";
import type { Ipo } from "@/types/ipo";
import { getBidCall } from "@/lib/ipo/listing-call/bid-call";
import { shortName } from "@/lib/ipo/tools/shareholder-quota-eligibility";
import { fill } from "@/lib/i18n/locales";
import { t } from "@/lib/i18n/server";
import { whyOf } from "@/components/analysis/overview/summary/BidCallVerdict";
import { checkRowsOf } from "@/components/analysis/overview/company/TrapChecks";
import { listingSentence } from "@/components/analysis/overview/ListingSection";
import { canStillBid, gmpAnswerOf } from "@/components/analysis/questions/gmp-answer";
import { ToolFaq } from "@/components/tools/ToolFaq";

const SECTION_OF = { listed: "#listing", call: "#bid-call-title", analysis: "#overview" };

/** Says we publish no GMP figure and gives our call or how the IPO listed, then, while bids can be placed, points to the company checks. */
export async function GmpQuestions({ analysis, ipo }: { analysis: IpoComprehensiveAnalysis; ipo: Ipo }) {
  const words = t();
  const d = words.analysis.gmpQuestions;
  const name = shortName(analysis.company_name);
  const answer = gmpAnswerOf(ipo);
  const bidCall = getBidCall(ipo);
  const hasChecks = canStillBid(ipo) && (await checkRowsOf(analysis, ipo)).length > 0;

  const why = bidCall ? whyOf(bidCall, words.analysis.bidCall.why) : "";
  const listing = listingSentence(ipo, name) ?? "";
  const target = answer === "listed" || answer === "call" ? answer : "analysis";
  const linkText = fill(d.gmp.links[target], { call: bidCall ? words.ipo.bidCall[bidCall.call] : "" });
  const items = [
    {
      q: fill(d.gmp.question, { name }),
      a: <>{fill(d.gmp.answer, { name })} <WithLink template={fill(d.gmp.next[answer], { why, listing })} href={SECTION_OF[target]} text={linkText} /></>,
    },
    ...(hasChecks
      ? [{ q: fill(d.checks.question, { name }), a: <WithLink template={d.checks.answer} href="#trap-checks-title" text={words.analysis.trapChecks.title} /> }]
      : []),
  ];

  return <ToolFaq id="questions-title" title={fill(d.title, { name })} items={items} className="" />;
}

/** A sentence with its {link} set as a link to a section of this page. */
function WithLink({ template, href, text }: { template: string; href: string; text: string }) {
  const [before, after] = template.split("{link}");
  return (
    <>
      {before}
      <a href={href} className="text-foreground underline decoration-border underline-offset-4 transition-colors hover:decoration-foreground">{text}</a>
      {after}
    </>
  );
}
