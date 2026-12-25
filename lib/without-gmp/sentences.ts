// Finds grey market premium (GMP) in English, Hindi and Gujarati text and takes it out sentence by sentence.

// GMP is also "good manufacturing practice", which pharma companies are certified for, and a grey market can sell phones: neither counts.
const PHARMA_BEFORE = String.raw`(?<![\p{L}\p{N}]|WHO[\s-]|EU[\s-]|practices?\s*\()`;
const PHARMA_AFTER = String.raw`(?![a-rt-z0-9]|s?\)?[\s-]*(?:certif|complian|compliant|standard|guideline|norms|audit|inspect|accredit|facilit|plant|प्रमा|सर्टि|मानक|પ્રમા|સર્ટિ|માનક|ધોરણ))`;
const GREY_MARKET = String.raw`(?:gr[ae]y[\s-]*market(?!\s+(?:goods|imports|products|sales|phones))|ग्रे[\s-]*मार्केट|ગ્રે[\s-]*માર્કેટ)`;
const SHORT_NAME = String.raw`${PHARMA_BEFORE}(?:GMP|जीएमपी|જીએમપી)${PHARMA_AFTER}`;
const GMP = new RegExp(`${GREY_MARKET}|${SHORT_NAME}`, "iu");

// Figures worked out from GMP, which go wherever the text around them mentions it.
const DERIVED = /(?:estimated|expected|implied) listing (?:price|gain|percent|premium)|अनुमानित लिस्टिंग|અંદાજિત લિસ્ટિંગ/iu;

/** Whether a reader would see GMP in the text; a link's address does not count. */
export const mentionsGmp = (text: string) => GMP.test(text.replace(/\]\([^)]*\)/g, "]").replace(/https?:\/\/\S+/g, ""));

/** Whether the text is about GMP or a figure worked out from it. */
export const isAboutGmp = (text: string) => mentionsGmp(text) || DERIVED.test(text);

// ---------- GMP as part of a sentence ----------

const AND = "(?:and|&|और|तथा|एवं|અને|તેમજ)";
const ADJECTIVES = String.raw`(?:(?:an?|latest|live|current|unofficial|zero|अनौपचारिक|अनऑफिशियल|लाइव|અનૌપચારિક|બિનસત્તાવાર|અનઓફિશિયલ|લાઇવ)\s+)*`;
/** GMP as one item of a list: "GMP", "unofficial GMP quote", "grey market premium (GMP)". */
const ITEM = String.raw`${ADJECTIVES}(?:${GREY_MARKET}(?:\s+(?:premium|प्रीमियम|પ્રીમિયમ))?(?:\s*\(GMP\))?|${SHORT_NAME})(?:\s+(?:quote|कोट|ક્વોટ|કોટ)(?![\p{L}\p{M}]))?`;
// "GMP की समीक्षा" (a review of price and GMP) ends a list. "GMP के आधार पर" and "GMP का डेटा" (based on GMP, GMP data) do not.
const LIST_END = String.raw`(?=\s*(?:[.।!?:|\]]|$)|\s+(?:की|को|देखें|दिए)(?![\p{L}\p{M}]))`;
// The comma in "However, GMP ..." does not separate list items.
const LIST_COMMA = "(?<!however|हालांकि|જોકે),";
const DETERMINER = "(?:the|its|their)";
const pattern = (source: string) => new RegExp(source, "giu");

