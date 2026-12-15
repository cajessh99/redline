// References inside a flagged sentence (ticket 16). When a flag's source sentence names another
// part of the contract ("Section 5") or a document outside it ("Exhibit B", "the Restricted List"),
// the flag carries an alert that sends the reader there. Finding and resolving a reference is done
// here, in code, the same way every time: no model call and no judgment. An alert never adds,
// removes or changes a flag, and never says what the referenced part costs the reader.
//
// Pure: no DOM, no React. Every alert is derived from the stored text and the stored flag each time
// a result is shown, and anything it quotes is checked verbatim against the stored text (ADR-0001).

import type { Flag } from "./analyse.ts";
import { isVerbatimAt } from "./stored.ts";

type Located = {
  /** The reference as it appears in the flagged sentence, e.g. "Sections 4 and 5" or "Exhibit B". */
  text: string;
  /** Where `text` starts in the flagged sentence. */
  index: number;
  /** What the alert calls it: "Section 5", "Exhibit B", "the Restricted List". */
  label: string;
};

export type SectionReference = Located & { kind: "section"; number: string };
export type DocumentReference = Located & { kind: "document"; name: string };
export type Reference = SectionReference | DocumentReference;

export type Resolution =
  | {
      status: "resolved";
      /** The heading as it appears in the stored text: its paragraph, or the start of it when the paragraph runs on. */
      heading: string;
      headingOffset: number;
      /** Where the section ends: the start of the next heading that is not a subsection, or the end of the text. */
      sectionEnd: number;
    }
  /** No heading in the stored text matches. */
  | { status: "missing" }
  /** More than one heading matches. Never guessed. */
  | { status: "ambiguous" };

export type ReferenceAlert = { reference: Reference; resolution: Resolution };

// A section number: "5", "5.2", "12.3.1". A full stop must be followed by a digit to belong to it.
const NUM = String.raw`\d+(?:\.\d+)*`;
const NUM_RE = new RegExp(NUM, "g");

// "Section 5", "Sections 4 and 5", "clauses 3, 4 or 7", "paragraph 5.2", in any letter case.
const SECTION_WORDS = new RegExp(
  String.raw`\b(section|clause|paragraph)s?\s+(${NUM}(?:(?:\s*,\s*|\s*,?\s+(?:and|or|to|through)\s+)${NUM})*)(?![\d.]*\d)`,
  "gi",
);

// A dotted number on its own: "5.2", "12.3.1". Not money ("$5.50"), a percentage ("2.5%"), or part
// of a longer token.
const DOTTED = /(?<![\w$£€.,])\d+(?:\.\d+)+(?![\w%]|\.\d)/g;

// "Exhibit B", "Schedule 1", "Appendix A", "Annex 2". The keyword is capitalised and the identifier
// is a number or capital letters, so "schedule a call" is not a reference.
const LETTERED = /\b(Exhibit|EXHIBIT|Schedule|SCHEDULE|Appendix|APPENDIX|Annex|ANNEX)\s+(\d+|[A-Z]{1,4}\b)/g;

