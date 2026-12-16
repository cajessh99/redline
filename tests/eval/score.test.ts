// Scoring rules for npm run eval, checked on the real gold set with hand-built outcomes. No model.
import { describe, expect, it } from "vitest";
import { PRODUCT_RED_LINES } from "../../lib/red-lines/defaults.ts";
import { IN_SCOPE_GOLD_TYPES, inScopeGoldTypes } from "../../eval/config.ts";
import { GOLD_CLAUSE_TYPES, loadGoldSet } from "../../eval/gold-set.ts";
import {
  formatCount,
  quotesFromResponse,
  scoreRun,
  shownFlagsFrom,
  type DocumentOutcome,
  type ReturnedQuote,
  type ShownFlag,
} from "../../eval/score.ts";

const gold = loadGoldSet();
const doc = (id: string) => gold.find((d) => d.id === id)!;
const planted = (id: string, pid: string) => doc(id).planted.find((p) => p.id === pid)!;

/** A shown flag quoting exactly the planted sentence. */
function flagOn(id: string, pid: string, redLineId: string) {
  const p = planted(id, pid);
  return { redLineId, tier: "Severe", sourceSentence: p.normalisedSentence, offset: p.start };
}

function ok(flags: ShownFlag[], returned: ReturnedQuote[] = []): DocumentOutcome {
  return { ok: true, flags, returned, seconds: 1 };
}

describe("shownFlagsFrom", () => {
  it("keeps each shown flag's statement and counter-offer, so a run can be read for T7", () => {
    const shown = shownFlagsFrom([
      {
        redLineId: "uncapped-indemnity",
        redLineTitle: "Uncapped indemnity",
        tier: "Severe",
        statement: "You pay for every claim, with no limit.",
        sourceSentence: "You will indemnify the Company against all claims.",
        offset: 120,
        counterOffer: "You will indemnify the Company against claims caused by your breach, up to the fees paid.",
      },
    ]);
    expect(shown).toEqual([
      {
        redLineId: "uncapped-indemnity",
        tier: "Severe",
        sourceSentence: "You will indemnify the Company against all claims.",
        offset: 120,
        statement: "You pay for every claim, with no limit.",
        counterOffer: "You will indemnify the Company against claims caused by your breach, up to the fees paid.",
      },
    ]);
  });

  it("carries the statement and counter-offer through scoring into score.flags", () => {
    const p = planted("offer-letter", "P-04");
    const flag = { ...flagOn("offer-letter", "P-04", "uncapped-indemnity"), statement: "S.", counterOffer: "C." };
    const score = scoreRun([doc("offer-letter")], new Map([["offer-letter", ok([flag])]]));
    expect(score.flags[0]).toMatchObject({ statement: "S.", counterOffer: "C.", matchedPlanted: [p.id] });
  });
});

