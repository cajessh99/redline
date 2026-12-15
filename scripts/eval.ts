// Runs every document in the gold set (eval/gold-set/corpus/manifest.json) through the same
// pipeline npm run smoke uses, scores the result, and saves the run to eval-runs/.
//
//   npm run eval                    five default red lines, as smoke runs (loads .env.local)
//   npm run eval -- --all-red-lines all eleven product red lines switched on (also: npm run eval:all)
//
// The all-eleven run is a separate measurement, saved with an "-all-red-lines" suffix. It shows how
// the analysis does on the gold types the defaults leave out. It is not what a reader gets by
// default: a reader has to switch six red lines on to get it. Nothing else differs between the two.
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
import { defaultEnabledRedLines, PRODUCT_RED_LINES } from "../lib/red-lines/defaults.ts";
import { inScopeGoldTypes, PARTY_BY_DOCUMENT } from "../eval/config.ts";
import { loadGoldSet } from "../eval/gold-set.ts";
import { renderReport } from "../eval/report.ts";
import { formatCount, quotesFromResponse, scoreRun, type DocumentOutcome, type ReturnedQuote } from "../eval/score.ts";

const allRedLines = process.argv.includes("--all-red-lines");
const unknown = process.argv.slice(2).filter((arg) => arg !== "--all-red-lines");
if (unknown.length > 0) {
  console.error(`Unknown argument: ${unknown.join(" ")}. The only option is --all-red-lines.`);
  process.exit(1);
}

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
const redLines = allRedLines ? [...PRODUCT_RED_LINES] : defaultEnabledRedLines();
const redLineIds = redLines.map((r) => r.id);
const model = new OpenRouterClient({ apiKey, model: modelName });
const outcomes = new Map<string, DocumentOutcome>();
const seconds: Record<string, number> = {};

console.log(`Model: OpenRouter, model ${modelName}`);
console.log(`Red lines (${allRedLines ? "ALL ELEVEN switched on" : "the five defaults"}): ${redLineIds.join(", ")}`);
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

const score = scoreRun(documents, outcomes, inScopeGoldTypes(redLineIds));
const header = {
  startedAt: startedAt.toISOString(),
  model: modelName,
  goldSet: GOLD_SET,
  redLineSet: allRedLines ? ("all" as const) : ("defaults" as const),
  redLineIds,
  parties: PARTY_BY_DOCUMENT,
  seconds,
};
const report = renderReport(header, score);

const stamp =
  startedAt.toISOString().replace(/\.\d+Z$/, "Z").replaceAll(":", "-") + (allRedLines ? "-all-red-lines" : "");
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
  `Recall ${formatCount(score.recall)} (special characters ${formatCount(score.recallByCharClass.withAny)}, none ${formatCount(score.recallByCharClass.withNone)}), groundedness ${formatCount(score.groundedness)}, ` +
    `${score.cleanDocuments.flags} flag(s) on clean documents, ${score.documents.failed.length} document(s) left out.`,
);
