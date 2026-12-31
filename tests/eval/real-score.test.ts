import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { OTHER_PARTY, loadContracts, type RealContract } from "../../eval/real-contracts/set.ts";
import { loadQuestions, questionProblem, scoreQuestions, type AskedQuestion } from "../../eval/real-contracts/questions.ts";
import { htmlToText, locate } from "../../eval/real-contracts/text.ts";
import { compareRuns, criteria, ownerCounts, scoreReal, type Judgements, type RealOutcome } from "../../eval/real-score.ts";
import type { ShownFlag } from "../../eval/score.ts";

const none = { flagsAgreed: 0, sameSeverity: 0, costBothSides: 0, answersRight: 0 };
const TEXT = "You indemnify us for everything.\n\nWe may change these terms at any time.\n\nNothing else.";
const flag = (redLineId: string, tier: string, sourceSentence: string): ShownFlag => ({
  redLineId, tier, sourceSentence, offset: TEXT.indexOf(sourceSentence),
});
const contract = (number: number, marks: RealContract["marks"]): RealContract => ({
  number, type: "Lease", name: "Test", party: "tenant", form: "", approxWords: 10, url: "https://example.com",
  chosenToBeClean: marks.length === 0, marks,
});
const contracts = [
  contract(1, [
    { redLine: "uncapped-indemnity", severity: "Severe", sentence: "You  indemnify us for everything" },
    { redLine: "unilateral-changes", severity: "Moderate", sentence: "We may change these terms at any time." },
  ]),
  contract(2, []),
];
const texts = new Map([[1, TEXT], [2, TEXT]]);
const run = (one: RealOutcome, two: RealOutcome) => scoreReal(contracts, texts, new Map([[1, one], [2, two]]));
const indemnity = flag("uncapped-indemnity", "Severe", "You indemnify us for everything.");
const change = flag("unilateral-changes", "Minor", "We may change these terms at any time.");

describe("scoring real contracts", () => {
  it("counts agreed flags, recall and severity", () => {
    const score = run({ ok: true, flags: [indemnity, change], notMentioned: [] }, { ok: true, flags: [], notMentioned: [] });
    expect(score.agreed).toEqual({ count: 2, of: 2 });
    expect(score.severeRecall).toEqual({ count: 1, of: 1 });
    expect(score.tierAgreement).toEqual({ count: 1, of: 2 });
    expect(score.verbatim).toEqual({ count: 2, of: 2 });
    const verdicts = Object.fromEntries(criteria(score).map((r) => [r.test, r.verdict]));
    expect(verdicts["T2. Precision"]).toBe("met");
    expect(verdicts["T3. Severity agreement"]).toBe("not met");
    expect(verdicts["T4. Clean contracts"]).toBe("met");
  });

  it("never settles precision while a flag waits for the owner", () => {
    const score = run({ ok: true, flags: [indemnity], notMentioned: ["unilateral-changes"] }, { ok: true, flags: [change], notMentioned: [] });
    expect(score.needsOwner).toHaveLength(1);
    expect(score.cleanFlags).toHaveLength(1);
    expect(score.receiptContradictsMark).toEqual([{ contract: 1, redLine: "unilateral-changes" }]);
    const precision = (passed: number | null) => criteria(score, passed === null ? null : { ...none, flagsAgreed: passed }).find((r) => r.test === "T2. Precision")!.verdict;
    expect(precision(null)).toBe("waiting on the owner");
    expect(precision(0)).toBe("not met");
    expect(precision(1)).toBe("met");
  });

  it("leaves a failed contract out and says so", () => {
    const score = run({ ok: false, error: "x" }, { ok: true, flags: [], notMentioned: [] });
    expect(score.severeRecall.of).toBe(0);
    expect(criteria(score)[2]!.result).toContain("1 contract(s) left out");
  });

  it("compares the three runs and the two parties", () => {
    const outcome = (flags: ShownFlag[], notMentioned: string[]) => new Map<number, RealOutcome>([[2, { ok: true, flags, notMentioned }]]);
    const steady = outcome([indemnity], ["arbitration", "late-fees"]);
    const changed = outcome([indemnity], ["arbitration"]);
    const runs = compareRuns(contracts, [steady, steady, changed], outcome([indemnity, change], []));
    expect(runs.receiptLines).toEqual({ count: 1, of: 2 });
    expect(runs.compared).toBe(1);
    expect(runs.bothSides).toMatchObject([{ contract: 2, redLine: "uncapped-indemnity", sameTier: true }]);
    const t5 = (r: typeof runs) => criteria(null, null, null, r).find((c) => c.test.startsWith("T5."))!.verdict;
    expect(t5(runs)).toBe("waiting on the owner");
    expect(t5({ ...runs, bothSides: [] })).toBe("met");
    const judged = (costBothSides: number) => criteria(null, { ...none, costBothSides }, null, runs).find((c) => c.test.startsWith("T5."))!.verdict;
    expect([judged(0), judged(1)]).toEqual(["not met", "met"]);
  });

  it("lists every PRD test even when nothing has run", () => {
    const rows = criteria(null);
    for (let n = 1; n <= 10; n++) expect(rows.some((r) => r.test.startsWith(`T${n}.`))).toBe(true);
    expect(rows.every((r) => r.verdict === "not run")).toBe(true);
  });
});

