// Runs the 22 real contracts through Redline's own analysis and scores them against PRD section 4.
//
//   node --env-file-if-exists=.env.local scripts/real-eval.ts --estimate   price only, no model call
//   node --env-file-if-exists=.env.local scripts/real-eval.ts --run        the paid run
//
// Collect the texts first (scripts/real-collect.ts). Each contract is checked three times as the
// owner's party and once as the other party, with all eleven red lines, as a reader gets by
// default. Results go to eval-runs/<start>-real.json after every analysis, so a stopped run keeps
// what it paid for. Contract texts are never written there, only the quoted sentences.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { analyse } from "../lib/analysis/analyse.ts";
import type { ModelClient, ModelRequest } from "../lib/analysis/model.ts";
import { OpenRouterClient } from "../lib/analysis/openrouter-client.ts";
import { PRODUCT_RED_LINES } from "../lib/red-lines/defaults.ts";
import { normaliseText } from "../lib/intake/normalise.ts";
import { criteria, renderCriteria, scoreReal, type RealOutcome } from "../eval/real-score.ts";
import { loadContracts, loadText, OTHER_PARTY } from "../eval/real-contracts/set.ts";
import { shownFlagsFrom } from "../eval/score.ts";

const mode = process.argv[2];
if (process.argv.length !== 3 || (mode !== "--estimate" && mode !== "--run")) {
  console.error("Say which: --estimate (no model call) or --run (paid).");
  process.exit(1);
}
const contracts = loadContracts();
const texts = new Map<number, string>();
for (const c of contracts) {
  const text = loadText(c.number);
  if (text !== null) texts.set(c.number, normaliseText(text));
}
const absent = contracts.filter((c) => !texts.has(c.number)).map((c) => c.number);
if (absent.length) console.log(`No text collected for: ${absent.join(", ")}`);

const model = process.env.OPENROUTER_MODEL?.trim();
if (!model) {
  console.error("OPENROUTER_MODEL is not set.");
  process.exit(1);
}
const redLines = [...PRODUCT_RED_LINES];
const jobs = contracts
  .filter((c) => texts.has(c.number))
  .flatMap((c) => [
    ...[1, 2, 3].map((run) => ({ contract: c.number, run: `run-${run}`, party: c.party })),
    { contract: c.number, run: "other-party", party: OTHER_PARTY[c.number]! },
  ]);

if (mode === "--estimate") {
  /** Keeps the size of the first request, then stops, so nothing is sent. */
  class Measure implements ModelClient {
    chars = 0;
    async completeJson(request: ModelRequest): Promise<unknown> {
      this.chars += request.system.length + request.user.length + JSON.stringify(request.jsonSchema).length;
      throw new Error("measured");
    }
  }
  let chars = 0;
  for (const job of jobs) {
    const measure = new Measure();
    await analyse({ text: texts.get(job.contract)!, party: job.party, redLines }, { model: measure }).catch(() => {});
    chars += measure.chars;
  }
  const response = await fetch(`https://openrouter.ai/api/v1/models/${model}/endpoints`);
  const body = (await response.json()) as {
    data?: { endpoints?: { provider_name: string; pricing: { prompt: string; completion: string } }[] };
  };
  const endpoint = body.data?.endpoints?.find((e) => /fireworks/i.test(e.provider_name));
  const input = chars / 4;
  // Each analysis makes one call, and a second when a quote has to be corrected.
  // Output, reasoning included, is a guess: 3,000 tokens a call expected, 12,000 at the high end.
  console.log(`${jobs.length} analyses of ${texts.size} contracts, about ${Math.round(input).toLocaleString("en-US")} input tokens on the first calls.`);
  if (!endpoint) {
    console.log(`No Fireworks price found for ${model} (HTTP ${response.status}).`);
    process.exit(1);
  }
  const inPrice = Number(endpoint.pricing.prompt);
  const outPrice = Number(endpoint.pricing.completion);
  const cost = (calls: number, output: number) => calls * (input * inPrice + jobs.length * output * outPrice);
  console.log(`Fireworks price per million tokens: $${(inPrice * 1e6).toFixed(3)} in, $${(outPrice * 1e6).toFixed(3)} out.`);
  console.log(`Expected about $${cost(1.5, 3000).toFixed(2)}. High estimate $${cost(2, 12000).toFixed(2)}.`);
  process.exit(0);
}

const apiKey = process.env.OPENROUTER_API_KEY?.trim();
if (!apiKey) {
  console.error("OPENROUTER_API_KEY is not set.");
  process.exit(1);
}
const client = new OpenRouterClient({ apiKey, model });
const startedAt = new Date().toISOString();
const dir = new URL("../eval-runs/", import.meta.url);
const file = new URL(`${startedAt.replace(/\.\d+Z$/, "Z").replaceAll(":", "-")}-real.json`, dir);
mkdirSync(dir, { recursive: true });
type Saved = { contract: number; run: string; party: string; seconds: number; outcome: RealOutcome };
const saved: Saved[] = [];
for (const job of jobs) {
  const began = Date.now();
  let outcome: RealOutcome;
  try {
    const result = await analyse({ text: texts.get(job.contract)!, party: job.party, redLines }, { model: client });
    outcome = result.ok
      ? {
          ok: true,
          flags: shownFlagsFrom(result.flags),
          notMentioned: result.receipt.filter((line) => line.kind === "not_mentioned").map((line) => line.redLineId),
        }
      : { ok: false, error: `${result.error.kind}: ${result.error.message}` };
  } catch (error) {
    outcome = { ok: false, error: error instanceof Error ? error.message : String(error) };
  }
  saved.push({ ...job, seconds: (Date.now() - began) / 1000, outcome });
  writeFileSync(file, JSON.stringify({ startedAt, model, redLineIds: redLines.map((r) => r.id), results: saved }, null, 2) + "\n");
  console.log(`${job.contract} ${job.run} (${job.party}): ${outcome.ok ? `${outcome.flags.length} flag(s)` : `FAILED, ${outcome.error}`}`);
}
for (const run of ["run-1", "run-2", "run-3"]) {
  const outcomes = new Map(saved.filter((s) => s.run === run).map((s) => [s.contract, s.outcome]));
  console.log(`\n${run}${run === "run-1" ? " (the scored run)" : ""}\n${renderCriteria(criteria(scoreReal(contracts, texts, outcomes)))}`);
}
console.log(`\nSaved ${readFileSync(file).length} bytes to eval-runs/${file.pathname.split("/").pop()}`);
