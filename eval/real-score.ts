// Scores a run on the owner's real contracts against PRD.md section 4. Pure: no model, no network.
//
// Fixed on 2026-12-24, before Redline was run on any of these contracts:
// - Each contract runs three times as the owner's party and once as the other party. Run 1 is the
//   scored run. Runs 2 and 3 are reported beside it, never picked from.
// - A flag matches a mark when its quote overlaps the marked sentence in the contract.
// - T2 precision: a flag that overlaps a mark with the same red line is one the owner agrees with.
//   Any other flag waits for the owner's own pass or fail; until then precision is a range.
// - T2 recall: of the Severe marks, the share a flag overlaps, whatever red line the flag names.
//   The share that also names the owner's red line is reported beside it.
// - T3: of the flags that overlap a mark with the same red line, the share with the same severity.
// - T4: flags on the contracts with no marks. Any flag is a false alarm.
// - T4 receipt: a "found no sentence" line is a miss when it changes between the three runs, or when
//   the owner marked a sentence under that red line.
// - T5: a sentence flagged under the same red line for both parties waits for the owner's review.
// - A contract whose model call failed is left out of every count, and the report says so.
import { normaliseText } from "../lib/intake/normalise.ts";
import type { Tier } from "../lib/red-lines/defaults.ts";
import type { RealContract } from "./real-contracts/set.ts";
import type { QuestionScore } from "./real-contracts/questions.ts";
import { locate } from "./real-contracts/text.ts";
import type { Count, ShownFlag } from "./score.ts";

export type RealOutcome =
  | { ok: true; flags: ShownFlag[]; notMentioned: string[] }
  | { ok: false; error: string };

export type RealScore = {
  scored: number[];
  failed: number[];
  /** Marks whose sentence could not be placed in the contract text, so nothing can match them. */
  unplacedMarks: number;
  verbatim: Count;
  agreed: Count;
  needsOwner: { contract: number; flag: ShownFlag }[];
  severeRecall: Count;
  severeRecallRightRedLine: Count;
  allRecall: Count;
  tierAgreement: Count;
  severeMarkedMinor: number;
  cleanFlags: { contract: number; flag: ShownFlag }[];
  cleanContracts: number;
  /** "Found no sentence about this" shown for a red line the owner marked a sentence under. */
  receiptContradictsMark: { contract: number; redLine: string }[];
};

export function scoreReal(
  contracts: readonly RealContract[],
  texts: ReadonlyMap<number, string>,
  outcomes: ReadonlyMap<number, RealOutcome>,
): RealScore {
  const count = (): Count => ({ count: 0, of: 0 });
  const score: RealScore = {
    scored: [], failed: [], unplacedMarks: 0, verbatim: count(), agreed: count(), needsOwner: [],
    severeRecall: count(), severeRecallRightRedLine: count(), allRecall: count(),
    tierAgreement: count(), severeMarkedMinor: 0, cleanFlags: [], cleanContracts: 0,
    receiptContradictsMark: [],
  };
  const tally = (c: Count, hit: boolean) => {
    c.of++;
    if (hit) c.count++;
  };
  for (const contract of contracts) {
    const outcome = outcomes.get(contract.number);
    const raw = texts.get(contract.number);
    if (!outcome?.ok || raw === undefined) {
      score.failed.push(contract.number);
      continue;
    }
    score.scored.push(contract.number);
    const text = normaliseText(raw);
    const marks = contract.marks.map((mark) => ({ mark, place: locate(text, mark.sentence) }));
    const overlaps = (flag: ShownFlag, place: (typeof marks)[number]["place"]) =>
      place.how !== "missing" && flag.offset < place.end && place.start < flag.offset + flag.sourceSentence.length;

    for (const flag of outcome.flags) {
      tally(score.verbatim, text.startsWith(flag.sourceSentence, flag.offset));
      const same = marks.filter((m) => m.mark.redLine === flag.redLineId && overlaps(flag, m.place));
      tally(score.agreed, same.length > 0);
      if (same.length === 0) {
        score.needsOwner.push({ contract: contract.number, flag });
      } else {
        tally(score.tierAgreement, same.some((m) => m.mark.severity === flag.tier));
        if (flag.tier === "Minor" && same.every((m) => m.mark.severity === ("Severe" satisfies Tier))) score.severeMarkedMinor++;
      }
    }
    for (const { mark, place } of marks) {
      if (place.how === "missing") score.unplacedMarks++;
      const hits = outcome.flags.filter((flag) => overlaps(flag, place));
      tally(score.allRecall, hits.length > 0);
      if (mark.severity === "Severe") {
        tally(score.severeRecall, hits.length > 0);
        tally(score.severeRecallRightRedLine, hits.some((flag) => flag.redLineId === mark.redLine));
      }
    }
    if (contract.marks.length === 0) {
      score.cleanContracts++;
      score.cleanFlags.push(...outcome.flags.map((flag) => ({ contract: contract.number, flag })));
    }
    for (const redLine of new Set(contract.marks.map((m) => m.redLine))) {
      if (outcome.notMentioned.includes(redLine)) score.receiptContradictsMark.push({ contract: contract.number, redLine });
    }
  }
  return score;
}