const LIST_RULES: [RegExp, string][] = [
  // "a price band of ₹59 to ₹62 and an unofficial GMP of ₹10 as of 2 am." loses its last clause.
  [pattern(String.raw`(?:,|\s+(?:and|with))+\s+(?:${ITEM}\s+(?:of|at|flat)\b|(?:and\s+)?zero\s+${SHORT_NAME}).*?(?=[.!]?$)`), ""],
  // The same clause in Hindi and Gujarati: "... है और GMP 10 है।"
  [pattern(String.raw`\s(है|છે)\s+${AND}\s[^।]*(?:${GREY_MARKET}|${SHORT_NAME})[^।]*(?=[.।]$)`), " $1"],
  // "price, GMP, dates" and "price, the latest GMP and dates"
  [pattern(String.raw`${LIST_COMMA}\s*(?:the\s+)?${ITEM}(?=\s*,|\s+${AND}\s)`), ""],
  // "the GMP and the company's growth"
  [pattern(String.raw`\b${DETERMINER}\s+${ITEM}\s+${AND}\s+(?=${DETERMINER}\s)`), ""],
  // "GMP, financials and risks", but not "the GMP, which was 0" or "the GMP and want to follow it"
  [pattern(String.raw`(^|[:|[]\s*|\b${DETERMINER}\s+)${ITEM}(?:\s*,|\s+${AND})\s+(?!(?:${DETERMINER}|which|want)\s)`), "$1"],
  // "dates, price and GMP" and "dates, price, and GMP"
  [pattern(String.raw`${LIST_COMMA}\s*([^,:|[\]]+?),?\s+(${AND})\s+${ITEM}${LIST_END}`), " $2 $1"],
  // "price and GMP", "price, GMP"
  [pattern(String.raw`(?:${LIST_COMMA}|\s+${AND})\s*${ITEM}${LIST_END}`), ""],
];

/** The text without GMP where it is one item of a list or a closing clause. */
export const withoutListItem = (text: string) => LIST_RULES.reduce((result, [rule, replacement]) => result.replace(rule, replacement), text);

// ---------- Whole sentences ----------

const SENTENCE_GAP = /(?<=[.!?।]["'”’)\]*_]*)(?<!\b(?:rs|approx|vs|nos?|ltd|pvt|co|cr|st|dr|mrs?|ms|inc|sept|i\.e|e\.g|[a-z])\.)(\s+)/iu;
/** "This is supported by ...": means nothing once the sentence before it is gone. */
const POINTS_BACK = /^(?:(?:this|that|it|these|they)(?!\s+(?:ipo|issue|company|offer))|यह|ये|इससे|इसमें|તે|તેમાં|આનાથી)(?=\s)/iu;

const countOf = (text: string, marker: string) => text.split(marker).length - 1;

/** Drops the sentences about GMP, or just the list item or closing clause when the rest stands without it. A dropped question takes its answer along. */
export function withoutSentences(text: string): string {
  if (!mentionsGmp(text)) return text;
  const kept: string[] = [];
  const pieces = text.split(SENTENCE_GAP);
  let droppedLast = false;
  for (let i = 0; i < pieces.length; i += 2) {
    const sentence = mentionsGmp(pieces[i]) ? withoutListItem(pieces[i]) : pieces[i];
    droppedLast = isAboutGmp(sentence) || (droppedLast && POINTS_BACK.test(sentence));
    if (!droppedLast) kept.push(sentence, pieces[i + 1] ?? "");
    else if (/\?\W*$/u.test(sentence)) break;
  }
  const result = kept.join("").trim();
  // Bold or italics that opened in a kept sentence and closed in a dropped one would show as stray asterisks.
  return ["**", "*"].reduce((line, marker) => (countOf(line, marker) % 2 ? line.replaceAll(marker, "") : line), result);
}

/** A title without its GMP part: "X IPO Analysis: GMP, Financials & Risks" reads "X IPO Analysis: Financials & Risks". */
export function titleWithoutGmp(title: string): string {
  if (!mentionsGmp(title)) return title;
  const listed = withoutListItem(title);
  if (!mentionsGmp(listed)) return listed;
  const stripped = listed.replace(pattern(String.raw`\s*${ITEM}(?:\s+(?:today|आज|આજે))?`), "");
  return stripped.replace(/\s*([:,|])(?:\s*(?:[:,|&]|and\b))+/g, "$1").replace(/[\s:,|&-]+$/, "").trim();
}
