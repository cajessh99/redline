// PRD T8: Redline against a general chatbot, on the 22 real contracts. The rules are in
// outputs/analyses/redline-t8-protocol.md.
//
//   node --env-file=.env.local scripts/t8.ts --estimate     price only, no model call
//   node --env-file=.env.local scripts/t8.ts --run          the paid run
//   node scripts/t8.ts --score eval-runs/<file>-t8.json     score a saved run again, no model call
//
// The chatbot is asked in plain text, with its default settings and no system prompt. Results are
// saved after every contract. The run stops if the first chatbot answer fails, or once the chatbot
// has cost MAX_DOLLARS. Contract texts are never saved, only what each arm quoted.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { fullCheck } from "../lib/analysis/full-check.ts";
import { OPENROUTER_CHAT_URL, OpenRouterClient } from "../lib/analysis/openrouter-client.ts";
import { normaliseText } from "../lib/intake/normalise.ts";
import { PRODUCT_RED_LINES } from "../lib/red-lines/defaults.ts";
import { loadContracts, loadText } from "../eval/real-contracts/set.ts";
import { scoreReal, type RealOutcome } from "../eval/real-score.ts";
import { shownFlagsFrom } from "../eval/score.ts";
import { marksQuoted, PLAIN_PROMPT, QUOTING_PROMPT, scoreAnswer, type Claim } from "../eval/t8.ts";

const CHATBOT = "openai/gpt-chat-latest";
const MAX_DOLLARS = 7.5;
const MAX_ESTIMATE = 8;

type Answer = { ok: true; model: string; answer: string; finish: string; cost: number; seconds: number } | { ok: false; error: string };
type Row = { contract: number; party: string; redline: RealOutcome; plain: Answer; quoting: Answer };
type Saved = { startedAt: string; chatbot: string; redlineModel: string; results: Row[]; score?: unknown };

const [mode, path] = process.argv.slice(2);
if (!["--estimate", "--run", "--score"].includes(mode ?? "") || (mode === "--score") !== (path !== undefined)) {
  console.error("Say which: --estimate, --run (paid), or --score <file>.");
  process.exit(1);
}
const contracts = loadContracts();
const texts = new Map(contracts.flatMap((c) => {
  const text = loadText(c.number);
  return text === null ? [] : [[c.number, normaliseText(text)] as const];
}));
const absent = contracts.filter((c) => !texts.has(c.number)).map((c) => c.number);
if (absent.length) {
  console.error(`No text collected for: ${absent.join(", ")}`);
  process.exit(1);
}
const message = (prompt: string, text: string) => `${prompt}\n\n${text}`;

function score(rows: readonly Row[]) {
  const summary: Record<string, unknown> = {};
  const outcomes = new Map(rows.map((r) => [r.contract, r.redline]));
  const real = scoreReal(contracts.filter((c) => outcomes.has(c.number)), texts, outcomes);
  summary.redline = { claims: real.agreed.of, untraceable: real.verbatim.of - real.verbatim.count, severe: real.severeRecall, failed: real.failed };
  for (const arm of ["plain", "quoting"] as const) {
    const total = { claims: 0, untraceable: 0, quotes: { exact: 0, loose: 0, missing: 0 }, severeQuoted: 0, severeOf: 0, claimsOnClean: 0, cutShort: 0, failed: [] as number[] };
    const perContract: { contract: number; claims: Claim[]; severeNotQuoted: string[] }[] = [];
    for (const row of rows) {
      const result = row[arm];
      if (!result.ok) {
        total.failed.push(row.contract);
        continue;
      }
      if (result.finish !== "stop") total.cutShort++;
      const contract = contracts.find((c) => c.number === row.contract)!;
      const text = texts.get(row.contract)!;
      const claims = scoreAnswer(text, result.answer);
      const severe = contract.marks.filter((m) => m.severity === "Severe").map((m) => m.sentence);
      const hits = marksQuoted(text, claims, severe);
      total.claims += claims.length;
      total.untraceable += claims.filter((c) => !c.traceable).length;
      for (const q of claims.flatMap((c) => c.quotes)) total.quotes[q.how]++;
      total.severeQuoted += hits.filter(Boolean).length;
      total.severeOf += severe.length;
      if (contract.marks.length === 0) total.claimsOnClean += claims.length;
      perContract.push({ contract: row.contract, claims, severeNotQuoted: severe.filter((_, i) => !hits[i]) });
    }
    summary[arm] = { ...total, perContract };
  }
  return summary;
}
const print = (summary: Record<string, unknown>) => {
  for (const [arm, { perContract: _, ...rest }] of Object.entries(summary as Record<string, { perContract?: unknown }>)) console.log(`${arm}: ${JSON.stringify(rest)}`);
};

if (mode === "--score") {
  const saved = JSON.parse(readFileSync(path!, "utf8")) as Saved;
  saved.score = score(saved.results);
  writeFileSync(path!, JSON.stringify(saved, null, 2) + "\n");
  print(saved.score as Record<string, unknown>);
  process.exit(0);
}

