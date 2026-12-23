// Runs and scores the PRD section 4 test set (eval/TEST-PLAN.md).
//
//   npm run test-set -- check              are the marks ready?
//   npm run test-set -- update             after editing a file in texts/: its marks and PDF follow
//   npm run test-set -- run                three runs of every contract (calls the model)
//   npm run test-set -- score              scores the newest runs and writes the review file
//
//   --side other   the other party's side, marked in marks-other-side.csv
//   --dir <path>   the folder holding manifest.json, when it is not found by itself
//
// Everything it writes goes in runs/ beside the manifest, because it quotes the contracts. A run
// does not start until at least one sentence is marked, so the marks
// always come before Redline's output.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { analyse, type AnalysisResult } from "../lib/analysis/analyse.ts";
import type { ModelClient } from "../lib/analysis/model.ts";
import { OpenRouterClient } from "../lib/analysis/openrouter-client.ts";
import { normaliseText } from "../lib/intake/normalise.ts";
import { readPdf } from "../lib/intake/pdf.ts";
import { PRODUCT_RED_LINES } from "../lib/red-lines/defaults.ts";
import {
  answerKeyNote,
  flagKey,
  flagsToReview,
  parseCsv,
  parseMarks,
  renderTestReport,
  scoreTestRun,
  type Mark,
  type Outcomes,
  type Review,
  type TestDocument,
} from "../eval/test-set.ts";
import { carryMarks, contractPdf, marksCsv } from "../eval/test-set-edits.ts";
import { TEST_SET_PARTIES } from "../eval/test-set-parties.ts";

const RUNS = 3;
const ATTEMPTS = 3;
const FOLDERS = ["redline-test-set/test-set", "redline-test-set", "test-set"];

type Side = "reader" | "other";
type RunFile = {
  startedAt: string;
  model: string;
  commit: string;
  side: Side;
  marksSha256: string;
  textsSha256: string;
  retries: string[];
  runs: Outcomes[];
};

const sha256 = (text: string) => createHash("sha256").update(text).digest("hex");
const csvCell = (value: string | number) => `"${String(value).replaceAll('"', '""')}"`;

export function findFolder(root: string, given?: string): string {
  const folder = (given ? [given] : FOLDERS.map((f) => join(root, f))).find((f) => existsSync(join(f, "manifest.json")));
  if (!folder) throw new Error(`No manifest.json in ${given ?? FOLDERS.join(", ")}. Pass --dir "<folder>".`);
  return folder;
}

export function load(dir: string, side: Side) {
  const manifest = JSON.parse(readFileSync(join(dir, "manifest.json"), "utf8").replace(/^\uFEFF/, ""));
  const field = side === "other" ? "otherParty" : "party";
  const problems: string[] = [];
  const documents: TestDocument[] = manifest.documents.map((d: Record<string, string | null>) => {
    const text = normaliseText(readFileSync(join(dir, d.file!), "utf8").replace(/^\uFEFF/, ""));
    if (sha256(text) !== d.sha256) problems.push(`${d.id}: the text file has changed. Run: npm run test-set -- update`);
    const party = d[field]?.trim() || TEST_SET_PARTIES[d.id!]?.[field] || "";
    if (!party) problems.push(`${d.id}: "${field}" is not set in manifest.json or eval/test-set-parties.ts`);
    return { id: d.id!, category: d.category!, party, text };
  });
  const marksFile = join(dir, side === "other" ? "marks-other-side.csv" : "marks.csv");
  let marksText = "";
  let marks: Mark[] = [];
  if (!existsSync(marksFile)) problems.push(`${marksFile} does not exist`);
  else {
    marksText = readFileSync(marksFile, "utf8");
    try {
      marks = parseMarks(marksText, documents);
      if (marks.length === 0) problems.push(`${marksFile} has no marks yet. Mark it before running anything.`);
    } catch (error) {
      problems.push((error as Error).message);
    }
  }
  const edited: string[] = manifest.documents.filter((d: { edited?: boolean }) => d.edited).map((d: { id: string }) => d.id);
  const textsSha256 = sha256(documents.map((d) => sha256(d.text)).join());
  return { documents, marks, marksSha256: sha256(marksText), textsSha256, edited, problems };
}

/**
 * After the owner edits files in texts/: moves the marks onto the new sentences, rebuilds each
 * edited contract's PDF, and records the new checksum. Writes nothing if any mark would be lost.
 */
