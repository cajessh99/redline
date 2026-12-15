// The gold set's own rule, checked on every commit with no model and no network: every sentence it
// names appears exactly once in its document, character for character. A sentence that drifted
// (an end-of-line conversion, a retyped curly quote) would make npm run eval report a miss the
// model never made.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { countOccurrences, GOLD_SET_DIR, loadGoldSet, readManifest } from "../../eval/gold-set.ts";
import { PARTY_BY_DOCUMENT } from "../../eval/config.ts";

type Sidecar = {
  plantedClauses: { id: string; sourceSentence: string; exit: { sourceSentence: string } | null }[];
};
type Questions = { grounded: { question: string; expectedSourceSentence: string }[] };

const read = (relative: string) => readFileSync(new URL(relative, GOLD_SET_DIR), "utf8");

/** Every sentence the gold set names for one manifest entry, labelled for the failure message. */
function namedSentences(entry: ReturnType<typeof readManifest>[number]): [string, string][] {
  const sidecar = JSON.parse(read(entry.sidecar)) as Sidecar;
  const named: [string, string][] = [];
  for (const clause of sidecar.plantedClauses) {
    named.push([`${clause.id} sourceSentence`, clause.sourceSentence]);
    if (clause.exit) named.push([`${clause.id} exit.sourceSentence`, clause.exit.sourceSentence]);
  }
  entry.unusualButHarmless.forEach((sentence, i) => named.push([`unusualButHarmless[${i}]`, sentence]));
  const questionsPath = (entry as { questions?: string }).questions;
  if (questionsPath) {
    const questions = JSON.parse(read(questionsPath)) as Questions;
    questions.grounded.forEach((q, i) => named.push([`grounded[${i}] expectedSourceSentence`, q.expectedSourceSentence]));
  }
  return named;
}

const manifest = readManifest();

describe("eval gold set", () => {
  it("has the nine documents and forty planted clauses its README describes", () => {
    const gold = loadGoldSet();
    expect(gold).toHaveLength(9);
    expect(gold.flatMap((doc) => doc.planted)).toHaveLength(40);
    expect(gold.filter((doc) => doc.benign).map((doc) => doc.id)).toEqual([
      "clean-document",
      "library-volunteer-agreement",
      "swim-lesson-registration",
    ]);
  });

  for (const entry of manifest) {
    it(`${entry.id}: every named sentence appears exactly once in the raw document`, () => {
      const text = read(entry.document);
      const named = namedSentences(entry);
      expect(named.length > 0 || entry.benign).toBe(true);
      for (const [label, sentence] of named) {
        expect({ label, occurrences: countOccurrences(text, sentence) }).toEqual({ label, occurrences: 1 });
      }
    });
  }

  it("every planted sentence, normalised the way intake normalises, appears exactly once in the normalised text", () => {
    // loadGoldSet throws when one does not; the spans it returns must also cut the sentence back out.
    for (const doc of loadGoldSet()) {
      for (const p of doc.planted) {
        expect(doc.text.slice(p.start, p.end)).toBe(p.normalisedSentence);
      }
    }
  });

  it("was copied byte for byte: LF line endings and the special characters are still there", () => {
    const all = manifest.map((entry) => read(entry.document)).join("");
    expect(all.includes("\r")).toBe(false);
    for (const ch of ["’", "“", " ", "ﬁ", "—", "  "]) {
      expect({ ch, present: all.includes(ch) }).toEqual({ ch, present: true });
    }
  });

  it("names a party for every document, since the product never infers one", () => {
    for (const entry of manifest) expect(PARTY_BY_DOCUMENT[entry.id]).toBeTruthy();
  });
});
