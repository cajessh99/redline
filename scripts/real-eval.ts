// Runs the 22 real contracts through Redline's own analysis and scores them against PRD section 4.
//
//   node --env-file-if-exists=.env.local scripts/real-eval.ts --estimate   price only, no model call
//   node --env-file-if-exists=.env.local scripts/real-eval.ts --run        the paid run
//
// Add --sides to check each contract once as each party and ask no questions (PRD T5), or
// --questions to ask the thirty questions once and check no contract (PRD T6).
//
// Collect the texts first (scripts/real-collect.ts). Each contract is checked three times as the
// owner's party and once as the other party, with all eleven red lines, as a reader gets by
// default. The thirty questions for PRD T6 are then asked once each. Results go to eval-runs/<start>-real.json after every analysis, so a stopped run keeps
// what it paid for. Contract texts are never written there, only the quoted sentences.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { fullCheck } from "../lib/analysis/full-check.ts";
import { answer } from "../lib/analysis/answer.ts";
import type { ModelClient, ModelRequest } from "../lib/analysis/model.ts";
import { OpenRouterClient } from "../lib/analysis/openrouter-client.ts";
import { PRODUCT_RED_LINES } from "../lib/red-lines/defaults.ts";
import { normaliseText } from "../lib/intake/normalise.ts";
import { compareRuns, criteria, renderCriteria, scoreReal, type RealOutcome } from "../eval/real-score.ts";
import { loadContracts, loadText, OTHER_PARTY } from "../eval/real-contracts/set.ts";
import { loadQuestions, scoreQuestions, type AskedQuestion } from "../eval/real-contracts/questions.ts";
import { shownFlagsFrom } from "../eval/score.ts";

const mode = process.argv[2];
const sidesOnly = process.argv[3] === "--sides";
const questionsOnly = process.argv[3] === "--questions";
if (process.argv.length !== (sidesOnly || questionsOnly ? 4 : 3) || (mode !== "--estimate" && mode !== "--run")) {
  console.error("Say which: --estimate (no model call) or --run (paid), then --sides for one check per party or --questions for the questions alone.");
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
const jobs = (questionsOnly ? [] : contracts)
  .filter((c) => texts.has(c.number))
  .flatMap((c) => [
    ...(sidesOnly ? [1] : [1, 2, 3]).map((run) => ({ contract: c.number, run: `run-${run}`, party: c.party })),
    { contract: c.number, run: "other-party", party: OTHER_PARTY[c.number]! },
  ]);
const questions = sidesOnly ? [] : loadQuestions().filter((q) => texts.has(q.contract));
const partyOf = new Map(contracts.map((c) => [c.number, c.party]));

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
    await fullCheck({ text: texts.get(job.contract)!, party: job.party, redLines }, { model: measure }).catch(() => {});
    chars += measure.chars * 2;
  }
  for (const q of questions) {
    const measure = new Measure();
    await answer({ text: texts.get(q.contract)!, party: partyOf.get(q.contract)!, question: q.question }, { model: measure }).catch(() => {});
    chars += measure.chars;
  }
  // Each analysis is four calls (lib/analysis/full-check.ts): two checks, a look for gaps, and who
  // loses. Measure stops at the first two, and the other two send about as much again.
  const requests = jobs.length * 4 + questions.length;
  const response = await fetch(`https://openrouter.ai/api/v1/models/${model}/endpoints`);
  const body = (await response.json()) as {
    data?: { endpoints?: { provider_name: string; pricing: { prompt: string; completion: string } }[] };
  };
  const endpoint = body.data?.endpoints?.find((e) => /fireworks/i.test(e.provider_name));
  const input = chars / 4;
  // Each check or question makes one call, and a second when a quote has to be corrected.
  // Output, reasoning included, is a guess: 3,000 tokens a call expected, 12,000 at the high end.
  console.log(`${jobs.length} analyses of ${texts.size} contracts and ${questions.length} questions, about ${Math.round(input).toLocaleString("en-US")} input tokens on the first calls.`);
  if (!endpoint) {
    console.log(`No Fireworks price found for ${model} (HTTP ${response.status}).`);
    process.exit(1);
  }
  const inPrice = Number(endpoint.pricing.prompt);
  const outPrice = Number(endpoint.pricing.completion);
  const cost = (calls: number, output: number) => calls * (input * inPrice + requests * output * outPrice);
  console.log(`Fireworks price per million tokens: $${(inPrice * 1e6).toFixed(3)} in, $${(outPrice * 1e6).toFixed(3)} out.`);
  console.log(`Expected about $${cost(1.5, 3000).toFixed(2)}. High estimate $${cost(2, 12000).toFixed(2)}.`);
  process.exit(0);
}

