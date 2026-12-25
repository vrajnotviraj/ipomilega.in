// Self-check for taking GMP out of stored articles. Run with: node lib/without-gmp/without-gmp.check.mjs
import assert from "node:assert/strict";
import "#lib/at-paths.mjs";

const { mentionsGmp, titleWithoutGmp } = await import("./sentences.ts");
const { markdownWithoutGmp } = await import("./markdown.ts");
const { blogWithoutGmp, textWithoutGmp } = await import("./documents.ts");

// Text that never mentions it comes back unchanged, odd spacing and all.
const clean = "## Risks \n\n\n\n| A | B |\n|---|---|\n| 1 |  |\n\n* The estimated listing price is unknown.  \n* It is **bold. Still\n\n## Empty\n## Next\n";
assert.equal(markdownWithoutGmp(clean), clean);
for (const text of ["It is a WHO-GMP certified plant.", "The unit is GMP-compliant and cGMP audited.", "Good Manufacturing Practices (GMP) apply.", "Phones sold as grey market imports hurt sales.", "यह प्लांट WHO-GMP प्रमाणित है।", "[Analysis](/blogs/x-ipo-price-gmp-lot-size)"]) {
  assert.equal(markdownWithoutGmp(text), text, text);
}

// Whole sections, FAQ pairs, table rows and columns, list items, sentences and link labels.
const article = `The issue opens on 5 Oct. The latest unofficial grey market premium is ₹30. It isn't an exchange figure. Approx. ₹20 crore is fresh.

## GMP

GMP is ₹30.

### GMP trend

| Date | GMP |
| --- | --- |
| 5 Oct | 30 |

## Snapshot

| Detail | Value |
| --- | --- |
| Lot size | 100 |
| GMP | 30 |
| Estimated listing price | 130 |

| Day | GMP | Total |
| --- | --- | --- |
| 1 | 30 | 2.5x |

## Market mood

The grey market is quiet.

## FAQ

### What is the latest GMP?

₹30 a share.

**What is the grey market saying?**

₹30 a share.

### When does it list?

On 12 Oct.

## Sources

- [ipowatch: IPO details and unofficial GMP](https://ipowatch.in/x-ipo/)
- [ipowatch: IPO GMP table (unofficial)](https://ipowatch.in/ipo-gmp/)
- [RHP](https://example.com/rhp)`;
assert.equal(
  markdownWithoutGmp(article),
  `The issue opens on 5 Oct. Approx. ₹20 crore is fresh.

## Snapshot

| Detail | Value |
| --- | --- |
| Lot size | 100 |

| Day | Total |
| --- | --- |
| 1 | 2.5x |

## FAQ

### When does it list?

On 12 Oct.

## Sources

- [ipowatch: IPO details](https://ipowatch.in/x-ipo/)
- [RHP](https://example.com/rhp)`
);

// The rest of a sentence stays when it stands without GMP.
const sentences = {
  "Review its financials, valuation, unofficial GMP and risks.": "Review its financials, valuation and risks.",
  "Review its price, dates and GMP.": "Review its price and dates.",
  "Price band is 59 to 62 per share and GMP of 10 as of 30 Sept 2026, 2:47 am IST.": "Price band is 59 to 62 per share.",
  "Lot size and GMP details aren't available.": "",
  "इश्यू आज खुला। GMP ₹5 है। यह एक्सचेंज का आंकड़ा नहीं है। लॉट 100 शेयर का है।": "इश्यू आज खुला। लॉट 100 शेयर का है।",
  "प्राइस बैंड 59 से 62 है और 2:47 am IST तक जीएमपी 10 है।": "प्राइस बैंड 59 से 62 है।",
  "ઇશ્યૂ આજે ખુલ્યો. ગ્રે માર્કેટ પ્રીમિયમ ₹5 છે. લોટ 100 શેરનો છે.": "ઇશ્યૂ આજે ખુલ્યો. લોટ 100 શેરનો છે.",
  "GMPનો ભાવ ₹5 છે.": "",
  "It suits readers of growth, new capacity, and an unofficial grey market premium.": "It suits readers of growth and new capacity.",
  "See day-wise figures, the latest unofficial GMP and key dates.": "See day-wise figures and key dates.",
  "See bids by day, unofficial GMP quote, closing date and next steps.": "See bids by day, closing date and next steps.",
  "The gains indicated by the GMP and the company's growth are balanced.": "The gains indicated by the company's growth are balanced.",
  "For the latest unofficial GMP, the latest record shows ₹0.": "",
  "Listing was in line with the GMP, which was 0.": "",
  "It suits readers who compare results with the unofficial GMP and want to follow the listing.": "",
  "However, GMP and demand are strong.": "",
  "सब्सक्रिप्शन, अनौपचारिक GMP कोट, बंद होने की तारीख देखें।": "सब्सक्रिप्शन, बंद होने की तारीख देखें।",
  "वैल्यूएशन, जोखिम और अनौपचारिक GMP की समीक्षा करें।": "वैल्यूएशन और जोखिम की समीक्षा करें।",
  "हालांकि, GMP का डेटा न होने से अनुमान की सटीकता सीमित है।": "",
  "असली लिस्टिंग प्राइस, GMP के आधार पर अनुमानित ₹65 से ₹39.4 ज़्यादा था।": "",
  "સબ્સ્ક્રિપ્શન, GMP ક્વોટ, બંધ થવાની તારીખ જુઓ.": "સબ્સ્ક્રિપ્શન, બંધ થવાની તારીખ જુઓ.",
  "**Demand is strong. GMP is ₹5.** Bids close today.": "Demand is strong. Bids close today.",
};
for (const [before, after] of Object.entries(sentences)) assert.equal(markdownWithoutGmp(before), after, before);

const titles = {
  "Acme IPO Analysis: GMP, Financials, Valuation & Risks": "Acme IPO Analysis: Financials, Valuation & Risks",
  "Acme IPO: Price Band, GMP, Lot Size and Full Analysis": "Acme IPO: Price Band, Lot Size and Full Analysis",
  "Acme IPO GMP Today, Price & Dates": "Acme IPO, Price & Dates",
  "Acme IPO विश्लेषण: GMP, वित्तीय स्थिति और जोखिम": "Acme IPO विश्लेषण: वित्तीय स्थिति और जोखिम",
  "Acme IPO એનાલિસિસ: ગ્રે માર્કેટ પ્રીમિયમ, જોખમો અને તારીખો": "Acme IPO એનાલિસિસ: જોખમો અને તારીખો",
};
for (const [before, after] of Object.entries(titles)) assert.equal(titleWithoutGmp(before), after, before);

const blog = blogWithoutGmp({ slug: "x", title: "Acme IPO: GMP and Dates", content: "Opens today.", excerpt: "GMP is ₹5.", meta_description: "Dates for Acme.", tags: ["Acme IPO", "Acme IPO GMP"] });
assert.deepEqual(blog, { slug: "x", title: "Acme IPO: Dates", content: "Opens today.", excerpt: "Acme IPO: Dates", meta_description: "Dates for Acme.", tags: ["Acme IPO"] });

const analysis = { score: 7, note: null, risks: ["", "GMP is flat.", "Debt is high."], why: "The GMP points to 10%. This is supported by growth. Debt is high." };
assert.deepEqual(textWithoutGmp(analysis), { score: 7, note: null, risks: ["", "Debt is high."], why: "Debt is high." });
assert.equal(mentionsGmp("જીએમપી"), true);

console.log("without-gmp: ok");
