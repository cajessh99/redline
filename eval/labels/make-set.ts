// Builds a label set of every shown flag in one eval run, in the shape eval/labels/index.html
// reads. Run: node eval/labels/make-set.ts <run file in eval-runs/> <set folder name> <commit>
// Each flag's quote is checked again against the stored text (the gold-set document after intake
// normalisation) at its offset; a flag that fails is left out and named on stderr.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { readManifest, GOLD_SET_DIR } from "../gold-set.ts";
import { normaliseText } from "../../lib/intake/normalise.ts";
import { PRODUCT_RED_LINES } from "../../lib/red-lines/defaults.ts";

const [runFile, setName, commit] = process.argv.slice(2);
if (!runFile || !setName || !/^[a-z0-9-]+$/.test(setName) || !commit) {
  console.error("Usage: node eval/labels/make-set.ts <run file> <set folder> <commit>");
  process.exit(1);
}

const ROOT = join(import.meta.dirname, "..", "..");
const run = JSON.parse(readFileSync(join(ROOT, "eval-runs", runFile), "utf8"));
const order = readManifest().map((entry) => entry.id);
const storedText = new Map(
  readManifest().map((entry) => [
    entry.id,
    normaliseText(readFileSync(new URL(entry.document, GOLD_SET_DIR), "utf8")),
  ]),
);
const titles = new Map<string, string>(PRODUCT_RED_LINES.map((redLine) => [redLine.id, redLine.title]));

type RunFlag = { redLineId: string; tier: string; sourceSentence: string; offset: number; document: string };

const shown: RunFlag[] = run.score.flags;
const kept = shown
  .filter((flag) => {
    const text = storedText.get(flag.document) ?? "";
    const ok = text.startsWith(flag.sourceSentence, flag.offset);
    if (!ok) console.error(`Left out: ${flag.document} at ${flag.offset}, quote not at its offset.`);
    return ok;
  })
  .sort((a, b) => order.indexOf(a.document) - order.indexOf(b.document) || a.offset - b.offset);

const flags = kept.map((flag, i) => {
  const text = storedText.get(flag.document)!;
  const breakBefore = text.lastIndexOf("\n\n", flag.offset);
  const start = breakBefore === -1 ? 0 : breakBefore + 2;
  const breakAfter = text.indexOf("\n\n", flag.offset + flag.sourceSentence.length);
  const paragraph = text.slice(start, breakAfter === -1 ? text.length : breakAfter);
  return {
    number: i + 1,
    document: flag.document,
    clauseType: titles.get(flag.redLineId) ?? flag.redLineId,
    redLineId: flag.redLineId,
    severity: flag.tier,
    quotedSentence: flag.sourceSentence,
    paragraph,
    quoteStartInParagraph: flag.offset - start,
  };
});

const dir = join(import.meta.dirname, setName);
mkdirSync(dir, { recursive: true });
writeFileSync(
  join(dir, "flags.json"),
  JSON.stringify(
    {
      run: runFile,
      commit,
      selection: `Every shown flag in ${runFile}, ${flags.length} of ${shown.length}.`,
      flags,
    },
    null,
    2,
  ) + "\n",
);
console.log(`${flags.length} of ${shown.length} flags written to ${join(dir, "flags.json")}`);
