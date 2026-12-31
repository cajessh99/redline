// The check a reader gets (CONTEXT.md D26). Three steps, each building on the last:
//
// 1. analyseTwice(): the whole analysis, run twice and merged (D25).
// 2. A look for gaps: the analysis once more, told what is already flagged and asked for the rest.
//    It goes through the same source, wording and side checks as any other analysis.
// 3. whoLoses(): which side each flagged sentence costs, asked without saying which side is
//    checking. A flag that costs only the other side is taken out.
//
// Steps 2 and 3 run only when step 1 found something, so a contract both checks found nothing in
// costs no more than before. If any step fails the whole check fails, because a result with a step
// missing would look the same to the reader.

import { analyseTwice, mergeAnalyses } from "./analyse-twice.ts";
import { analyse, type AnalysisDeps, type AnalysisInput, type AnalysisResult, type ReceiptLine } from "./analyse.ts";
import { sidesLookSwapped } from "./sides.ts";
import { whoLoses } from "./who-loses.ts";

export async function fullCheck(input: AnalysisInput, deps: AnalysisDeps): Promise<AnalysisResult> {
  const twice = await analyseTwice(input, deps);
  if (!twice.ok || twice.flags.length === 0) return twice;

  const gaps = await analyse(input, deps, twice.flags);
  if (!gaps.ok) return gaps;
  const merged = mergeAnalyses(twice, gaps);

  // Without two names that hold together, an answer could take out the reader's own flags.
  const { sides } = merged;
  if (!sides || sidesLookSwapped(input.party, sides)) return merged;

  const judged = await whoLoses({ text: input.text, redLines: input.redLines, flags: merged.flags, sides }, deps);
  if (!judged.ok) return judged;
  const dropped = merged.flags.filter((_, i) => judged.losers[i] === "other");
  if (dropped.length === 0) return merged;

  const flags = merged.flags.filter((flag) => !dropped.includes(flag));
  const flagged = new Set(flags.map((flag) => flag.redLineId));
  const lines = new Map(merged.receipt.map((line) => [line.redLineId, line]));
  // A sentence taken out still shows that the contract deals with the subject.
  for (const { redLineId, redLineTitle, sourceSentence, offset } of dropped) {
    if (!flagged.has(redLineId) && !lines.has(redLineId)) {
      lines.set(redLineId, { redLineId, redLineTitle, kind: "addressed", sentence: sourceSentence, offset });
    }
  }
  const receipt = merged.checkedRedLineIds.map((id) => lines.get(id)).filter((line): line is ReceiptLine => line !== undefined);
  const receiptAddressed = receipt.filter((line) => line.kind === "addressed").length;
  return {
    ...merged,
    flags,
    receipt,
    diagnostics: {
      ...merged.diagnostics,
      judgedOtherSide: dropped.length,
      flags: flags.length,
      receiptAddressed,
      receiptNotMentioned: receipt.length - receiptAddressed,
    },
  };
}