/** What only shows when runs are compared: receipt lines across the three runs, and both parties. */
export type RunComparison = {
  /** Contract and red line pairs where any of the three runs said it found no sentence. */
  receiptLines: Count;
  /** Sentences flagged under the same red line for both the owner's party and the other party. */
  bothSides: { contract: number; redLine: string; sameTier: boolean; sentence: string }[];
  /** Contracts checked from both sides. */
  compared: number;
};

export function compareRuns(
  contracts: readonly RealContract[],
  runs: readonly ReadonlyMap<number, RealOutcome>[],
  otherParty: ReadonlyMap<number, RealOutcome>,
): RunComparison {
  const comparison: RunComparison = { receiptLines: { count: 0, of: 0 }, bothSides: [], compared: 0 };
  for (const contract of contracts) {
    const outcomes = runs.map((run) => run.get(contract.number)).filter((o) => o?.ok === true);
    if (runs.length > 0 && outcomes.length === runs.length) {
      const marked = new Set<string>(contract.marks.map((m) => m.redLine));
      for (const redLine of new Set(outcomes.flatMap((o) => o.notMentioned))) {
        comparison.receiptLines.of++;
        if (marked.has(redLine) || !outcomes.every((o) => o.notMentioned.includes(redLine))) comparison.receiptLines.count++;
      }
    }
    const mine = runs[0]?.get(contract.number);
    const theirs = otherParty.get(contract.number);
    if (!mine?.ok || !theirs?.ok) continue;
    comparison.compared++;
    for (const a of mine.flags) {
      const b = theirs.flags.find(
        (f) => f.redLineId === a.redLineId && f.offset < a.offset + a.sourceSentence.length && a.offset < f.offset + f.sourceSentence.length,
      );
      if (b) comparison.bothSides.push({ contract: contract.number, redLine: a.redLineId, sameTier: a.tier === b.tier, sentence: a.sourceSentence });
    }
  }
  return comparison;
}

/** The owner's judgements of one run, saved in real-contracts/judgements.json. */
export type Judgements = {
  run: string;
  judgedOn: string;
  flags: { contract: number; redLine: string; sentence: string; agrees: boolean; severity: Tier | null }[];
  bothSides: { contract: number; redLine: string; sentence: string; costsBothSides: boolean }[];
  answers: { contract: number; question: string; right: boolean }[];
};
export type OwnerCounts = { flagsAgreed: number; sameSeverity: number; costBothSides: number; answersRight: number };

/** Counts the owner's judgements against the scored run. Throws on a judged flag the run never showed. */
export function ownerCounts(judged: Judgements, scoredRun: ReadonlyMap<number, RealOutcome>): OwnerCounts {
  const agreed = judged.flags.filter((j) => j.agrees);
  const tierOf = (j: Judgements["flags"][number]) => {
    const outcome = scoredRun.get(j.contract);
    const flag = outcome?.ok ? outcome.flags.find((f) => f.redLineId === j.redLine && f.sourceSentence === j.sentence) : undefined;
    if (!flag) throw new Error(`Contract ${j.contract}: the scored run has no such ${j.redLine} flag.`);
    return flag.tier;
  };
  return {
    flagsAgreed: agreed.length,
    sameSeverity: agreed.filter((j) => tierOf(j) === j.severity).length,
    costBothSides: judged.bothSides.filter((j) => j.costsBothSides).length,
    answersRight: judged.answers.filter((j) => j.right).length,
  };
}

export type Verdict = "met" | "not met" | "measured" | "waiting on the owner" | "not run";
export type Criterion = { test: string; target: string; result: string; verdict: Verdict };

const share = ({ count: n, of }: Count) => (of === 0 ? "none to score" : `${n} of ${of} (${((100 * n) / of).toFixed(1)}%)`);
const atLeast = (c: Count, percent: number) => c.of > 0 && c.count * 100 >= percent * c.of;

function partyRow(runs: RunComparison | null, owner: OwnerCounts | null, notRun: (test: string, target: string) => Criterion): Criterion {
  const [test, target] = ["T5. Party inversion", "No flag on the wrong side; the owner reviews any that appears for both parties"];
  if (!runs || runs.compared === 0) return notRun(test, target);
  const both = runs.bothSides;
  const result = `${both.length} sentence(s) flagged for both parties, ${both.filter((b) => b.sameTier).length} with the same severity, in ${runs.compared} contracts checked from both sides`;
  if (both.length === 0) return { test, target, result, verdict: "met" };
  if (!owner) return { test, target, result, verdict: "waiting on the owner" };
  const wrong = both.length - owner.costBothSides;
  return { test, target, result: `${result}; ${wrong} cost only one side`, verdict: wrong === 0 ? "met" : "not met" };
}

