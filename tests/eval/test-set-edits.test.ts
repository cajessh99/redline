import { expect, it } from "vitest";
import { carryMarks, contractPdf, marksCsv } from "../../eval/test-set-edits.ts";
import { parseCsv } from "../../eval/test-set.ts";
import { readPdf } from "../../lib/intake/pdf.ts";

const row = (n: number, sentence: string, red_line = "", tier = "", confirmed = "") => ({
  contract: "a", sentence_no: String(n), offset: "0", section: "", sentence, red_line, tier, note: "", confirmed,
});
const other = { ...row(1, "Other contract."), contract: "b" };
const rows = [
  row(1, "For [DURATION], you will not solicit.", "non-compete", "Moderate", "y"),
  row(2, "Fees rise.", "fee-escalators", "Minor", "y"),
  row(2, "Fees rise.", "unilateral-changes", "Moderate"),
  other,
];

it("moves marks onto new wording, clears their confirmation, and leaves the rest alone", () => {
  const text = "For 12 months, you will not solicit. Fees rise.";
  const result = carryMarks(rows, "a", text);
  expect(result.lost).toEqual([]);
  expect(result.check).toEqual(['non-compete (Moderate): "For 12 months, you will not solicit."']);
  expect(result.rows.map((r) => [r.contract, r.red_line, r.confirmed])).toEqual([
    ["a", "non-compete", ""], ["a", "fee-escalators", "y"], ["a", "unilateral-changes", ""], ["b", "", ""],
  ]);
  for (const r of result.rows.slice(0, 3)) expect(text.startsWith(r.sentence, Number(r.offset))).toBe(true);
  expect(parseCsv(marksCsv(result.rows))).toEqual(result.rows);
});

it("reports a marked sentence that is gone instead of dropping the mark", () => {
  expect(carryMarks(rows, "a", "Fees rise.").lost).toEqual(['non-compete (Moderate): "For [DURATION], you will not solicit."']);
});

it("writes a PDF that reads back as the contract, curly quotes and page breaks included", async () => {
  const body = "Provider’s “Work” — defined below — is delivered on time and in the agreed form. ".repeat(8).trim();
  const text = ["Services Agreement", ...Array.from({ length: 12 }, (_, i) => `${i + 1}. Part\n\n${body}`)].join("\n\n");
  const read = await readPdf(contractPdf(text));
  expect(read.ok && read.text.replace(/\s+/g, " ")).toBe(text.replace(/\s+/g, " "));
});