const priceOf = async (model: string) => {
  const response = await fetch(`https://openrouter.ai/api/v1/models/${model}/endpoints`);
  const body = (await response.json()) as { data?: { endpoints?: { provider_name: string; pricing: { prompt: string; completion: string } }[] } };
  const endpoints = body.data?.endpoints ?? [];
  if (!endpoints.length) throw new Error(`No price found for ${model} (HTTP ${response.status})`);
  return endpoints.map((e) => ({ provider: e.provider_name, input: Number(e.pricing.prompt), output: Number(e.pricing.completion) }));
};
const prices = await priceOf(CHATBOT);
const dearest = { input: Math.max(...prices.map((p) => p.input)), output: Math.max(...prices.map((p) => p.output)) };
const inputTokens = contracts.reduce((n, c) => n + message(PLAIN_PROMPT(c.party), texts.get(c.number)!).length + message(QUOTING_PROMPT(c.party), texts.get(c.number)!).length, 0) / 4;
// Output is a guess: 1,500 tokens an answer expected, 4,000 at the high end. Redline's own 22 checks
// cost about $0.06 (eval/real-contracts), and 10 cents is allowed for them.
const cost = (output: number) => inputTokens * dearest.input + contracts.length * 2 * output * dearest.output + 0.1;
console.log(`Chatbot ${CHATBOT}: ${prices.map((p) => `${p.provider} $${(p.input * 1e6).toFixed(2)} in, $${(p.output * 1e6).toFixed(2)} out per million tokens`).join("; ")}`);
console.log(`${contracts.length * 2} chatbot answers, about ${Math.round(inputTokens).toLocaleString("en-US")} input tokens, and ${contracts.length} Redline checks.`);
console.log(`Expected about $${cost(1500).toFixed(2)}. High estimate $${cost(4000).toFixed(2)}.`);
if (cost(4000) > MAX_ESTIMATE) {
  console.error(`The high estimate is above $${MAX_ESTIMATE}. Nothing was run.`);
  process.exit(1);
}
if (mode === "--estimate") process.exit(0);

const apiKey = process.env.OPENROUTER_API_KEY?.trim();
const redlineModel = process.env.OPENROUTER_MODEL?.trim();
if (!apiKey || !redlineModel) {
  console.error("OPENROUTER_API_KEY and OPENROUTER_MODEL must be set.");
  process.exit(1);
}
async function askChatbot(prompt: string, text: string): Promise<Answer> {
  const began = Date.now();
  try {
    const response = await fetch(OPENROUTER_CHAT_URL, {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ model: CHATBOT, messages: [{ role: "user", content: message(prompt, text) }], usage: { include: true } }),
      signal: AbortSignal.timeout(240_000),
    });
    const raw = await response.text();
    if (!response.ok) return { ok: false, error: `HTTP ${response.status}: ${raw.slice(0, 300)}` };
    const body = JSON.parse(raw) as { model?: string; usage?: { cost?: number }; choices?: { finish_reason?: string; message?: { content?: string } }[] };
    const choice = body.choices?.[0];
    if (!choice?.message?.content) return { ok: false, error: "The answer was empty" };
    return { ok: true, model: body.model ?? "", answer: choice.message.content, finish: choice.finish_reason ?? "", cost: body.usage?.cost ?? 0, seconds: (Date.now() - began) / 1000 };
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : String(error) };
  }
}
const redLines = [...PRODUCT_RED_LINES];
const openRouter = new OpenRouterClient({ apiKey, model: redlineModel });
async function askRedline(party: string, text: string): Promise<RealOutcome> {
  try {
    const result = await fullCheck({ text, party, redLines }, { model: openRouter });
    if (!result.ok) return { ok: false, error: `${result.error.kind}: ${result.error.message}` };
    return { ok: true, flags: shownFlagsFrom(result.flags), notMentioned: result.receipt.filter((l) => l.kind === "not_mentioned").map((l) => l.redLineId) };
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : String(error) };
  }
}

const startedAt = new Date().toISOString();
const dir = new URL("../eval-runs/", import.meta.url);
mkdirSync(dir, { recursive: true });
const file = new URL(`${startedAt.replace(/\.\d+Z$/, "Z").replaceAll(":", "-")}-t8.json`, dir);
const saved: Saved = { startedAt, chatbot: CHATBOT, redlineModel, results: [] };
const save = () => writeFileSync(file, JSON.stringify(saved, null, 2) + "\n");
let spent = 0;
for (const { number, party } of contracts) {
  const text = texts.get(number)!;
  const plain = await askChatbot(PLAIN_PROMPT(party), text);
  if (!plain.ok && saved.results.length === 0) {
    console.error(`The first chatbot answer failed, so nothing else was run. ${plain.error}`);
    process.exit(1);
  }
  const [quoting, redline] = await Promise.all([askChatbot(QUOTING_PROMPT(party), text), askRedline(party, text)]);
  saved.results.push({ contract: number, party, redline, plain, quoting });
  save();
  spent += (plain.ok ? plain.cost : 0) + (quoting.ok ? quoting.cost : 0);
  const say = (a: Answer) => (a.ok ? `${a.answer.length} characters` : `FAILED, ${a.error}`);
  console.log(`${number} (${party}): Redline ${redline.ok ? `${redline.flags.length} flag(s)` : `FAILED, ${redline.error}`}; plain ${say(plain)}; quoting ${say(quoting)}; $${spent.toFixed(2)} so far`);
  if (spent >= MAX_DOLLARS) {
    console.error(`Stopped: the chatbot has cost $${spent.toFixed(2)}.`);
    break;
  }
}
saved.score = score(saved.results);
save();
print(saved.score as Record<string, unknown>);
console.log(`Saved eval-runs/${file.pathname.split("/").pop()}`);
