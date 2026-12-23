// Splits one PDF that holds many contracts into one clean text file per contract, for the test set
// in PRD section 4 (eval/TEST-PLAN.md).
//
//   node scripts/split-contracts.ts <library.pdf> [output folder, default test-set/]
//
// A contract starts on a page whose first line is "<number>. <Title>", set larger than every other
// line on the page, and whose second line is "Category: <category>". Section headings inside a
// contract are numbered too, but they are smaller and have no category line, so they never start one. The starts are then checked against the PDF's own contents page: same
// numbers, titles and categories, in the same order. Any difference stops the split and writes
// nothing.
//
// Text comes from the product's own PDF code (lib/intake/pdf.ts) and normaliseText, so a sentence
// here is the sentence Redline would store. Three things belong to the library and not to a contract, and
// are left out: the running header or footer on every page, the contract's number in the library,
// and its category line. The number and category go in manifest.json instead, because a label in
// the text would be sent to the model as though the contract said it.
//
// Writes texts/NN-title.txt, manifest.json, and marks.csv: every sentence, with empty columns for
// the owner's marks. test-set/ is gitignored; the contracts are never committed.
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { normaliseText } from "../lib/intake/normalise.ts";
import { findPartyCandidates } from "../lib/intake/parties.ts";
import { linesFromItems, loadPdfJs, paragraphText, type PdfLine, type PdfTextItem } from "../lib/intake/pdf.ts";

export type ContentsEntry = { number: number; title: string; category: string };
export type SplitContract = ContentsEntry & { firstPage: number; lastPage: number; text: string };

const TITLE = /^(\d{1,3})\.\s+(\S.*)$/;
const CATEGORY = /^Category:\s*(\S.*)$/;
const CONTENTS_LINE = /^(\d{1,3})\.\s+(\S.*?)\s+—\s+(\S.*)$/;

const shape = (line: PdfLine) => line.text.replace(/\d+/g, "#").replace(/\s+/g, " ").trim();

/**
 * Drops lines printed on every page, ignoring digits so page numbers match. "Every page" and not
 * "most pages", because a signature block also repeats and belongs to the contract.
 */
export function withoutRunningLines(pages: PdfLine[][]): PdfLine[][] {
  if (pages.length < 2) return pages;
  const others = pages.slice(1).map((page) => new Set(page.map(shape)));
  const running = new Set(pages[0].map(shape).filter((line) => others.every((page) => page.has(line))));
  return pages.map((page) => page.filter((line) => !running.has(shape(line))));
}

/** The contents list printed before the first contract. */
export function readContents(pages: PdfLine[][]): ContentsEntry[] {
  return pages.flat().flatMap((line) => {
    const match = CONTENTS_LINE.exec(line.text.trim());
    return match ? [{ number: Number(match[1]), title: match[2], category: match[3].trim() }] : [];
  });
}

/** Cuts the pages into contracts, or throws when the starts and the contents page disagree. */
export function splitContracts(allPages: PdfLine[][]): SplitContract[] {
  const pages = withoutRunningLines(allPages);
  const starts = pages.flatMap((page, index) => {
    const title = TITLE.exec(page[0]?.text.trim() ?? "");
    const category = CATEGORY.exec(page[1]?.text.trim() ?? "");
    const largest = page.slice(1).every((line) => line.fontSize < page[0].fontSize);
    return title && category && largest
      ? [{ index, number: Number(title[1]), title: title[2], category: category[1].trim() }]
      : [];
  });
  if (starts.length === 0) throw new Error('No page starts with a larger "<number>. <Title>" and then "Category: ...".');

  const contents = readContents(pages.slice(0, starts[0].index));
  if (contents.length === 0) throw new Error("No contents list before the first contract to check the split against.");
  const name = (e?: ContentsEntry) => (e ? `${e.number}. ${e.title} (${e.category})` : "nothing");
  for (let i = 0; i < Math.max(starts.length, contents.length); i++) {
    if (name(starts[i]) !== name(contents[i])) {
      throw new Error(`Contract ${i + 1}: the contents page lists ${name(contents[i])}, the pages give ${name(starts[i])}.`);
    }
  }

  return starts.map(({ index, number, title, category }, i) => {
    const end = starts[i + 1]?.index ?? pages.length;
    const body = pages.slice(index, end);
    body[0] = [{ ...body[0][0], text: title }, ...body[0].slice(2)];
    return { number, title, category, firstPage: index + 1, lastPage: end, text: normaliseText(paragraphText(body)) };
  });
}

