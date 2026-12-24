// Collects the text of the 22 real contracts and checks the owner's marks against it.
//
//   node scripts/real-collect.ts
//
// PDFs go through the product's own PDF reader. Web pages are reduced to their visible text, as a
// reader would copy it. Texts land in eval/real-contracts/texts/, which is gitignored. A contract
// already collected is not fetched again, so a page the script cannot fetch can be saved there by
// hand: NN.pdf, NN.html or NN.txt. No model is called.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { loadContracts, loadText, TEXTS_DIR, textFile } from "../eval/real-contracts/set.ts";
import { loadQuestions, questionProblem } from "../eval/real-contracts/questions.ts";
import { htmlToText, locate } from "../eval/real-contracts/text.ts";
import { normaliseText } from "../lib/intake/normalise.ts";
import { readPdf } from "../lib/intake/pdf.ts";

mkdirSync(TEXTS_DIR, { recursive: true });

async function toText(bytes: Uint8Array): Promise<string> {
  if (new TextDecoder("latin1").decode(bytes.slice(0, 1024)).includes("%PDF-")) {
    const read = await readPdf(bytes);
    if (!read.ok) throw new Error(`the PDF reader refused it: ${read.reason}`);
    return read.text;
  }
  const utf8 = new TextDecoder("utf-8").decode(bytes);
  // Older filings are Windows-1252. Read as UTF-8, their quote marks become U+FFFD.
  return htmlToText(utf8.includes("\uFFFD") ? new TextDecoder("windows-1252").decode(bytes) : utf8);
}

const contracts = loadContracts();
const failed: string[] = [];
for (const c of contracts) {
  if (loadText(c.number) !== null) continue;
  const id = String(c.number).padStart(2, "0");
  try {
    const saved = ["pdf", "html"].map((ext) => new URL(`${id}.${ext}`, TEXTS_DIR)).find((f) => existsSync(f));
    let bytes: Uint8Array;
    if (saved) {
      bytes = new Uint8Array(readFileSync(saved));
    } else {
      const response = await fetch(c.url, {
        headers: { "User-Agent": "redline-eval/1.0", Accept: "text/html,application/pdf,*/*" },
        signal: AbortSignal.timeout(60_000),
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      bytes = new Uint8Array(await response.arrayBuffer());
    }
    const text = await toText(bytes);
    if (text.length < 500) throw new Error(`only ${text.length} characters of text`);
    writeFileSync(textFile(c.number), text);
  } catch (error) {
    failed.push(`${id} ${c.name}: ${error instanceof Error ? error.message : String(error)}\n   ${c.url}`);
  }
}

let exact = 0;
let loose = 0;
const missing: string[] = [];
for (const c of contracts) {
  const text = loadText(c.number);
  if (text === null) continue;
  const stored = normaliseText(text);
  const counts = { exact: 0, loose: 0, missing: 0 };
  for (const mark of c.marks) {
    const { how } = locate(stored, mark.sentence);
    counts[how]++;
    if (how === "missing") missing.push(`${c.number} [${mark.redLine}] ${mark.sentence}`);
  }
  exact += counts.exact;
  loose += counts.loose;
  const words = stored.split(/\s+/).length;
  console.log(
    `${String(c.number).padStart(2)} ${c.name}: ${words} words (listed ${c.approxWords}); marks ` +
      `${counts.exact} exact, ${counts.loose} differ in spacing, case or punctuation, ${counts.missing} not found`,
  );
}
console.log(`\nMarks: ${exact} exact, ${loose} loose, ${missing.length} not found.`);
if (missing.length) console.log(`\nNot found:\n${missing.join("\n")}`);
const misfits = loadQuestions().flatMap((q) => {
  const text = loadText(q.contract);
  const problem = text === null ? "no text collected" : questionProblem(q, text);
  return problem ? [`${q.contract} "${q.question}": ${problem}`] : [];
});
console.log(`\nQuestions that do not fit their contract: ${misfits.length}${misfits.length ? `\n${misfits.join("\n")}` : ""}`);
if (failed.length) {
  console.log(`\nNot collected (${failed.length}):\n${failed.join("\n")}`);
  process.exitCode = 1;
}