const apiKey = process.env.OPENROUTER_API_KEY?.trim();
if (!apiKey) {
  console.error("OPENROUTER_API_KEY is not set.");
  process.exit(1);
}
const openRouter = new OpenRouterClient({ apiKey, model });
/** Every match the model proposed in the current analysis, so what the side check dropped can be read. */
type Proposed = { parties?: unknown; whoLoses?: unknown; matches: { redLineId: string; losingParty?: string; hurts?: string; sourceSentence?: string }[] };
let proposed: Proposed[] = [];
const client: ModelClient = {
  async completeJson(request) {
    const raw = await openRouter.completeJson(request);
    if (request.schemaName === "redline_who_loses") proposed.push({ whoLoses: { question: request.user.split("\n\nDocument text")[0], ...(raw as object) }, matches: [] });
    const { parties, redLines: entries = [] } = raw as { parties?: unknown; redLines?: { redLineId: string; matches: Proposed["matches"] }[] };
    if (parties) {
      const matches = entries.flatMap(({ redLineId, matches }) =>
        matches.map(({ losingParty, hurts, sourceSentence }) => ({ redLineId, losingParty, hurts, sourceSentence })),
      );
      proposed.push({ parties, matches });
    }
    return raw;
  },
};
const startedAt = new Date().toISOString();
const dir = new URL("../eval-runs/", import.meta.url);
const file = new URL(`${startedAt.replace(/\.\d+Z$/, "Z").replaceAll(":", "-")}-real.json`, dir);
mkdirSync(dir, { recursive: true });
type Saved = { contract: number; run: string; party: string; seconds: number; outcome: RealOutcome; proposed: Proposed[] };
const saved: Saved[] = [];
const asked: AskedQuestion[] = [];
const save = () =>
  writeFileSync(
    file,
    JSON.stringify({ startedAt, model, redLineIds: redLines.map((r) => r.id), results: saved, questions: asked }, null, 2) + "\n",
  );
for (const job of jobs) {
  const began = Date.now();
  proposed = [];
  let outcome: RealOutcome;
  try {
    const result = await fullCheck({ text: texts.get(job.contract)!, party: job.party, redLines }, { model: client });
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
  saved.push({ ...job, seconds: (Date.now() - began) / 1000, outcome, proposed });
  save();
  console.log(`${job.contract} ${job.run} (${job.party}): ${outcome.ok ? `${outcome.flags.length} flag(s)` : `FAILED, ${outcome.error}`}`);
}
for (const q of questions) {
  const outcome = await answer({ text: texts.get(q.contract)!, party: partyOf.get(q.contract)!, question: q.question }, { model: client });
  asked.push({ ...q, answer: outcome.ok ? { ok: true, result: outcome.result } : { ok: false, error: `${outcome.error.kind}: ${outcome.error.message}` } });
  save();
  console.log(`${q.contract} ${q.kind} "${q.question}": ${outcome.ok ? (outcome.result.kind === "answered" ? outcome.result.answer : "does not say") : `FAILED, ${outcome.error.message}`}`);
}
const questionScore = sidesOnly ? null : scoreQuestions(asked, texts);
if (questionsOnly && questionScore) {
  const { declined, answered, citesExpected, failed } = questionScore;
  console.log(`\nDeclined ${declined.count} of ${declined.of} questions the contracts do not answer. Answered ${answered.count} of ${answered.of} they do, ${citesExpected} citing the expected sentence. ${failed} failed.`);
}
const runNames = [...new Set(saved.map((s) => s.run))].filter((run) => run !== "other-party");
const outcomesOf = (run: string) => new Map(saved.filter((s) => s.run === run).map((s) => [s.contract, s.outcome]));
const runs = compareRuns(contracts, runNames.map(outcomesOf), outcomesOf("other-party"));
for (const run of runNames) {
  const score = scoreReal(contracts, texts, outcomesOf(run));
  console.log(`\n${run}${run === "run-1" ? " (the scored run)" : ""}\n${renderCriteria(criteria(score, null, questionScore, runs))}`);
}
console.log(`\nSaved ${readFileSync(file).length} bytes to eval-runs/${file.pathname.split("/").pop()}`);
