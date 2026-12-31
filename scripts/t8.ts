// PRD T8: Redline against a general chatbot, on the 22 real contracts. The rules are in
// outputs/analyses/redline-t8-protocol.md.
//
//   node --env-file=.env.local scripts/t8.ts --estimate     price only, no model call
//   node --env-file=.env.local scripts/t8.ts --run          the paid run
//   node --env-file=.env.local scripts/t8.ts --resume <file>   paid: ask again only where the chatbot failed
//                                                          on a contract with a Severe mark
//   node scripts/t8.ts --score <file>                       score a saved run again, no model call
//   node scripts/t8.ts --publish <file>                     copy a run to eval-runs/ without the answers
//
// The chatbot is asked in plain text, with its default settings and no system prompt. Results are
// saved after every contract to eval/real-contracts/texts/, which is gitignored, because the answers
// quote most of each contract. The run stops if the first chatbot answer fails, or once the chatbot
// has cost MAX_DOLLARS, counting what a resumed run had already cost.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { fullCheck } from "../lib/analysis/full-check.ts";
import { OPENROUTER_CHAT_URL, OpenRouterClient } from "../lib/analysis/openrouter-client.ts";
import { normaliseText } from "../lib/intake/normalise.ts";
import { PRODUCT_RED_LINES } from "../lib/red-lines/defaults.ts";
import { loadContracts, loadText, TEXTS_DIR } from "../eval/real-contracts/set.ts";
import { scoreReal, type RealOutcome } from "../eval/real-score.ts";
import { shownFlagsFrom } from "../eval/score.ts";
import { marksQuoted, PLAIN_PROMPT, QUOTING_PROMPT, scoreAnswer, type Claim } from "../eval/t8.ts";

const CHATBOT = "openai/gpt-chat-latest";
/** With two answers of at most 16,000 tokens still to come, this keeps the total under $8. */
const MAX_DOLLARS = 7;
const MAX_ESTIMATE = 8;
/** Above the longest answer so far. Without it, OpenRouter wants credit for the model's full limit up front. */
const MAX_ANSWER_TOKENS = 16_000;

type Answer = { ok: true; model: string; answer: string; finish: string; cost: number; seconds: number } | { ok: false; error: string };
type Row = { contract: number; party: string; redline: RealOutcome; plain: Answer; quoting: Answer };
type Saved = { startedAt: string; chatbot: string; redlineModel: string; results: Row[]; score?: unknown };