export async function update(dir: string, log: (line: string) => void = console.log): Promise<void> {
  const manifestFile = join(dir, "manifest.json");
  const manifest = JSON.parse(readFileSync(manifestFile, "utf8").replace(/^\uFEFF/, ""));
  const files = ["marks.csv", "marks-other-side.csv"].map((name) => join(dir, name)).filter((file) => existsSync(file));
  const marks = new Map(files.map((file) => [file, parseCsv(readFileSync(file, "utf8"))]));
  const pdfs = new Map<string, Uint8Array>();
  const lost: string[] = [];
  const notes: string[] = [];
  for (const d of manifest.documents) {
    const text = normaliseText(readFileSync(join(dir, d.file), "utf8").replace(/^\uFEFF/, ""));
    if (sha256(text) === d.sha256) continue;
    if (text.includes("\uFFFD")) throw new Error(`${d.file} is not saved as UTF-8. Save it again with UTF-8 encoding.`);
    for (const [file, rows] of marks) {
      const carried = carryMarks(rows, d.id, text);
      marks.set(file, carried.rows);
      lost.push(...carried.lost.map((mark) => `${d.id}: ${mark}`));
      notes.push(...carried.check.map((mark) => `  check this mark, its sentence changed: ${mark}`));
    }
    const pdf = contractPdf(text);
    const read = await readPdf(pdf);
    // The PDF has to say exactly what the text says. Paragraph breaks at a page edge can differ.
    const flat = (s: string) => s.replace(/\s+/g, " ");
    if (!read.ok || flat(read.text) !== flat(text)) throw new Error(`${d.id}: the new PDF does not read back as the text file.`);
    pdfs.set(join(dir, "pdfs", `${d.id}.pdf`), pdf);
    Object.assign(d, { sha256: sha256(text), characters: text.length, placeholders: (text.match(/\[[^\]]+\]/g) ?? []).length, edited: true });
    notes.unshift(`${d.id}: marks, checksum and PDF updated, ${d.placeholders} blanks left`);
  }
  if (lost.length) {
    throw new Error(`Nothing was written. These marks have no matching sentence in the edited text; clear them in the marks file, then mark the new wording:\n${lost.join("\n")}`);
  }
  if (pdfs.size === 0) return log("No text file has changed.");
  mkdirSync(join(dir, "pdfs"), { recursive: true });
  // The marks go first: they are what a locked file (open in Excel) would stop.
  for (const [file, rows] of marks) writeFileSync(file, marksCsv(rows));
  for (const [file, pdf] of pdfs) writeFileSync(file, pdf);
  writeFileSync(manifestFile, JSON.stringify(manifest, null, 2) + "\n");
  for (const note of notes) log(note);
}

/** Runs every contract `runs` times. A failed call is tried again and logged; `save` runs after each contract. */
export async function runAll(
  documents: readonly TestDocument[],
  model: ModelClient,
  save: (runs: Outcomes[], retries: string[]) => void,
  log: (line: string) => void = console.log,
  runs = RUNS,
) {
  const all: Outcomes[] = [];
  const retries: string[] = [];
  for (let run = 1; run <= runs; run++) {
    const outcomes: Outcomes = {};
    all.push(outcomes);
    for (const doc of documents) {
      let result: AnalysisResult;
      for (let attempt = 1; ; attempt++) {
        result = await analyse({ text: doc.text, party: doc.party, redLines: [...PRODUCT_RED_LINES] }, { model });
        if (result.ok || attempt === ATTEMPTS) break;
        retries.push(`run ${run}, ${doc.id}, attempt ${attempt}: ${result.error.kind}: ${result.error.message}`);
      }
      outcomes[doc.id] = result;
      save(all, retries);
      // Counts only: seeing the flags here would undo a blind re-mark.
      log(`run ${run} of ${runs}, ${doc.id}: ${result.ok ? "done" : `FAILED, ${result.error.message}`}`);
    }
  }
}

/** Writes the review file, keeping answers already given, and returns those answers. */
export function updateReview(file: string, runs: readonly Outcomes[], marks: readonly Mark[]): Review {
  const review: Review = new Map();
  if (existsSync(file)) {
    for (const row of parseCsv(readFileSync(file, "utf8"))) {
      const answer = (row.agree ?? "").trim().toLowerCase();
      if (!answer) continue;
      if (!["y", "yes", "n", "no"].includes(answer)) throw new Error(`${file}: "${row.agree}" is not y or n`);
      const place = { document: row.contract, redLineId: row.red_line, offset: Number(row.offset), sentence: row.sentence };
      review.set(flagKey(place), answer.startsWith("y"));
    }
  }
  // Redline's tier is left out so it cannot sway the answer.
  const rows = flagsToReview(runs, marks).map((flag) => {
    const answer = review.get(flagKey(flag));
    return [flag.document, flag.redLineId, flag.offset, flag.sentence, answer === undefined ? "" : answer ? "y" : "n"].map(csvCell).join(",");
  });
  writeFileSync(file, "\uFEFF" + ["contract,red_line,offset,sentence,agree", ...rows].join("\r\n") + "\r\n");
  return review;
}

