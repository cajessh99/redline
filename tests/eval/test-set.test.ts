import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { AnalysisResult } from "../../lib/analysis/analyse.ts";
import type { ModelClient } from "../../lib/analysis/model.ts";
import { PRODUCT_RED_LINES, type Tier } from "../../lib/red-lines/defaults.ts";
import { answerKeyNote, flagKey, parseCsv, parseMarks, renderTestReport, scoreTestRun, type TestDocument } from "../../eval/test-set.ts";
import { runAll, updateReview } from "../../scripts/test-set.ts";

const RENEWS = "The plan renews unless “you” cancel.";
const FEE = "Late payment costs $5.";
const documents: TestDocument[] = [
  { id: "a", category: "Terms", party: "you", text: `${RENEWS} ${FEE}` },
  { id: "b", category: "Leases", party: "Tenant", text: "Rent is due monthly." },
];
const HEADER = "contract,sentence_no,offset,section,sentence,red_line,tier,note";
const MARKS = `\uFEFF${HEADER}\r\n"a","1","0","","${RENEWS}","auto-renewal","moderate",""\r\n"a","2","${RENEWS.length + 1}","","${FEE}","late-fees","blank",""\r\n"b","1","0","","Rent is due monthly.","","",""\r\n`;

const flag = (redLineId: string, sourceSentence: string, offset: number, tier: Tier) => ({
  redLineId, redLineTitle: "", tier, statement: "", sourceSentence, offset, counterOffer: "",
});
const result = (...flags: ReturnType<typeof flag>[]): AnalysisResult => ({
  ok: true,
  flags,
  receipt: PRODUCT_RED_LINES.filter((r) => !flags.some((f) => f.redLineId === r.id)).map((r) => ({ redLineId: r.id, redLineTitle: "", kind: "not_mentioned" })),
  checkedRedLineIds: [],
  diagnostics: {} as never,
});

describe("marks", () => {
  it("reads marked rows and skips the rest, from commas or semicolons", () => {
    const marks = parseMarks(MARKS, documents);
    expect(marks.map((m) => [m.redLineId, m.tier])).toEqual([["auto-renewal", "Moderate"], ["late-fees", "blank"]]);
    expect(parseMarks(MARKS.replaceAll('","', '";"').replace(HEADER, HEADER.replaceAll(",", ";")), documents)).toEqual(marks);
  });

  it("names a wrong id, a wrong tier, and a sentence damaged by a non-UTF-8 save", () => {
    expect(() => parseMarks(MARKS.replace("auto-renewal", "renewal"), documents)).toThrow('a sentence 1: "renewal" is not a red line id');
    expect(() => parseMarks(MARKS.replace("moderate", "bad"), documents)).toThrow('tier "bad"');
    expect(() => parseMarks(MARKS.replace("“", "?"), documents)).toThrow("saved as CSV UTF-8");
  });
});

it("says how much of the answer key an AI drafted and the owner confirmed", () => {
  expect(answerKeyNote(parseMarks(MARKS, documents))).toBeNull();
  const drafted = MARKS.replace(HEADER, `${HEADER},confirmed`)
    .replace('"moderate",""', '"moderate","AI draft: renews","y"')
    .replace('"blank",""', '"blank","AI draft (check this one): fee",""');
  expect(answerKeyNote(parseMarks(drafted, documents))).toContain("drafted 2 of the 2 marks these scores are measured against. The owner has confirmed 1 of those 2");
});

describe("scoreTestRun", () => {
  const marks = parseMarks(MARKS, documents);
  const wrong = flag("arbitration", "Rent is due monthly.", 0, "Minor");
  const outcomes = { a: result(flag("auto-renewal", RENEWS, 0, "Minor")), b: result(wrong) };

  it("counts matches, misses, tiers, clean contracts and receipt misses", () => {
    const key = flagKey({ document: "b", redLineId: "arbitration", offset: 0, sentence: wrong.sourceSentence });
    const score = scoreTestRun(documents, marks, outcomes, new Map([[key, false]]));
    expect(score).toMatchObject({
      verbatim: { count: 2, of: 2 },
      precision: { count: 1, of: 2 },
      recall: { count: 1, of: 2 },
      severeRecall: { count: 0, of: 0 },
      tierAgreement: { count: 0, of: 1 },
      cleanContracts: 1,
      flagsOnClean: 1,
      receiptMisses: { count: 1, of: 20 },
      unreviewed: 0,
    });
    expect(score.missed.map((m) => m.redLineId)).toEqual(["late-fees"]);
  });

  it("leaves an unanswered flag out of precision and says the report is not final", () => {
    const score = scoreTestRun(documents, marks, outcomes, new Map());
    expect(score.precision).toEqual({ count: 1, of: 1 });
    expect(score.unreviewed).toBe(1);
    const header = { startedAt: "", model: "", commit: "", side: "reader", marksSha256: "", marksChanged: true, answerKey: null, edited: [] };
    expect(renderTestReport(header, [score])).toMatch(/not blind[\s\S]*Not final:\*\* 1 flag/);
  });

  it("does not count a red line on the wrong sentence as a match", () => {
    const score = scoreTestRun(documents, marks, { a: result(flag("late-fees", RENEWS, 0, "Moderate")), b: result() }, new Map());
    expect(score.recall.count).toBe(0);
  });

  it("leaves a failed contract out instead of counting misses", () => {
    const failed: AnalysisResult = { ok: false, error: { kind: "model_failed", message: "down" } };
    const score = scoreTestRun(documents, marks, { a: failed, b: result() }, new Map());
    expect(score.failed).toEqual(["a"]);
    expect(score.recall.of).toBe(0);
  });
});

it("runs through the real analysis, retries a failed call, and logs it", async () => {
  let calls = 0;
  const model: ModelClient = {
    async completeJson() {
      if (++calls === 1) return "not the right shape";
      return { redLines: PRODUCT_RED_LINES.map((r) => ({ redLineId: r.id, matches: [], addressingSentence: null })) };
    },
  };
  let saved: [number, string[]] = [0, []];
  await runAll(documents, model, (runs, retries) => (saved = [runs.length, [...retries]]), () => {}, 2);
  expect(saved[0]).toBe(2);
  expect(saved[1]).toHaveLength(1);
  expect(calls).toBe(5);
});

it("keeps the owner's answers when the review file is written again", () => {
  const file = join(mkdtempSync(join(tmpdir(), "review-")), "review.csv");
  const runs = [{ a: result(flag("arbitration", FEE, RENEWS.length + 1, "Severe")) }];
  expect(updateReview(file, runs, []).size).toBe(0);
  expect(readFileSync(file, "utf8")).not.toContain("Severe");
  writeFileSync(file, readFileSync(file, "utf8").replace(/""\r\n$/, '"n"\r\n'));
  expect([...updateReview(file, runs, []).values()]).toEqual([false]);
  expect(parseCsv(readFileSync(file, "utf8"))[0].agree).toBe("n");
});
