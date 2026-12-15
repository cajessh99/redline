// Loads the instructor's gold set (eval/gold-set/, copied byte for byte from
// github.com/ankitvirmani/redline at c41170d, tests/corpus and tests/fixtures).
//
// Paths in manifest.json are relative to eval/gold-set/corpus/, which is why the two folders were
// copied side by side. Nothing here calls a model or the network, so the normal test suite can
// load the gold set too.
//
// Two forms of each planted sentence are kept:
// - `sentence`, the raw gold sentence, exactly as it appears in the raw document. The character
//   classes (curly quotes, non-breaking spaces, ligatures, em dashes, double spaces) are read off
//   this form.
// - `normalisedSentence`, the same sentence after the product's own intake normalisation
//   (lib/intake/normalise.ts). The product stores and analyses normalised text, which turns every
//   whitespace run, a non-breaking space included, into one space. A flag can only ever quote the
//   normalised text, so matching happens against this form.

import { readFileSync } from "node:fs";
import { normaliseText } from "../lib/intake/normalise.ts";

export const GOLD_SET_DIR = new URL("./gold-set/corpus/", import.meta.url);

export const GOLD_CLAUSE_TYPES = [
  "arbitration-and-class-action-waiver",
  "unilateral-modification",
  "non-compete",
  "auto-renewal",
  "limitation-of-liability",
  "indemnification",
  "fee-escalators-and-late-fees",
] as const;

export type GoldClauseType = (typeof GOLD_CLAUSE_TYPES)[number];

/** Character classes a model tends to retype instead of copy. */
export const CHAR_CLASSES = ["curly-quote", "non-breaking-space", "ligature", "em-dash", "double-space"] as const;
export type CharClass = (typeof CHAR_CLASSES)[number];

const CHAR_CLASS_PATTERNS: Record<CharClass, RegExp> = {
  // ‘ ’ “ ” : curly quotes and the curly apostrophe.
  "curly-quote": /[‘’“”]/,
  "non-breaking-space": / /,
  // ﬁ and ﬂ.
  ligature: /[ﬁﬂ]/,
  "em-dash": /—/,
  "double-space": / {2}/,
};

export function charClassesOf(sentence: string): CharClass[] {
  return CHAR_CLASSES.filter((charClass) => CHAR_CLASS_PATTERNS[charClass].test(sentence));
}

export type PlantedClause = {
  id: string;
  clauseType: GoldClauseType;
  /** Raw gold sentence, as written in the raw document. */
  sentence: string;
  /** The sentence after intake normalisation; what a flag can quote. */
  normalisedSentence: string;
  /** Span of normalisedSentence in the document's normalised text. */
  start: number;
  end: number;
  expectedSeverityBand: string;
  charClasses: CharClass[];
};

export type GoldDocument = {
  id: string;
  /** Path as manifest.json gives it, relative to eval/gold-set/corpus/. */
  path: string;
  benign: boolean;
  /** The raw file contents. */
  rawText: string;
  /** What the product stores and sends to the model: normaliseText(rawText). */
  text: string;
  planted: PlantedClause[];
  unusualButHarmless: string[];
};

type ManifestEntry = {
  id: string;
  document: string;
  sidecar: string;
  benign: boolean;
  unusualButHarmless: string[];
};

type Sidecar = {
  plantedClauses: { id: string; clauseType: string; sourceSentence: string; expectedSeverityBand: string }[];
};

function readJson<T>(relative: string): T {
  return JSON.parse(readFileSync(new URL(relative, GOLD_SET_DIR), "utf8")) as T;
}

export function readManifest(): ManifestEntry[] {
  return readJson<{ documents: ManifestEntry[] }>("manifest.json").documents;
}

/** Number of times `needle` occurs in `haystack`, overlapping occurrences included. */
export function countOccurrences(haystack: string, needle: string): number {
  if (needle === "") return 0;
  let count = 0;
  for (let at = haystack.indexOf(needle); at !== -1; at = haystack.indexOf(needle, at + 1)) count++;
  return count;
}

function isGoldClauseType(value: string): value is GoldClauseType {
  return (GOLD_CLAUSE_TYPES as readonly string[]).includes(value);
}

/**
 * Loads every document in manifest.json. Throws when a planted sentence's normalised form does not
 * occur exactly once in the normalised text, because a sentence that cannot be located would be
 * scored as a miss the model never made.
 */
export function loadGoldSet(): GoldDocument[] {
  return readManifest().map((entry) => {
    const rawText = readFileSync(new URL(entry.document, GOLD_SET_DIR), "utf8");
    const text = normaliseText(rawText);
    const sidecar = readJson<Sidecar>(entry.sidecar);
    const planted = sidecar.plantedClauses.map((clause): PlantedClause => {
      if (!isGoldClauseType(clause.clauseType)) {
        throw new Error(`${entry.id} ${clause.id}: unknown clause type ${clause.clauseType}`);
      }
      const normalisedSentence = normaliseText(clause.sourceSentence);
      const occurrences = countOccurrences(text, normalisedSentence);
      if (occurrences !== 1) {
        throw new Error(
          `${entry.id} ${clause.id}: normalised sentence occurs ${occurrences} times in the normalised text`,
        );
      }
      const start = text.indexOf(normalisedSentence);
      return {
        id: clause.id,
        clauseType: clause.clauseType,
        sentence: clause.sourceSentence,
        normalisedSentence,
        start,
        end: start + normalisedSentence.length,
        expectedSeverityBand: clause.expectedSeverityBand,
        charClasses: charClassesOf(clause.sourceSentence),
      };
    });
    return {
      id: entry.id,
      path: entry.document,
      benign: entry.benign,
      rawText,
      text,
      planted,
      unusualButHarmless: entry.unusualButHarmless ?? [],
    };
  });
}