describe("scoreRun", () => {
  it("counts a planted clause as found when a flag overlaps it, and reports the type separately", () => {
    const p = planted("offer-letter", "P-02");
    // A quote that is only the first half of the planted sentence still overlaps it.
    const half = p.normalisedSentence.slice(0, 40);
    const outcomes = new Map<string, DocumentOutcome>([
      [
        "offer-letter",
        ok([
          { redLineId: "uncapped-indemnity", tier: "Severe", sourceSentence: half, offset: p.start },
          flagOn("offer-letter", "P-04", "uncapped-indemnity"),
        ]),
      ],
    ]);
    const score = scoreRun([doc("offer-letter")], outcomes);
    // In scope here: P-02, P-03 (non-compete) and P-04 (indemnification).
    expect(score.recall).toEqual({ count: 2, of: 3 });
    expect(score.rightTypeAmongFound).toEqual({ count: 1, of: 2 });
    expect(score.recallByType["non-compete"]).toEqual({ count: 1, of: 2 });
    expect(score.recallByType.indemnification).toEqual({ count: 1, of: 1 });
  });

  it("never counts an out-of-scope planted clause as a miss", () => {
    const score = scoreRun([doc("offer-letter")], new Map([["offer-letter", ok([])]]));
    expect(score.recall.of).toBe(3);
    expect(score.outOfScope.planted).toBe(2);
    expect(score.outOfScope.types).toEqual(expect.arrayContaining(["unilateral-modification", "arbitration-and-class-action-waiver"]));
  });

  it("brings every gold type into scope when all eleven red lines are switched on", () => {
    expect(IN_SCOPE_GOLD_TYPES).toEqual(["non-compete", "indemnification"]);
    const all = inScopeGoldTypes(PRODUCT_RED_LINES.map((r) => r.id));
    expect([...all].sort()).toEqual([...GOLD_CLAUSE_TYPES].sort());
    const score = scoreRun([doc("offer-letter")], new Map([["offer-letter", ok([])]]), all);
    expect(score.recall.of).toBe(5);
    expect(score.outOfScope).toEqual({ types: [], planted: 0, overlappedAnyway: 0 });
  });

  it("leaves a document whose model call failed out of every denominator", () => {
    const outcomes = new Map<string, DocumentOutcome>([
      ["offer-letter", { ok: false, error: "model_failed: timeout", seconds: 120 }],
      ["clean-document", ok([])],
    ]);
    const score = scoreRun([doc("offer-letter"), doc("clean-document")], outcomes);
    expect(score.documents).toEqual({ total: 2, scored: 1, failed: [{ id: "offer-letter", error: "model_failed: timeout" }] });
    expect(score.recall).toEqual({ count: 0, of: 0 });
    expect(score.groundedness).toEqual({ count: 0, of: 0 });
    expect(formatCount(score.recall)).toBe("0/0 (n/a)");
  });

  it("measures groundedness over every returned quote, including the ones the pipeline drops", () => {
    const p = planted("storage-unit-rental", "P-05");
    const outcomes = new Map<string, DocumentOutcome>([
      [
        "storage-unit-rental",
        ok([flagOn("storage-unit-rental", "P-05", "uncapped-indemnity")], [
          { pass: "first", redLineId: "uncapped-indemnity", sourceSentence: p.normalisedSentence.replace("Occupant", "occupant") },
          { pass: "regeneration", redLineId: "uncapped-indemnity", sourceSentence: p.normalisedSentence },
        ]),
      ],
    ]);
    const score = scoreRun([doc("storage-unit-rental")], outcomes);
    expect(score.groundedness).toEqual({ count: 1, of: 2 });
    expect(score.groundednessByPass).toEqual({ first: { count: 0, of: 1 }, regeneration: { count: 1, of: 1 } });
    expect(formatCount(score.groundedness)).toBe("1/2 (50.0%)");
  });

  it("counts every flag on a clean document", () => {
    const clean = doc("clean-document");
    const sentence = clean.text.split("\n\n")[2];
    const outcomes = new Map<string, DocumentOutcome>([
      ["clean-document", ok([{ redLineId: "termination-without-pay", tier: "Minor", sourceSentence: sentence, offset: clean.text.indexOf(sentence) }])],
    ]);
    expect(scoreRun([clean], outcomes).cleanDocuments).toEqual({ documents: 1, flags: 1, byDocument: { "clean-document": 1 } });
  });

  it("splits recall by the characters in the raw planted sentence", () => {
    const score = scoreRun(gold, new Map(gold.map((d) => [d.id, ok([])])));
    const { withAny, withNone } = score.recallByCharClass;
    expect(withAny.of + withNone.of).toBe(score.recall.of);
    // adhesion-contract P-06 (indemnification) carries the ﬁ ligature.
    expect(planted("adhesion-contract", "P-06").charClasses).toContain("ligature");
  });
});

describe("quotesFromResponse", () => {
  it("reads quotes from both response shapes analyse() asks for", () => {
    expect(
      quotesFromResponse("redline_analysis", {
        redLines: [{ redLineId: "non-compete", matches: [{ sourceSentence: "A." }], addressingSentence: null }],
      }),
    ).toEqual([{ pass: "first", redLineId: "non-compete", sourceSentence: "A." }]);
    expect(
      quotesFromResponse("redline_regeneration", { corrections: [{ failureId: "non-compete#1", matches: [{ sourceSentence: "B." }] }] }),
    ).toEqual([{ pass: "regeneration", redLineId: "non-compete", sourceSentence: "B." }]);
    expect(quotesFromResponse("redline_analysis", "nonsense")).toEqual([]);
  });
});
