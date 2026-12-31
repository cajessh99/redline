// The first step of the check a reader gets (full-check.ts): the whole analysis run twice, side by
// side, and merged (CONTEXT.md D25).
//
// The model finds a slightly different set of clauses each time it reads the same contract. Each
// check is a full analyse() with its own source check, so nothing unverified can enter here, and a
// clause is shown when either check found it. The two run at once, so the reader waits for the
// slower one, not for both in turn.
//
// If either check fails, the whole run fails, because one check alone would be a weaker result
// that looks the same to the reader.

import { analyse, orderFlags, type AnalysisDeps, type AnalysisDiagnostics, type AnalysisInput, type AnalysisResult, type Flag, type ReceiptLine } from "./analyse.ts";
import { plain, type Sides } from "./sides.ts";

type Analysed = Extract<AnalysisResult, { ok: true }>;

/** Two quotes under the same red line that share any text: the same clause, quoted at different lengths. */
function sameClause(a: Flag, b: Flag): boolean {
  return (
    a.redLineId === b.redLineId &&
    a.offset < b.offset + b.sourceSentence.length &&
    b.offset < a.offset + a.sourceSentence.length
  );
}

/** The first answer's names, or null when the second gave one of them to the opposite side or either has none. */
function agreedSides(first: Sides | null, second: Sides | null): Sides | null {
  if (!first || !second) return null;
  const same = (a: string, b: string) => plain(a) === plain(b);
  const clash = same(first.reader, second.other) || same(first.other, second.reader) || same(first.reader, first.other);
  return clash ? null : first;
}

function addCounts(a: AnalysisDiagnostics, b: AnalysisDiagnostics): AnalysisDiagnostics {
  const total = { ...a };
  for (const key of Object.keys(total) as (keyof AnalysisDiagnostics)[]) total[key] += b[key];
  return total;
}

/**
 * Runs analyse() twice and returns one result of the same shape. A clause both checks found is
 * shown once, as the first check described and graded it.
 */
export async function analyseTwice(input: AnalysisInput, deps: AnalysisDeps): Promise<AnalysisResult> {
  const [first, second] = await Promise.all([analyse(input, deps), analyse(input, deps)]);
  if (!first.ok) return first;
  if (!second.ok) return second;
  return mergeAnalyses(first, second);
}

/** Joins two finished analyses of the same contract. Where both have something, the first one's is kept. */
export function mergeAnalyses(first: Analysed, second: Analysed): Analysed {
  const added = second.flags.filter((flag) => !first.flags.some((kept) => sameClause(kept, flag)));
  const { flags } = orderFlags([...first.flags, ...added], first.checkedRedLineIds);

  // A red line with a flag in either check needs no receipt line, so what is left is in both receipts.
  const flagged = new Set(flags.map((flag) => flag.redLineId));
  const receipt = first.receipt
    .filter((line) => !flagged.has(line.redLineId))
    .map((line): ReceiptLine =>
      line.kind === "addressed" ? line : (second.receipt.find((other) => other.redLineId === line.redLineId) ?? line),
    );

  const counts = addCounts(first.diagnostics, second.diagnostics);
  const receiptAddressed = receipt.filter((line) => line.kind === "addressed").length;
  return {
    ok: true,
    flags,
    receipt,
    checkedRedLineIds: first.checkedRedLineIds,
    sides: agreedSides(first.sides, second.sides),
    diagnostics: {
      ...counts,
      duplicates: counts.duplicates + second.flags.length - added.length,
      flags: flags.length,
      receiptAddressed,
      receiptNotMentioned: receipt.length - receiptAddressed,
    },
  };
}
