// Runs every document in the gold set (eval/gold-set/corpus/manifest.json) through the same
// pipeline npm run smoke uses, scores the result, and saves the run to eval-runs/.
//
//   npm run eval    (loads .env.local when it exists)
//
// Same pipeline as smoke: normaliseText() on the document, defaultEnabledRedLines(), analyse() from
// lib/analysis/analyse.ts, and an OpenRouterClient built from OPENROUTER_API_KEY and
// OPENROUTER_MODEL. No app code, prompt or model setting is changed. The one addition is a wrapper
// around the model client that keeps a copy of each raw response, so groundedness can be measured
// over every quote the model returned, including the ones analyse() drops.
//
// Unlike smoke there is no fake model: an eval against a fake measures the fake. Without the two
// variables it says so and exits 1. It prints the model name, never the key.
import { mkdirSync, writeFileSync } from "node:fs";
import { analyse } from "../lib/analysis/analyse.ts";
import type { ModelClient, ModelRequest } from "../lib/analysis/model.ts";
import { OpenRouterClient } from "../lib/analysis/openrouter-client.ts";
import { defaultEnabledRedLines } from "../lib/red-lines/defaults.ts";
import { PARTY_BY_DOCUMENT } from "../eval/config.ts";
import { loadGoldSet } from "../eval/gold-set.ts";
import { renderReport } from "../eval/report.ts";
import { formatCount, quotesFromResponse, scoreRun, type DocumentOutcome, type ReturnedQuote } from "../eval/score.ts";

const GOLD_SET = "github.com/ankitvirmani/redline at c41170d (tests/corpus, tests/fixtures)";

const apiKey = process.env.OPENROUTER_API_KEY?.trim();
const modelName = process.env.OPENROUTER_MODEL?.trim();
if (!apiKey || !modelName) {
  const missing = [apiKey ? null : "OPENROUTER_API_KEY", modelName ? null : "OPENROUTER_MODEL"].filter(Boolean);
  console.error(`Not set: ${missing.join(", ")}. The eval needs the real model and does not run on a fake.`);
  process.exit(1);
}

/** Passes every call through unchanged and keeps the quotes in each raw response. */
class RecordingClient implements ModelClient {
  readonly quotes: ReturnedQuote[] = [];
  readonly inner: ModelClient;
  constructor(inner: ModelClient) {
    this.inner = inner;
  }
  async completeJson(request: ModelRequest): Promise<unknown> {
    const response = await this.inner.completeJson(request);
    this.quotes.push(...quotesFromResponse(request.schemaName, response));
    return response;
  }
}

const startedAt = new Date();
const documents = loadGoldSet();
const redLines = defaultEnabledRedLines();
const model = new OpenRouterClient({ apiKey, model: modelName });
const outcomes = new Map<string, DocumentOutcome>();
const seconds: Record<string, number> = {};

console.log(`Model: OpenRouter, model ${modelName}`);
console.log(`Red lines: ${redLines.map((r) => r.id).join(", ")}`);
console.log(`Documents: ${documents.length}`);
console.log("");

for (const doc of documents) {
  const party = PARTY_BY_DOCUMENT[doc.id];
  if (!party) throw new Error(`No party set for ${doc.id} in eval/config.ts`);
  const recorder = new RecordingClient(model);
  const began = Date.now();
  let outcome: DocumentOutcome;
  try {
    const result = await analyse({ text: doc.text, party, redLines }, { model: recorder });
    const took = (Date.now() - began) / 1000;
    outcome = result.ok
      ? {
          ok: true,
          seconds: took,
          returned: recorder.quotes,
          flags: result.flags.map(({ redLineId, tier, sourceSentence, offset }) => ({ redLineId, tier, sourceSentence, offset })),
        }
      : { ok: false, seconds: took, error: `${result.error.kind}: ${result.error.message}` };
  } catch (error) {
    outcome = { ok: false, seconds: (Date.now() - began) / 1000, error: error instanceof Error ? error.message : String(error) };
  }
  outcomes.set(doc.id, outcome);
  seconds[doc.id] = outcome.seconds;
  console.log(
    `${doc.id} (party ${JSON.stringify(party)}): ` +
      (outcome.ok ? `${outcome.flags.length} flag(s), ${outcome.returned.length} quote(s) returned` : `FAILED, ${outcome.error}`) +
      ` in ${outcome.seconds.toFixed(1)}s`,
  );
}

const score = scoreRun(documents, outcomes);
const header = {
  startedAt: startedAt.toISOString(),
  model: modelName,
  goldSet: GOLD_SET,
  redLineIds: redLines.map((r) => r.id),
  parties: PARTY_BY_DOCUMENT,
  seconds,
};
const report = renderReport(header, score);

const stamp = startedAt.toISOString().replace(/\.\d+Z$/, "Z").replaceAll(":", "-");
const dir = new URL("../eval-runs/", import.meta.url);
mkdirSync(dir, { recursive: true });
writeFileSync(new URL(`${stamp}.txt`, dir), report);
writeFileSync(
  new URL(`${stamp}.json`, dir),
  JSON.stringify({ ...header, score, outcomes: Object.fromEntries(outcomes) }, null, 2) + "\n",
);

console.log("");
console.log(report);
console.log(`Saved eval-runs/${stamp}.txt and eval-runs/${stamp}.json`);
console.log(
  `Recall ${formatCount(score.recall)}, groundedness ${formatCount(score.groundedness)}, ` +
    `${score.cleanDocuments.flags} flag(s) on clean documents, ${score.documents.failed.length} document(s) left out.`,
);