const SECTION = /^\d{1,2}\.\s+[^.]{1,80}$/;

/**
 * Every sentence with its section heading and its offset, so that
 * text.slice(offset, offset + length) is the sentence. Headings are not listed as sentences.
 */
export function sentencesOf(text: string): { offset: number; section: string; sentence: string }[] {
  const segmenter = new Intl.Segmenter("en", { granularity: "sentence" });
  let paragraphStart = 0;
  let section = "";
  return text.split("\n\n").flatMap((paragraph) => {
    const start = paragraphStart;
    paragraphStart += paragraph.length + 2;
    if (SECTION.test(paragraph) || paragraph === "Execution") {
      section = paragraph;
      return [];
    }
    return [...segmenter.segment(paragraph)].map(({ index, segment }) => ({
      offset: start + index,
      section,
      sentence: segment.trimEnd(),
    }));
  });
}

export const idOf = ({ number, title }: ContentsEntry) =>
  `${String(number).padStart(2, "0")}-${title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`;

const sha256 = (data: Uint8Array | string) => createHash("sha256").update(data).digest("hex");
const csv = (value: string | number) => `"${String(value).replaceAll('"', '""')}"`;

async function readLines(bytes: Uint8Array): Promise<PdfLine[][]> {
  const pdfjs = await loadPdfJs();
  const task = pdfjs.getDocument({ data: bytes.slice(), disableFontFace: true, verbosity: pdfjs.VerbosityLevel.ERRORS });
  const doc = await task.promise;
  try {
    const pages: PdfLine[][] = [];
    for (let n = 1; n <= doc.numPages; n++) {
      const { items } = await (await doc.getPage(n)).getTextContent();
      pages.push(linesFromItems(items.filter((item): item is PdfTextItem & (typeof items)[number] => "str" in item)));
    }
    return pages;
  } finally {
    await task.destroy();
  }
}

async function main() {
  const [source, out = "test-set"] = process.argv.slice(2);
  if (!source) {
    console.error("Usage: node scripts/split-contracts.ts <library.pdf> [output folder]");
    process.exit(1);
  }
  const marksFile = join(out, "marks.csv");
  if (existsSync(marksFile)) {
    console.error(`${marksFile} already exists and can hold hand marks. Move it away first; nothing was written.`);
    process.exit(1);
  }
  const bytes = new Uint8Array(readFileSync(source));
  const contracts = splitContracts(await readLines(bytes));

  mkdirSync(join(out, "texts"), { recursive: true });
  const documents = contracts.map(({ text, ...header }) => {
    const id = idOf(header);
    writeFileSync(join(out, "texts", `${id}.txt`), text + "\n");
    return {
      id,
      ...header,
      file: `texts/${id}.txt`,
      sha256: sha256(text),
      characters: text.length,
      placeholders: (text.match(/\[[^\]]+\]/g) ?? []).length,
      partyCandidates: findPartyCandidates(text),
      // Which side the reader is on. The owner fills this in; Redline never infers it (D10).
      party: null,
    };
  });
  writeFileSync(join(out, "manifest.json"), JSON.stringify({ sourceSha256: sha256(bytes), documents }, null, 2) + "\n");

  const rows = contracts.flatMap((contract) =>
    sentencesOf(contract.text).map(({ offset, section, sentence }, i) =>
      [idOf(contract), i + 1, offset, section, sentence, "", "", ""].map(csv).join(","),
    ),
  );
  // The byte order mark makes Excel read the curly quotes correctly.
  writeFileSync(marksFile, "\uFEFF" + ["contract,sentence_no,offset,section,sentence,red_line,tier,note", ...rows].join("\r\n") + "\r\n");

  for (const d of documents) {
    console.log(`${d.id}  pages ${d.firstPage}-${d.lastPage}  ${d.characters} characters  ${d.placeholders} placeholders  [${d.category}]`);
  }
  console.log(`${documents.length} contracts, matching the contents page. ${rows.length} sentences in ${marksFile}.`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main();