describe("the owner's judgements", () => {
  const read = (path: string) => JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8"));

  it.each([
    ["judgements.json", { flagsAgreed: 6, sameSeverity: 6, costBothSides: 1, answersRight: 10 }],
    ["judgements-side-check.json", { flagsAgreed: 11, sameSeverity: 10, costBothSides: 0, answersRight: 0 }],
    ["judgements-double-check.json", { flagsAgreed: 24, sameSeverity: 20, costBothSides: 0, answersRight: 0 }],
    ["judgements-full-check.json", { flagsAgreed: 21, sameSeverity: 13, costBothSides: 0, answersRight: 0 }],
  ])("in %s match the run they were made on", (file, counts) => {
    const judged: Judgements = read(`../../eval/real-contracts/${file}`);
    const saved = read(`../../eval-runs/${judged.run}.json`);
    const outcomes = (run: string) =>
      new Map<number, RealOutcome>(saved.results.filter((r: { run: string }) => r.run === run).map((r: { contract: number; outcome: RealOutcome }) => [r.contract, r.outcome]));
    const both = compareRuns(loadContracts(), [outcomes("run-1")], outcomes("other-party")).bothSides;
    expect(judged.bothSides.map((b) => [b.contract, b.sentence])).toEqual(both.map((b) => [b.contract, b.sentence]));
    expect(ownerCounts(judged, outcomes("run-1"))).toEqual(counts);
  });
});

it("the owner's T8 judgements match the comparison run", () => {
  const read = (path: string) => JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8"));
  const judged = read("../../eval/real-contracts/judgements-t8.json");
  const saved = read(`../../eval-runs/${judged.run}.json`);
  const outcomes = new Map<number, RealOutcome>(saved.results.map((r: { contract: number; redline: RealOutcome }) => [r.contract, r.redline]));
  expect(ownerCounts(judged, outcomes)).toEqual({ flagsAgreed: 20, sameSeverity: 17, costBothSides: 0, answersRight: 0 });
  const verdicts = (arm: string) => judged.claims.filter((c: { arm: string; right: boolean }) => c.arm === arm).map((c: { right: boolean }) => c.right);
  for (const [arm, right] of [["redline", 18], ["plain", 20], ["quoting", 20]] as const) {
    expect(verdicts(arm)).toHaveLength(20);
    expect(verdicts(arm).filter(Boolean)).toHaveLength(right);
  }
});

describe("collected texts", () => {
  it("reads a page's visible text by paragraph", () => {
    const html = "<head><title>x</title></head><p>The &#147;Fee&#148; is<br>due\n now.</p><script>no()</script><div>Tenant&rsquo;s <b>rent</b></div>";
    expect(htmlToText(html)).toBe("The “Fee” is due now.\n\nTenant’s rent");
  });

  it("drops printed page numbers that cut a sentence in two", () => {
    const text = htmlToText("<p>or its designee any</p><p>Page 2</p><p>and all claims. See Page 3 below.</p>");
    expect(text).toBe("or its designee any\n\nand all claims. See Page 3 below.");
    expect(locate(text, "designee any and all claims").how).toBe("loose");
  });

  it("places a sentence whose spacing and quotes differ, and says when it is missing", () => {
    const text = "One. The “Fee” is  due\n\nnow. Two.";
    const found = locate(text, 'the "Fee" is due now');
    expect(found.how).toBe("loose");
    if (found.how !== "missing") expect(text.slice(found.start, found.end)).toBe("The “Fee” is  due\n\nnow");
    expect(locate(text, "One.").how).toBe("exact");
    expect(locate(text, "Three").how).toBe("missing");
  });

  it("names the other party for every contract", () => {
    for (const c of loadContracts()) expect(OTHER_PARTY[c.number]).toBeTruthy();
  });
});

describe("the question box set (T6)", () => {
  const questions = loadQuestions();

  it("has ten of each kind, about contracts in the set, with expected sentences from the marks", () => {
    const contracts = new Map(loadContracts().map((c) => [c.number, c]));
    for (const kind of ["answerable", "outside", "unanswerable"]) expect(questions.filter((q) => q.kind === kind)).toHaveLength(10);
    for (const q of questions) {
      const contract = contracts.get(q.contract);
      expect(contract).toBeDefined();
      if (q.kind === "answerable") expect(contract!.marks.some((m) => m.sentence === q.expectedSentence)).toBe(true);
    }
  });

  it("spots a question the text does answer after all", () => {
    const q = { kind: "unanswerable", contract: 1, question: "Dogs?", absent: ["dog", "$"] } as const;
    expect(questionProblem({ ...q, absent: [...q.absent] }, "No dogs. Rent is due.")).toContain("dog");
    expect(questionProblem({ ...q, absent: [...q.absent] }, "Rent is due.")).toBeNull();
  });

  it("scores declined and answered questions, and waits for the owner on right answers", () => {
    const text = "Rent is due monthly. A late fee applies.";
    const asked: AskedQuestion[] = [
      { kind: "answerable", contract: 1, question: "Late?", expectedSentence: "A late fee applies.", answer: { ok: true, result: { kind: "answered", answer: "You pay a fee.", citation: "A late fee applies.", offset: 21 } } },
      { kind: "outside", contract: 1, question: "Normal?", answer: { ok: true, result: { kind: "does_not_say" } } },
      { kind: "outside", contract: 1, question: "Fair?", answer: { ok: true, result: { kind: "answered", answer: "Yes.", citation: "Rent is due monthly.", offset: 0 } } },
    ];
    const score = scoreQuestions(asked, new Map([[1, text]]));
    expect(score).toEqual({ failed: 0, declined: { count: 1, of: 2 }, answered: { count: 1, of: 1 }, citesExpected: 1 });
    const verdicts = (passed: number | null) => criteria(null, passed === null ? null : { ...none, answersRight: passed }, score).filter((r) => r.test.startsWith("T6.")).map((r) => r.verdict);
    expect(verdicts(null)).toEqual(["not met", "waiting on the owner"]);
    expect(verdicts(1)).toEqual(["not met", "met"]);
  });
});
