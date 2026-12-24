// Checking a contract twice and merging the two answers (CONTEXT.md D25).
import { describe, expect, it } from "vitest";
import { analyseTwice } from "../../lib/analysis/analyse-twice.ts";
import type { AnalysisResult } from "../../lib/analysis/analyse.ts";
import { firstFiveRedLines } from "../../lib/red-lines/defaults.ts";
import { analysisPayload, FakeModel, fakeModel, type CandidatePayload } from "../support/fake-model.ts";

const INDEMNITY = "Contractor shall indemnify Client against all claims.";
const NON_COMPETE = "Contractor shall not work for any competitor of Client.";
const PAYMENT = "Client pays invoices within 90 days.";
const text = [INDEMNITY, NON_COMPETE, PAYMENT].join("\n");
const redLines = firstFiveRedLines();
const ids = redLines.map((r) => r.id);
const input = { text, party: "Contractor", redLines };

const match = (redLineId: string, sourceSentence: string, over: Partial<CandidatePayload> = {}): CandidatePayload => ({
  redLineId,
  tier: "Severe",
  statement: "This clause costs Contractor.",
  sourceSentence,
  counterOffer: "Contractor proposes deleting this sentence.",
  ...over,
});
const answer = (candidates: CandidatePayload[], receipt: { redLineId: string; addressingSentence: string | null }[] = []) =>
  analysisPayload(ids, candidates, receipt);

function ok(result: AnalysisResult) {
  if (!result.ok) throw new Error(result.error.message);
  return result;
}

describe("analyseTwice", () => {
  it("shows what either check found, most severe first and then in document order", async () => {
    const model = fakeModel(
      answer([match("discretionary-payment", PAYMENT, { tier: "Moderate" }), match("non-compete", NON_COMPETE)]),
      answer([match("uncapped-indemnity", INDEMNITY)]),
    );
    const result = ok(await analyseTwice(input, { model }));
    expect(result.flags.map((f) => f.sourceSentence)).toEqual([INDEMNITY, NON_COMPETE, PAYMENT]);
    expect(model.calls).toHaveLength(2);
  });

  it("shows a sentence both checks found once, as the first check described it", async () => {
    const model = fakeModel(
      answer([match("uncapped-indemnity", INDEMNITY, { tier: "Moderate" })]),
      answer([match("uncapped-indemnity", "shall indemnify Client against all claims.", { tier: "Severe" })]),
    );
    const result = ok(await analyseTwice(input, { model }));
    expect(result.flags).toHaveLength(1);
    expect(result.flags[0]).toMatchObject({ sourceSentence: INDEMNITY, tier: "Moderate" });
  });

  it("keeps the same sentence under two different red lines", async () => {
    const model = fakeModel(
      answer([match("uncapped-indemnity", INDEMNITY)]),
      answer([match("discretionary-payment", INDEMNITY)]),
    );
    expect(ok(await analyseTwice(input, { model })).flags).toHaveLength(2);
  });

  it("keeps two sentences one check quoted separately, even when they touch", async () => {
    const model = fakeModel(
      answer([match("uncapped-indemnity", INDEMNITY), match("uncapped-indemnity", `\n${NON_COMPETE}`)]),
      answer([]),
    );
    expect(ok(await analyseTwice(input, { model })).flags).toHaveLength(2);
  });

  it("gives one receipt line to each red line neither check flagged, using either check's sentence", async () => {
    const model = fakeModel(
      answer([], [{ redLineId: "uncapped-indemnity", addressingSentence: INDEMNITY }]),
      answer([match("uncapped-indemnity", INDEMNITY)], [{ redLineId: "non-compete", addressingSentence: NON_COMPETE }]),
    );
    const result = ok(await analyseTwice(input, { model }));
    expect(result.receipt.map((line) => [line.redLineId, line.kind])).toEqual([
      ["ip-assignment", "not_mentioned"],
      ["non-compete", "addressed"],
      ["discretionary-payment", "not_mentioned"],
      ["termination-without-pay", "not_mentioned"],
    ]);
  });

  it("adds up the counts, and the merged result still accounts for every candidate", async () => {
    const model = fakeModel(
      answer([match("uncapped-indemnity", INDEMNITY)]),
      answer([match("uncapped-indemnity", INDEMNITY), match("non-compete", NON_COMPETE)]),
    );
    const { diagnostics: d } = ok(await analyseTwice(input, { model }));
    expect(d).toMatchObject({ candidates: 3, verifiedFirstPass: 3, duplicates: 1, flags: 2 });
    expect(d.receiptAddressed + d.receiptNotMentioned).toBe(3);
  });

  it("shows nothing when either check fails", async () => {
    const model = new FakeModel([{ json: answer([match("uncapped-indemnity", INDEMNITY)]) }, { throws: new Error("timeout") }]);
    const result = await analyseTwice(input, { model });
    expect(result).toMatchObject({ ok: false, error: { kind: "model_failed" } });
  });
});
