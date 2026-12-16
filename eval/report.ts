// Turns a scored run into the plain-text record saved under eval-runs/. Pure.

import { RED_LINE_TO_GOLD_TYPE } from "./config.ts";
import { CHAR_CLASSES } from "./gold-set.ts";
import { formatCount, type EvalScore } from "./score.ts";
import type { CharClass } from "./gold-set.ts";

const CHAR_CLASS_LABELS: Record<CharClass, string> = {
  "curly-quote": "curly quote or apostrophe (‘ ’ “ ”)",
  "non-breaking-space": "non-breaking space (U+00A0)",
  ligature: "fi or fl ligature (ﬁ ﬂ)",
  "em-dash": "em dash (—)",
  "double-space": "two spaces in a row",
};

export type RunHeader = {
  startedAt: string;
  model: string;
  goldSet: string;
  /**
   * "defaults": the first five product red lines (the defaults before CONTEXT.md D18; the name is
   * kept so older runs still read). "all": all eleven, what a reader gets by default since D18.
   */
  redLineSet: "defaults" | "all";
  redLineIds: string[];
  parties: Record<string, string>;
  seconds: Record<string, number>;
};

export function renderReport(header: RunHeader, score: EvalScore): string {
  const lines: string[] = [];
  const push = (...more: string[]) => lines.push(...more);
  const { documents } = score;

  push(
    `Redline eval run, started ${header.startedAt}`,
    `Model: ${header.model}`,
    `Gold set: ${header.goldSet}`,
    header.redLineSet === "all"
      ? `Red lines checked: ALL ELEVEN, what a reader gets by default (the headline run): ${header.redLineIds.join(", ")}`
      : `Red lines checked: the first five only, kept to compare with runs before 2026-12-16: ${header.redLineIds.join(", ")}`,
    "",
    "A model wrote the gold set. These numbers are an upper bound for this product on these",
    "documents, not a promise to a reader. See eval/README.md.",
    "",
    `Documents: ${documents.total} in the manifest, ${documents.scored} scored, ${documents.failed.length} left out because the model call failed.`,
  );
  for (const failure of documents.failed) push(`  left out: ${failure.id}: ${failure.error}`);
  push(
    "",
    "RECALL (in-scope planted clauses a shown flag's quote overlaps)",
    `  Recall: ${formatCount(score.recall)}`,
    `  Of those found, the flag named the right type: ${formatCount(score.rightTypeAmongFound)}`,
  );
  for (const [type, c] of Object.entries(score.recallByType)) push(`  ${type}: ${formatCount(c)}`);
  push(
    "",
    `  Out of scope, never counted as misses: ${score.outOfScope.types.join(", ") || "(none)"}`,
    `    ${score.outOfScope.planted} planted clauses of those types; a shown flag overlapped ${score.outOfScope.overlappedAnyway} of them anyway.`,
    "",
    "RECALL SPLIT BY CHARACTERS IN THE PLANTED SENTENCE",
    "  Recall over the same in-scope planted clauses, split by whether the raw gold sentence contains",
    "  a character a model tends to retype instead of copy. A sentence can carry more than one class,",
    "  so the class rows can add up to more than the 'contains any' row.",
    `  contains any of the five: ${formatCount(score.recallByCharClass.withAny)}`,
    `  contains none of them:    ${formatCount(score.recallByCharClass.withNone)}`,
  );
  for (const charClass of CHAR_CLASSES) {
    push(`    ${CHAR_CLASS_LABELS[charClass].padEnd(44)} ${formatCount(score.recallByCharClass.byClass[charClass])}`);
  }
  push(
    "  Intake normalisation turns a non-breaking space or a double space into one space before the",
    "  model sees the text, so for those two classes the model never sees the character it is tested on.",
    "",
    "GROUNDEDNESS (quotes the model returned that occur in the document character for character)",
    `  All returned quotes: ${formatCount(score.groundedness)}`,
    `    first pass:   ${formatCount(score.groundednessByPass.first)}`,
    `    regeneration: ${formatCount(score.groundednessByPass.regeneration)}`,
    `  Shown flags verbatim at their offset (T1, should always be all): ${formatCount(score.shownFlagsVerbatim)}`,
    "",
    "CLEAN DOCUMENTS (flags shown on documents that should come back clean)",
    `  ${score.cleanDocuments.flags} flag(s) across ${score.cleanDocuments.documents} clean document(s)`,
  );
  for (const [id, n] of Object.entries(score.cleanDocuments.byDocument)) push(`    ${id}: ${n}`);
  const loaded = score.flagsOnLoadedDocuments;
  push(
    "",
    "OTHER FLAGS ON THE LOADED DOCUMENTS",
    `  ${loaded.total} flag(s): ${loaded.matchedPlanted} overlap a planted clause, ${loaded.unmatched} overlap none`,
    `  (${loaded.onUnusualButHarmless} on a sentence the manifest marks unusual but harmless).`,
    "  A flag that overlaps no planted clause is not counted against recall or groundedness. It can be",
    "  a real match the gold set does not plant, such as one of the three default red lines with no gold type.",
    "",
    "MAPPING (product red line -> gold type)",
  );
  for (const [redLine, type] of Object.entries(RED_LINE_TO_GOLD_TYPE)) {
    const on = header.redLineIds.includes(redLine) ? "on " : "off";
    push(`  [${on}] ${redLine.padEnd(24)} -> ${type ?? "(no gold type)"}`);
  }
  push(`  In scope: ${score.inScopeTypes.join(", ")}`, "", "PLANTED CLAUSES");
  for (const p of score.planted) {
    const status = !p.inScope ? "out of scope" : p.found ? (p.rightType ? "found, right type" : "found, wrong type") : "MISSED";
    const classes = p.charClasses.length ? ` [${p.charClasses.join(", ")}]` : "";
    push(`  ${p.document} ${p.id} ${p.clauseType}: ${status}${classes}`);
  }
  push("", "EVERY SHOWN FLAG");
  score.flags.forEach((flag, i) => {
    const match = flag.matchedPlanted.length
      ? `matched ${flag.matchedPlanted.join(", ")} (${flag.rightType ? "right type" : "wrong type"})`
      : "matched no planted clause";
    push(
      `${i + 1}. ${flag.document} | ${flag.redLineId} -> ${flag.goldType ?? "(no gold type)"} | ${flag.tier} | ${match}`,
      `   "${flag.sourceSentence}"`,
    );
  });
  const failedQuotes = score.quotes.filter((q) => !q.verbatim);
  push("", `RETURNED QUOTES THAT WERE NOT VERBATIM (${failedQuotes.length})`);
  for (const q of failedQuotes) push(`  ${q.document} | ${q.pass} | ${q.redLineId ?? "?"}`, `   "${q.sourceSentence}"`);
  push("", "SECONDS PER DOCUMENT");
  for (const [id, s] of Object.entries(header.seconds)) push(`  ${id}: ${s.toFixed(1)}`);
  return lines.join("\n") + "\n";
}
