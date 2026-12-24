import { isAboutGmp, mentionsGmp, withoutListItem, withoutSentences } from "@/lib/without-gmp/sentences";

type Block = { kind: "blank" | "heading" | "table" | "item" | "text"; text: string };

const HEADING = /^(#{1,6})\s+/;
const ITEM_MARK = /^(\s*(?:[-*+]|\d+[.)])\s+|\s*>\s?)/;

function kindOf(line: string): Block["kind"] {
  if (!line.trim()) return "blank";
  if (HEADING.test(line)) return "heading";
  if (/^\s*\|/.test(line)) return "table";
  return ITEM_MARK.test(line) ? "item" : "text";
}

/** Groups lines into blocks: a table's rows together, and a wrapped line with the paragraph or list item it continues. */
function blocksOf(markdown: string): Block[] {
  const blocks: Block[] = [];
  for (const line of markdown.split("\n")) {
    const kind = kindOf(line);
    const last = blocks.at(-1);
    const continues = (kind === "table" && last?.kind === "table") || (kind === "text" && (last?.kind === "text" || last?.kind === "item"));
    if (last && continues) last.text += `\n${line}`;
    else blocks.push({ kind, text: line });
  }
  return blocks;
}

const cellsOf = (row: string) => row.trim().replace(/^\||\|$/g, "").split(/(?<!\\)\|/);

/** Drops the columns and rows about GMP; empty when no table is left. */
function withoutTableParts(table: string): string {
  if (!mentionsGmp(table)) return table;
  const [header, divider, ...rows] = table.split("\n");
  const keep = cellsOf(header).map((cell) => !isAboutGmp(cell));
  const pick = (row: string) => `|${cellsOf(row).filter((_, column) => keep[column]).join("|")}|`;
  const body = rows.map(pick).filter((row) => !isAboutGmp(row));
  const columns = keep.filter(Boolean).length;
  if (!body.length || !columns || (columns === 1 && keep.length > 1)) return "";
  return [pick(header), pick(divider), ...body].join("\n");
}

const levelOf = (heading: string) => heading.match(HEADING)![1].length;

/** A heading line without GMP, or empty when the whole heading is about it. */
function withoutHeadingPart(line: string): string {
  const mark = line.match(HEADING)![0];
  const title = withoutListItem(line.slice(mark.length));
  return isAboutGmp(title) ? "" : mark + title;
}

/** A paragraph or list item without its sentences about GMP; empty when none are left. */
function withoutTextParts(text: string): string {
  const mark = text.match(ITEM_MARK)?.[0] ?? "";
  const rest = withoutSentences(text.slice(mark.length));
  return rest ? mark + rest : "";
}

/** The kinds of block that mean nothing once this paragraph is gone: a question's answer, or the list "as follows:" introduced. */
function dependentsOf(paragraph: string): Block["kind"][] | null {
  if (/\?\W*$/u.test(paragraph)) return ["text"];
  return /:\W*$/u.test(paragraph) ? ["item", "table"] : null;
}

/** Drops headings that lost everything under them, working up from the end. `before` holds each block's text before cleaning. */
function withoutEmptySections(blocks: Block[], before: string[]): Block[] {
  const kept: Block[] = [];
  let hasLostText = false; // since the next kept heading
  let nextLevel = 0; // level of the next kept heading, or 7 when text comes first
  for (let i = blocks.length - 1; i >= 0; i--) {
    const { kind, text } = blocks[i];
    if (!text && before[i]) {
      hasLostText = true;
      continue;
    }
    if (kind === "heading") {
      const isEmpty = hasLostText && levelOf(text) >= nextLevel;
      if (isEmpty) continue;
      nextLevel = levelOf(text);
      hasLostText = false;
    } else if (kind !== "blank") {
      nextLevel = 7;
    }
    kept.unshift(blocks[i]);
  }
  return kept;
}

/** An article body without its GMP sections, table columns and rows, list items, questions and sentences. */
export function markdownWithoutGmp(markdown: string): string {
  if (!mentionsGmp(markdown)) return markdown;
  const blocks = blocksOf(markdown);
  const before = blocks.map((block) => block.text);
  let droppedLevel = 0; // heading level of the section being dropped
  let dependents: Block["kind"][] = []; // block kinds that go with the paragraph just dropped

  for (const block of blocks) {
    const { kind, text } = block;
    if (kind === "blank") continue;
    if (kind === "heading") {
      dependents = [];
      const isInDroppedSection = droppedLevel > 0 && levelOf(text) > droppedLevel;
      block.text = isInDroppedSection ? "" : withoutHeadingPart(text);
      if (!isInDroppedSection) droppedLevel = block.text ? 0 : levelOf(text);
    } else if (droppedLevel || dependents.includes(kind)) {
      block.text = "";
      if (kind === "text") dependents = [];
    } else if (kind === "table") {
      block.text = withoutTableParts(text);
      dependents = [];
    } else {
      block.text = withoutTextParts(text);
      dependents = block.text ? [] : (dependentsOf(text) ?? dependents);
    }
  }
  return withoutEmptySections(blocks, before).map((block) => block.text).join("\n").replace(/\n{3,}/g, "\n\n").trim();
}
