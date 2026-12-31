// Two checks, then a neutral question about who loses (CONTEXT.md D26).
import { describe, expect, it } from "vitest";
import { fullCheck } from "../../lib/analysis/full-check.ts";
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
const found = (...candidates: CandidatePayload[]) => analysisPayload(ids, candidates);
const named = (payload: ReturnType<typeof found>, checkingFor: string, otherSide: string) => ({ ...payload, parties: { checkingFor, otherSide } });
/** Costs per flag in shown order. Fake sides are "Other Co" (first alphabetically) and "Reader Co". */
const losers = (...costs: string[]) => ({ answers: costs.map((c, i) => ({ id: `s${i + 1}`, loss: "x", costs: c })) });

function ok(result: AnalysisResult) {
  if (!result.ok) throw new Error(result.error.message);
  return result;
}
const sentences = (result: AnalysisResult) => ok(result).flags.map((f) => f.sourceSentence);

describe("fullCheck", () => {
  it("takes out a flag that costs only the other side, and says the contract covers the subject", async () => {
    const both = found(match("uncapped-indemnity", INDEMNITY), match("discretionary-payment", PAYMENT));
    const model = fakeModel(both, both, losers("secondSide", "firstSide"));
    const result = ok(await fullCheck(input, { model }));
    expect(sentences(result)).toEqual([INDEMNITY]);
    expect(result.receipt.map((line) => line.redLineId)).toEqual(["ip-assignment", "non-compete", "discretionary-payment", "termination-without-pay"]);
    expect(result.receipt[2]).toMatchObject({ kind: "addressed", sentence: PAYMENT, offset: text.indexOf(PAYMENT) });
    const d = result.diagnostics;
    expect(d).toMatchObject({ judgedOtherSide: 1, flags: 1, receiptAddressed: 1, receiptNotMentioned: 3 });
    expect(d.flags).toBe(d.verifiedFirstPass + d.verifiedAfterRegeneration - d.duplicates - d.judgedOtherSide);
  });

  it("keeps a flag that costs both sides, and one the model gave no answer for", async () => {
    const both = found(match("uncapped-indemnity", INDEMNITY), match("non-compete", NON_COMPETE));
    const model = fakeModel(both, both, losers("both"));
    expect(sentences(await fullCheck(input, { model }))).toEqual([INDEMNITY, NON_COMPETE]);
  });

  it("asks who loses the same way whichever side is checking", async () => {
    const ask = async (party: string, reader: string, other: string) => {
      const one = named(found(match("uncapped-indemnity", INDEMNITY)), reader, other);
      const model = fakeModel(one, one, losers("both"));
      ok(await fullCheck({ ...input, party }, { model }));
      return model.calls[2]!;
    };
    const { metadata: _a, ...asContractor } = await ask("Contractor", "Contractor", "Client");
    const { metadata: _b, ...asClient } = await ask("Client", "Client", "Contractor");
    expect(asContractor).toEqual(asClient);
  });

  it("reads the answer for the right side when the reader comes first alphabetically", async () => {
    const one = named(found(match("discretionary-payment", PAYMENT)), "Client", "Contractor");
    const model = fakeModel(one, one, losers("secondSide"));
    expect(sentences(await fullCheck({ ...input, party: "Client" }, { model }))).toEqual([]);
  });

  it("does not ask who loses when the checks disagree about which side is which", async () => {
    const one = found(match("uncapped-indemnity", INDEMNITY));
    const model = fakeModel(one, named(one, "Other Co", "Reader Co"));
    expect(sentences(await fullCheck(input, { model }))).toEqual([INDEMNITY]);
    expect(model.calls).toHaveLength(2);
  });

  it("stops after two calls when neither check found anything", async () => {
    const model = fakeModel(found(), found());
    expect(sentences(await fullCheck(input, { model }))).toEqual([]);
    expect(model.calls).toHaveLength(2);
  });

  it("shows nothing when the question about who loses fails or answers in the wrong shape", async () => {
    const one = found(match("uncapped-indemnity", INDEMNITY));
    const down = { throws: new Error("timeout") };
    const sideFails = new FakeModel([{ json: one }, { json: one }, down]);
    expect(await fullCheck(input, { model: sideFails })).toMatchObject({ ok: false, error: { kind: "model_failed" } });
    const badShape = fakeModel(one, one, losers("nobody"));
    expect(await fullCheck(input, { model: badShape })).toMatchObject({ ok: false, error: { kind: "malformed_output" } });
  });
});
