// The check a reader gets (CONTEXT.md D26). First analyseTwice(): the whole analysis, run twice and
// merged (D25). Then whoLoses(): which side each flagged sentence costs, asked without saying which
// side is checking. A flag that costs only the other side is taken out.
//
// The question is not asked when nothing was flagged. If it fails, the whole check fails, because a
// result with a step missing would look the same to the reader.

import { analyseTwice } from "./analyse-twice.ts";
import type { AnalysisDeps, AnalysisInput, AnalysisResult, ReceiptLine } from "./analyse.ts";
import { sidesLookSwapped } from "./sides.ts";
import { whoLoses } from "./who-loses.ts";

export async function fullCheck(input: AnalysisInput, deps: AnalysisDeps): Promise<AnalysisResult> {
  const merged = await analyseTwice(input, deps);
  if (!merged.ok || merged.flags.length === 0) return merged;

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