// A capitalised name ending in List, Handbook, Policy or Rules: "the Restricted List",
// "the Programme Handbook", "the Club Rules".
const NAMED = /(?:[A-Z][\p{L}\p{N}’'&-]*\s+)+(?:List|LIST|Handbook|HANDBOOK|Policy|POLICY|Rules|RULES)(?![\p{L}\p{N}])/gu;

// Capitalised words that start a sentence or a name without being part of it.
const LEADING = new Set(["The", "THE", "This", "THIS", "That", "Any", "ANY", "Each", "Our", "Your", "Its", "A", "An"]);

function capitalised(word: string): string {
  return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
}

function overlaps(index: number, length: number, taken: ReadonlyArray<[number, number]>): boolean {
  return taken.some(([start, end]) => index < end && index + length > start);
}

/**
 * Every reference `sentence` makes, in the order it makes them, each once. A section is the same
 * reference however it is named ("Section 5", "clause 5"), so it is listed at its first mention.
 */
export function findReferences(sentence: string): Reference[] {
  const found: Reference[] = [];
  const taken: Array<[number, number]> = [];

  for (const match of sentence.matchAll(SECTION_WORDS)) {
    const word = capitalised(match[1]);
    taken.push([match.index, match.index + match[0].length]);
    for (const number of match[2].match(NUM_RE) ?? []) {
      found.push({ kind: "section", number, label: `${word} ${number}`, text: match[0], index: match.index });
    }
  }

  for (const match of sentence.matchAll(DOTTED)) {
    if (overlaps(match.index, match[0].length, taken)) continue;
    taken.push([match.index, match.index + match[0].length]);
    found.push({ kind: "section", number: match[0], label: `Section ${match[0]}`, text: match[0], index: match.index });
  }

  for (const match of sentence.matchAll(LETTERED)) {
    if (overlaps(match.index, match[0].length, taken)) continue;
    taken.push([match.index, match.index + match[0].length]);
    const name = `${capitalised(match[1])} ${match[2]}`;
    found.push({ kind: "document", name, label: name, text: match[0], index: match.index });
  }

  for (const match of sentence.matchAll(NAMED)) {
    let text = match[0];
    let index = match.index;
    // Drop sentence-start words such as "The" that are capitalised without being part of the name.
    const words = text.split(/(\s+)/);
    while (words.length > 3 && LEADING.has(words[0])) {
      index += words[0].length + words[1].length;
      words.splice(0, 2);
    }
    text = words.join("");
    if (words.length < 3) continue; // a name needs a word before "List", "Policy" and so on
    if (overlaps(index, text.length, taken)) continue;
    taken.push([index, index + text.length]);
    const name = text.replace(/\s+/g, " ");
    found.push({ kind: "document", name, label: `the ${name}`, text, index });
  }

  found.sort((a, b) => a.index - b.index);
  const seen = new Set<string>();
  return found.filter((reference) => {
    const key = reference.kind === "section" ? `section:${reference.number}` : `document:${reference.name.toLowerCase()}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

type Paragraph = { text: string; start: number };

function paragraphsOf(storedText: string): Paragraph[] {
  const result: Paragraph[] = [];
  let start = 0;
  for (const text of storedText.split("\n\n")) {
    result.push({ text, start });
    start += text.length + 2;
  }
  return result;
}

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// A heading starts with the number, or with "Section" and the number, then a full stop that does
// not lead into a subsection number, a space, or the end of the paragraph.
const HEADING_END = String.raw`(?:\.(?!\d)|\s|$)`;
const ANY_HEADING = new RegExp(String.raw`^(?:section\s+)?(${NUM})${HEADING_END}`, "i");

function sectionHeading(number: string): RegExp {
  return new RegExp(String.raw`^(?:section\s+)?${escapeRegExp(number)}${HEADING_END}`, "i");
}

function documentHeading(name: string): RegExp {
  return new RegExp(String.raw`^${escapeRegExp(name).replace(/ /g, String.raw`\s+`)}(?![\p{L}\p{N}])`, "iu");
}

const HEADING_MAX = 120;

/** The heading as quoted: the whole paragraph when it is short, otherwise its first sentence or first 120 characters. */
function headingText(paragraph: string, prefixLength: number): string {
  if (paragraph.length <= HEADING_MAX) return paragraph;
  const stop = paragraph.indexOf(". ", prefixLength + 1);
  if (stop !== -1 && stop + 1 <= HEADING_MAX) return paragraph.slice(0, stop + 1);
  const space = paragraph.lastIndexOf(" ", HEADING_MAX);
  return paragraph.slice(0, space > prefixLength ? space : HEADING_MAX);
}

/**
 * Where `reference` points in the stored text. Resolved when exactly one paragraph is a heading for
 * it; missing when none is; ambiguous when more than one is, which is never guessed.
 */
export function resolveReference(storedText: string, reference: Reference): Resolution {
  const paragraphs = paragraphsOf(storedText);
  const pattern = reference.kind === "section" ? sectionHeading(reference.number) : documentHeading(reference.name);
  const matches = paragraphs.flatMap((paragraph, i) => {
    const match = pattern.exec(paragraph.text);
    return match ? [{ i, prefixLength: match[0].length }] : [];
  });
  if (matches.length === 0) return { status: "missing" };
  if (matches.length > 1) return { status: "ambiguous" };

  const { i, prefixLength } = matches[0];
  const heading = paragraphs[i];
  let sectionEnd = storedText.length;
  if (reference.kind === "section") {
    for (const next of paragraphs.slice(i + 1)) {
      const number = ANY_HEADING.exec(next.text)?.[1];
      if (number && !number.startsWith(`${reference.number}.`)) {
        sectionEnd = next.start - 2;
        break;
      }
    }
  }
  return { status: "resolved", heading: headingText(heading.text, prefixLength), headingOffset: heading.start, sectionEnd };
}

/**
 * True when everything the alert quotes is verbatim in the stored text: the reference where the
 * flag's sentence says it, and a resolved heading where it says it is.
 */
export function isAlertVerbatim(storedText: string, flag: Pick<Flag, "sourceSentence" | "offset">, alert: ReferenceAlert): boolean {
  const { reference, resolution } = alert;
  if (!isVerbatimAt(storedText, flag.sourceSentence, flag.offset)) return false;
  if (reference.index < 0 || reference.index + reference.text.length > flag.sourceSentence.length) return false;
  if (!isVerbatimAt(storedText, reference.text, flag.offset + reference.index)) return false;
  return resolution.status !== "resolved" || isVerbatimAt(storedText, resolution.heading, resolution.headingOffset);
}

/** The alerts for one flag, one per distinct reference in its source sentence, each checked verbatim. */
export function referenceAlerts(storedText: string, flag: Pick<Flag, "sourceSentence" | "offset">): ReferenceAlert[] {
  if (!isVerbatimAt(storedText, flag.sourceSentence, flag.offset)) return [];
  return findReferences(flag.sourceSentence)
    .map((reference) => ({ reference, resolution: resolveReference(storedText, reference) }))
    .filter((alert) => isAlertVerbatim(storedText, flag, alert));
}