const [mode, path] = process.argv.slice(2);
const onFile = ["--resume", "--score", "--publish"].includes(mode ?? "");
if ((!onFile && !["--estimate", "--run"].includes(mode ?? "")) || onFile !== (path !== undefined)) {
  console.error("Say which: --estimate, --run (paid), --resume <file> (paid), --score <file> or --publish <file>.");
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

if (mode === "--publish") {
  const saved = JSON.parse(readFileSync(path!, "utf8")) as Saved;
  const summary = score(saved.results) as Record<string, { perContract?: { contract: number; claims: Claim[]; severeNotQuoted: string[] }[] }>;
  const slim = (a: Answer) =>
    a.ok
      ? { ok: true, model: a.model, characters: a.answer.length, finish: a.finish, cost: a.cost, seconds: a.seconds }
      : { ok: false, error: a.error.match(/^HTTP \d+/)?.[0] ?? "failed" };
  const bareClaim = (c: Claim) => ({ traceable: c.traceable, quotes: c.quotes.map(({ how, start, end }) => ({ how, start, end })) });
  const bare = Object.fromEntries(
    Object.entries(summary).map(([arm, { perContract, ...totals }]) => [
      arm,
      perContract ? { ...totals, perContract: perContract.map((c) => ({ ...c, claims: c.claims.map(bareClaim) })) } : totals,
    ]),
  );
  const name = path!.split(/[\\/]/).pop()!;
  const results = saved.results.map((row) => ({ ...row, plain: slim(row.plain), quoting: slim(row.quoting) }));
  const note = "The chatbot's answers are left out: they quote most of each contract.";
  writeFileSync(new URL(`../eval-runs/${name}`, import.meta.url), JSON.stringify({ ...saved, note, results, score: bare }, null, 2) + "\n");
  console.log(`Wrote eval-runs/${name}`);
  process.exit(0);
}

const resumed = mode === "--resume" ? (JSON.parse(readFileSync(path!, "utf8")) as Saved) : null;
const severeIn = new Set(contracts.filter((c) => c.marks.some((m) => m.severity === "Severe")).map((c) => c.number));
const answersOf = (row: Row) => [row.plain, row.quoting];
const costOf = (rows: readonly Row[]) => rows.flatMap(answersOf).reduce((n, a) => n + (a.ok ? a.cost : 0), 0);
const unanswered = (row: Row) => severeIn.has(row.contract) && answersOf(row).some((a) => !a.ok);
const priceOf = async (model: string) => {
  const response = await fetch(`https://openrouter.ai/api/v1/models/${model}/endpoints`);
  const body = (await response.json()) as { data?: { endpoints?: { provider_name: string; pricing: { prompt: string; completion: string } }[] } };
  const endpoints = body.data?.endpoints ?? [];
  if (!endpoints.length) throw new Error(`No price found for ${model} (HTTP ${response.status})`);
  return endpoints.map((e) => ({ provider: e.provider_name, input: Number(e.pricing.prompt), output: Number(e.pricing.completion) }));
};
const prices = await priceOf(CHATBOT);
const dearest = { input: Math.max(...prices.map((p) => p.input)), output: Math.max(...prices.map((p) => p.output)) };
const toAsk = resumed ? contracts.filter((c) => resumed.results.some((row) => row.contract === c.number && unanswered(row))) : contracts;
const alreadySpent = costOf(resumed?.results ?? []);
const inputTokens = toAsk.reduce((n, c) => n + message(PLAIN_PROMPT(c.party), texts.get(c.number)!).length + message(QUOTING_PROMPT(c.party), texts.get(c.number)!).length, 0) / 4;
// The first seven contracts cost about $0.22 an answer, so about 6,500 output tokens each. 9,000 is the
// high end. A new run also allows 10 cents for Redline's own checks, which cost about $0.06.
const cost = (output: number) => alreadySpent + inputTokens * dearest.input + toAsk.length * 2 * output * dearest.output + (resumed ? 0 : 0.1);
console.log(`Chatbot ${CHATBOT}: ${prices.map((p) => `${p.provider} $${(p.input * 1e6).toFixed(2)} in, $${(p.output * 1e6).toFixed(2)} out per million tokens`).join("; ")}`);
console.log(`${toAsk.length * 2} chatbot answers at most, for contracts ${toAsk.map((c) => c.number).join(", ")}: about ${Math.round(inputTokens).toLocaleString("en-US")} input tokens.`);
console.log(`Expected total about $${cost(6500).toFixed(2)}, of which $${alreadySpent.toFixed(2)} is already spent. High estimate $${cost(9000).toFixed(2)}. It stops at $${MAX_DOLLARS.toFixed(2)}.`);
if (cost(6500) > MAX_ESTIMATE) {
  console.error(`The expected total is above $${MAX_ESTIMATE}. Nothing was run.`);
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
      body: JSON.stringify({ model: CHATBOT, messages: [{ role: "user", content: message(prompt, text) }], max_tokens: MAX_ANSWER_TOKENS, usage: { include: true } }),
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

const startedAt = resumed?.startedAt ?? new Date().toISOString();
mkdirSync(TEXTS_DIR, { recursive: true });
const file = resumed ? path! : fileURLToPath(new URL(`${startedAt.replace(/\.\d+Z$/, "Z").replaceAll(":", "-")}-t8.json`, TEXTS_DIR));
const saved: Saved = resumed ?? { startedAt, chatbot: CHATBOT, redlineModel, results: [] };
const save = () => writeFileSync(file, JSON.stringify(saved, null, 2) + "\n");
let answered = 0;
for (const { number, party } of toAsk) {
  const text = texts.get(number)!;
  const before = saved.results.find((row) => row.contract === number);
  const plain = before?.plain.ok ? before.plain : await askChatbot(PLAIN_PROMPT(party), text);
  if (!plain.ok && answered === 0) {
    console.error(`The first chatbot answer failed, so nothing else was run. ${plain.error.slice(0, 160)}`);
    process.exit(1);
  }
  answered++;
  const [quoting, redline] = await Promise.all([
    before?.quoting.ok ? before.quoting : askChatbot(QUOTING_PROMPT(party), text),
    before ? before.redline : askRedline(party, text),
  ]);
  if (before) Object.assign(before, { plain, quoting });
  else saved.results.push({ contract: number, party, redline, plain, quoting });
  save();
  const spent = costOf(saved.results);
  const say = (a: Answer) => (a.ok ? `${a.answer.length} characters` : `FAILED, ${a.error.slice(0, 160)}`);
  console.log(`${number} (${party}): Redline ${redline.ok ? `${redline.flags.length} flag(s)` : `FAILED, ${redline.error}`}; plain ${say(plain)}; quoting ${say(quoting)}; $${spent.toFixed(2)} in all`);
  if (spent >= MAX_DOLLARS) {
    console.error(`Stopped: the chatbot has cost $${spent.toFixed(2)}.`);
    break;
  }
}
saved.score = score(saved.results);
save();
print(saved.score as Record<string, unknown>);
console.log(`Saved ${file}`);