function currentCommit(root: string): string {
  try {
    const git = (...args: string[]) => execFileSync("git", args, { cwd: root, encoding: "utf8" }).trim();
    return git("rev-parse", "HEAD") + (git("status", "--porcelain") ? " with uncommitted changes" : "");
  } catch {
    return "unknown";
  }
}

async function main() {
  const { positionals, values } = parseArgs({
    allowPositionals: true,
    options: { side: { type: "string", default: "reader" }, dir: { type: "string" } },
  });
  const command = positionals[0];
  const side = values.side as Side;
  if (!["check", "update", "run", "score"].includes(command) || !["reader", "other"].includes(side)) {
    throw new Error("Usage: npm run test-set -- check|update|run|score [--side other] [--dir <folder>]");
  }
  const root = fileURLToPath(new URL("..", import.meta.url));
  const dir = findFolder(root, values.dir);
  if (command === "update") return update(dir);
  const { documents, marks, marksSha256, textsSha256, edited, problems } = load(dir, side);
  if (problems.length) throw new Error(`Not ready (${dir}):\n${problems.join("\n")}`);
  const runsDir = join(dir, "runs");

  if (command === "check") {
    const severe = marks.filter((mark) => mark.tier === "Severe").length;
    const clean = documents.filter((d) => !marks.some((mark) => mark.document === d.id)).length;
    const untested = PRODUCT_RED_LINES.filter((r) => !marks.some((mark) => mark.redLineId === r.id)).map((r) => r.id);
    console.log(`Ready. ${documents.length} contracts, ${marks.length} marks, ${side} side.`);
    const note = answerKeyNote(marks);
    if (note) console.log(note.replaceAll("*", ""));
    console.log(`Severe marks: ${severe}${severe < 10 ? " (fewer than 10, so Severe recall is reported without a percentage)" : ""}`);
    console.log(`Contracts with no match: ${clean}${clean < 5 ? " (T4 needs at least 5)" : ""}`);
    console.log(`Red lines with no marks, so recall is not tested: ${untested.join(", ") || "none"}`);
    return;
  }

  if (command === "run") {
    const apiKey = process.env.OPENROUTER_API_KEY?.trim();
    const modelName = process.env.OPENROUTER_MODEL?.trim();
    if (!apiKey || !modelName) throw new Error("OPENROUTER_API_KEY and OPENROUTER_MODEL have to be set in .env.local.");
    const startedAt = new Date().toISOString();
    const header = { startedAt, model: modelName, commit: currentCommit(root), side, marksSha256, textsSha256 };
    const file = join(runsDir, `${startedAt.replace(/\.\d+Z$/, "Z").replaceAll(":", "-")}-${side}.json`);
    mkdirSync(runsDir, { recursive: true });
    console.log(`Model ${modelName}. Commit ${header.commit}. ${documents.length} contracts, ${RUNS} runs, ${side} side.`);
    await runAll(documents, new OpenRouterClient({ apiKey, model: modelName }), (runs, retries) =>
      writeFileSync(file, JSON.stringify({ ...header, retries, runs } satisfies RunFile, null, 2) + "\n"),
    );
    console.log(`Saved ${file}. Next: npm run test-set -- score${side === "other" ? " --side other" : ""}`);
    return;
  }

  const newest = (existsSync(runsDir) ? readdirSync(runsDir) : []).filter((f) => f.endsWith(`Z-${side}.json`)).sort().at(-1);
  if (!newest) throw new Error(`No ${side}-side runs in ${runsDir} yet.`);
  const saved = JSON.parse(readFileSync(join(runsDir, newest), "utf8")) as RunFile;
  if (saved.runs.length !== RUNS || saved.runs.some((run) => Object.keys(run).length !== documents.length)) {
    throw new Error(`${newest} stopped before it finished. Run it again.`);
  }
  if (saved.textsSha256 !== textsSha256) throw new Error(`The contracts have changed since ${newest}. Run it again.`);
  const base = join(runsDir, newest.replace(/\.json$/, ""));
  const review = updateReview(`${base}-review.csv`, saved.runs, marks);
  const scores = saved.runs.map((outcomes) => scoreTestRun(documents, marks, outcomes, review));
  const report = renderTestReport({ ...saved, marksChanged: saved.marksSha256 !== marksSha256, answerKey: answerKeyNote(marks), edited }, scores);
  writeFileSync(`${base}-report.md`, report);
  console.log(report);
  console.log(`Saved ${base}-report.md`);
  if (scores.some((score) => score.unreviewed)) {
    console.log(`Put y or n in the agree column of ${base}-review.csv, then score again.`);
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await main().catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  });
}
