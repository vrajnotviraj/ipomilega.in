// Self-check: the prospectus facts and their copy. Run with: node lib/ipo/company/prospectus-facts.check.mjs
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { QUESTIONS, readProspectus } from "./prospectus-facts.ts";

const json = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8"));

// Every answer that shows has a sentence and a reason in each language, and no sentence is left over.
for (const lang of ["en", "hi", "gu"]) {
  const { facts } = json(import.meta.resolve(`#messages/${lang}/analysis.json`)).prospectus;
  assert.deepEqual(Object.keys(facts).sort(), Object.keys(QUESTIONS).sort(), `${lang} questions`);
  for (const [name, { tones }] of Object.entries(QUESTIONS)) {
    assert.deepEqual(Object.keys(facts[name]).sort(), [...Object.keys(tones), "why"].sort(), `${lang} ${name}`);
    assert.ok(Object.values(facts[name]).every((text) => text.trim()), `${lang} ${name} is blank`);
  }
}

// The engine sits beside this repo on a developer's machine only.
const ENGINE_QUESTIONS = "../../../../ipomilega-engine/research/rhp-questions.json";
if (existsSync(new URL(ENGINE_QUESTIONS, import.meta.url))) {
  const { questions } = json(ENGINE_QUESTIONS);
  assert.deepEqual(questions.map(({ name }) => name).sort(), Object.keys(QUESTIONS).sort(), "same questions as the engine");
  for (const { name, choices } of questions) {
    const values = choices ? choices.map(({ value }) => value).filter((value) => value !== "not_stated") : ["yes", "no"];
    assert.deepEqual(Object.keys(QUESTIONS[name].tones).sort(), values.sort(), `${name} answers`);
  }
} else console.log("prospectus-facts: engine repo not found, its questions were not compared");

const names = Object.keys(QUESTIONS);
const all = (answer) => ({ answers: names.map((name) => ({ name, answer, page: 7 })) });
const shownIn = ({ points, topics }) => [...points, ...topics.flatMap(({ facts }) => facts)];

for (const answer of ["unknown", "not_stated", "", null]) {
  const reading = readProspectus(all(answer));
  assert.equal(shownIn(reading).length, 0, `${answer} never shows as a fact`);
  assert.deepEqual(reading.counts, { look: 0, clear: 0, note: 0, missing: names.length }, `${answer} is not found`);
}

for (const answer of ["yes", "no"]) {
  const reading = readProspectus(all(answer));
  const { look, clear, note, missing } = reading.counts;
  assert.equal(look + clear + note + missing, names.length, "every question is counted once");
  assert.equal(shownIn(reading).length, look + clear + note);
  assert.equal(reading.points.length, look);
}

const mixed = readProspectus({ answers: [
  { name: "promoter_selling", answer: "yes", page: 112 }, { name: "criminal_case_people", answer: "yes", page: null },
  { name: "promoter_pledge", answer: "no", page: 40 }, { name: "a_later_question", answer: "yes", page: 1 },
] });
assert.deepEqual(mixed.points.map(({ name, page }) => [name, page]), [["criminal_case_people", null], ["promoter_selling", 112]], "most serious first");
assert.deepEqual(mixed.topics.map(({ group, facts }) => [group, facts.length]), [["people", 1]]);
assert.equal(mixed.counts.missing, names.length - 3, "a question with no row is not found");

assert.equal(readProspectus(undefined), null, "not read yet");
assert.equal(readProspectus({ answers: [] }), null, "nothing read");

console.log("prospectus-facts: all checks passed");
