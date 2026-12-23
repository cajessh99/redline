import { describe, expect, it } from "vitest";
import type { PdfLine } from "../../lib/intake/pdf.ts";
import { idOf, sentencesOf, splitContracts } from "../../scripts/split-contracts.ts";

const page = (n: number, ...texts: string[]): PdfLine[] =>
  [`Sample Library Page ${n}`, ...texts].map((text, i) => ({ text, left: 72, right: 72 + text.length * 5, y: 700 - i * 14, fontSize: i === 1 ? 16 : 10 }));

const library = () => [
  page(1, "Contents", "1. Services Agreement — Client contracts", "2. Lease — Leases"),
  page(2, "1. Services Agreement", "Category: Client contracts", "1. Services", "Provider will do the", "work and Client will"),
  page(3, "pay for it.", "Signed: ____"),
  page(4, "2. Lease", "Category: Leases", "1. Rent", "Rent is due monthly.", "Signed: ____"),
];

describe("splitContracts", () => {
  it("starts a contract at a title with a category line, never at a numbered section", () => {
    expect(splitContracts(library()).map((c) => [idOf(c), c.category, c.firstPage, c.lastPage])).toEqual([
      ["01-services-agreement", "Client contracts", 2, 3],
      ["02-lease", "Leases", 4, 4],
    ]);
  });

  it("keeps a sentence whole across a page and leaves out the library's own lines", () => {
    const [first] = splitContracts(library());
    expect(first.text).toContain("Provider will do the work and Client will pay for it.");
    expect(first.text).toMatch(/^Services Agreement/);
    expect(first.text).toContain("Signed: ____");
    expect(first.text).not.toMatch(/Sample Library|Category:/);
  });

  it("does not start a contract at a title set no larger than the text under it", () => {
    const pages = library();
    pages[3] = pages[3].map((line) => ({ ...line, fontSize: 10 }));
    expect(() => splitContracts(pages)).toThrow("the pages give nothing");
  });

  it("refuses to split when a contract on the contents page is not found", () => {
    const pages = library();
    pages[3] = page(4, "2. Lease", "1. Rent", "Rent is due monthly.");
    expect(() => splitContracts(pages)).toThrow("Contract 2: the contents page lists 2. Lease (Leases), the pages give nothing.");
  });
});

it("gives every sentence at its exact offset, under its section heading", () => {
  const text = "Lease\n\n1. Rent\n\nRent is [AMOUNT]. It is due monthly.\n\nTenant agrees.";
  const sentences = sentencesOf(text);
  expect(sentences.map((s) => s.sentence)).toEqual(["Lease", "Rent is [AMOUNT].", "It is due monthly.", "Tenant agrees."]);
  expect(sentences.map((s) => s.section)).toEqual(["", "1. Rent", "1. Rent", "1. Rent"]);
  for (const { offset, sentence } of sentences) expect(text.startsWith(sentence, offset)).toBe(true);
});
