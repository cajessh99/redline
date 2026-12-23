// Bringing the test set back in step after the owner edits a contract's text file: its rows in the
// marks file and its PDF copy. Pure; scripts/test-set.ts does the reading and writing.
import { buildPdf, pdfString, wrap, type PdfPage } from "../scripts/make-intake-fixtures.ts";
import { sentencesOf } from "../scripts/split-contracts.ts";

export const MARK_COLUMNS = ["contract", "sentence_no", "offset", "section", "sentence", "red_line", "tier", "note", "confirmed"];
type Row = Record<string, string>;

/**
 * Rebuilds one contract's rows from its new text. Marks stay with a sentence that did not change.
 * When the number of sentences is the same, a mark on a reworded sentence moves to the new wording
 * and its confirmation is cleared, because it was given for other words. `check` lists those.
 * `lost` lists marks with no sentence to go to; the caller must not save when there are any.
 */
export function carryMarks(rows: readonly Row[], contract: string, text: string) {
  const old = new Map<string, Row[]>();
  for (const row of rows.filter((r) => r.contract === contract)) {
    old.set(row.sentence_no, [...(old.get(row.sentence_no) ?? []), row]);
  }
  const waiting = [...old.values()];
  const fresh = sentencesOf(text);
  const sameCount = waiting.length === fresh.length;
  const used = new Set<Row[]>();
  const exact = fresh.map(({ sentence }, i) => {
    const group = [waiting[i], ...waiting].find((g) => g && !used.has(g) && g[0].sentence === sentence);
    if (group) used.add(group);
    return group;
  });
  const check: string[] = [];
  const updated = fresh.flatMap(({ offset, section, sentence }, i) => {
    let group = exact[i];
    const reworded = !group && sameCount && !used.has(waiting[i]);
    if (reworded) used.add((group = waiting[i]));
    const base = { contract, sentence_no: String(i + 1), offset: String(offset), section, sentence };
    return (group ?? [{}]).map((row: Row): Row => {
      const marked = Boolean(row.red_line || row.tier);
      if (reworded && marked) check.push(`${row.red_line} (${row.tier}): "${sentence}"`);
      return { red_line: "", tier: "", note: "", ...row, ...base, confirmed: reworded ? "" : (row.confirmed ?? "") };
    });
  });
  const lost = waiting
    .filter((group) => !used.has(group))
    .flatMap((group) => group.filter((row) => row.red_line || row.tier).map((row) => `${row.red_line} (${row.tier}): "${row.sentence}"`));
  const first = rows.findIndex((row) => row.contract === contract);
  const others = rows.filter((row) => row.contract !== contract);
  const at = first === -1 ? others.length : first;
  return { rows: [...others.slice(0, at), ...updated, ...others.slice(at)], check, lost };
}

export function marksCsv(rows: readonly Row[]): string {
  const line = (cells: string[]) => cells.map((cell) => `"${cell.replaceAll('"', '""')}"`).join(",");
  return "\uFEFF" + [MARK_COLUMNS.join(","), ...rows.map((row) => line(MARK_COLUMNS.map((c) => row[c] ?? "")))].join("\r\n") + "\r\n";
}

// PDF text here is Windows-1252, one byte a character.
const BYTE_OF = new Map(
  Array.from({ length: 256 }, (_, byte) => [new TextDecoder("windows-1252").decode(Uint8Array.of(byte)), String.fromCharCode(byte)]),
);

/** A plain PDF of a contract: a larger title, section headings, wrapped text. */
export function contractPdf(text: string): Uint8Array {
  const pages: PdfPage[] = [];
  let ops: string[] = [];
  let y = 730;
  text.split("\n\n").forEach((paragraph, i) => {
    const heading = /^(\d{1,2}\.\s+[^.]{1,80}|Execution)$/.test(paragraph);
    const size = i === 0 ? 16 : heading ? 11 : 9;
    const lines = wrap(paragraph, i === 0 ? 55 : 100);
    // A heading is never left alone at the foot of a page.
    if (y - lines.length * 12 - (heading ? 24 : 0) < 60) {
      pages.push({ content: ops.join("\n") });
      ops = [];
      y = 730;
    }
    for (const line of lines) {
      const bytes = [...line].map((character) => {
        const byte = BYTE_OF.get(character);
        if (byte === undefined) throw new Error(`The PDF cannot show the character "${character}".`);
        return byte;
      });
      ops.push(`BT /F1 ${size} Tf 60 ${y} Td ${pdfString(bytes.join(""))} Tj ET`);
      y -= i === 0 ? 20 : 12;
    }
    y -= 10;
  });
  pages.push({ content: ops.join("\n") });
  return buildPdf(pages);
}