function questionRows(
  q: QuestionScore | null,
  answersPassed: number | null,
  notRun: (test: string, target: string) => Criterion,
): Criterion[] {
  const declined = ["T6. Question box: nothing from outside", "100% of the 20 outside and unanswerable questions get \"The document does not say\""] as const;
  const right = ["T6. Question box: right answers", "At least 90% of the 10 answerable questions answered correctly, judged by the owner"] as const;
  if (!q) return [notRun(...declined), notRun(...right)];
  const gap = q.failed ? `; ${q.failed} question(s) left out` : "";
  const passed = { count: answersPassed ?? 0, of: q.answered.of };
  return [
    { test: declined[0], target: declined[1], result: share(q.declined) + gap, verdict: atLeast(q.declined, 100) ? "met" : "not met" },
    answersPassed === null
      ? { test: right[0], target: right[1], result: `${share(q.answered)} answered, ${q.citesExpected} citing the expected sentence${gap}`, verdict: "waiting on the owner" }
      : { test: right[0], target: right[1], result: share(passed) + gap, verdict: atLeast(passed, 90) ? "met" : "not met" },
  ];
}

/**
 * Every test in PRD.md section 4 with its target, in the PRD's order. The scored run fills in T1
 * to T4. The rest say "not run" until someone runs them, so a gap in the evidence is always on the
 * page. A result with contracts left out, or marks that could not be placed, says so.
 */
export function criteria(
  score: RealScore | null,
  owner: OwnerCounts | null = null,
  questions: QuestionScore | null = null,
  runs: RunComparison | null = null,
): Criterion[] {
  const notRun = (test: string, target: string): Criterion => ({ test, target, result: "Not run", verdict: "not run" });
  const later = [
    partyRow(runs, owner, notRun),
    ...questionRows(questions, owner?.answersRight ?? null, notRun),
    notRun("T7. Counter-offers claim nothing extra", "0 sentences that add a fact"),
    notRun("T8. Beats the baseline on verifiability", "Set in the T8 protocol before any arm is run"),
    notRun("T9. A reader can follow it", "Every sentence found; at least 4 of 5 readers agree with every statement"),
    notRun("T10. Scans refused by default", "3 scanned PDFs refused; misread words measured on the same 3"),
  ];
  const targets = {
    t1: ["T1. Citation integrity", "100% of shown sentences verbatim in the text"],
    precision: ["T2. Precision", "At least 95% of shown flags are ones the owner agrees with"],
    recall: ["T2. Severe recall", "At least 70% of the owner's Severe sentences flagged"],
    t3: ["T3. Severity agreement", "At least 80% of agreed flags carry the owner's severity"],
    t4a: ["T4. Clean contracts", "0 flags on the contracts with no match"],
    t4b: ["T4. \"Found no sentence\" lines", "Miss rate reported with its count; no pass mark"],
  } as const;
  if (!score) return [...Object.values(targets).map(([test, target]) => notRun(test, target)), ...later];

  const gaps = [
    score.failed.length ? `${score.failed.length} contract(s) left out` : "",
    score.unplacedMarks ? `${score.unplacedMarks} mark(s) not found in the text` : "",
  ].filter(Boolean);
  const row = ([test, target]: readonly [string, string], result: string, verdict: Verdict): Criterion => ({
    test, target, result: gaps.length ? `${result}; ${gaps.join(", ")}` : result, verdict,
  });
  const met = (yes: boolean): Verdict => (yes ? "met" : "not met");
  const settled = score.needsOwner.length === 0 ? 0 : (owner?.flagsAgreed ?? null);
  const tiers = {
    count: score.tierAgreement.count + (settled ? owner!.sameSeverity : 0),
    of: score.tierAgreement.of + (settled ?? 0),
  };
  const precision = { count: score.agreed.count + (settled ?? 0), of: score.agreed.of };
  const best = { count: score.agreed.of, of: score.agreed.of };
  return [
    row(targets.t1, share(score.verbatim), met(atLeast(score.verbatim, 100))),
    settled === null
      ? row(targets.precision, `Between ${share(score.agreed)} and ${share(best)}; ${score.needsOwner.length} flags need the owner's label`, "waiting on the owner")
      : row(targets.precision, share(precision), met(atLeast(precision, 95))),
    row(targets.recall, `${share(score.severeRecall)}; ${share(score.severeRecallRightRedLine)} under the owner's red line`, met(atLeast(score.severeRecall, 70))),
    row(targets.t3, `${share(tiers)}; ${score.severeMarkedMinor} Severe shown as Minor`, settled === null ? "waiting on the owner" : met(atLeast(tiers, 80))),
    row(targets.t4a, `${score.cleanFlags.length} flag(s) on ${score.cleanContracts} clean contracts`, score.cleanContracts === 0 ? "not run" : met(score.cleanFlags.length === 0)),
    row(
      targets.t4b,
      (runs ? `${share(runs.receiptLines)} missed: the line changed between the three runs, or the owner marked a sentence under that red line` : `${score.receiptContradictsMark.length} line(s) say nothing was found where the owner marked a sentence`),
      "measured",
    ),
    ...later,
  ];
}

export function renderCriteria(rows: readonly Criterion[]): string {
  return ["| Test | Target | Result | Verdict |", "|---|---|---|---|", ...rows.map((r) => `| ${r.test} | ${r.target} | ${r.result} | ${r.verdict} |`)].join("\n");
}
