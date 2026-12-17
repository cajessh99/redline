// The "doesn't look like a contract" scan (lib/intake/contract-signals.ts): every contract Redline
// is tested on reads as one, and an interview guide and a recipe don't. The result page and the
// full-text panel say so when the scan finds no contract.
import { readdirSync, readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ReadingDesk } from "../../app/analysis/reading-desk.tsx";
import { NotAContract } from "../../app/analysis/not-a-contract.tsx";
import { FULL_DOCUMENT_COPY, FULL_TEXT_COPY } from "../../app/analysis/source-jump.ts";
import { findBannedWord } from "../../lib/copy/banned-words.ts";
import { NOT_A_CONTRACT_COPY } from "../../lib/copy/not-a-contract.ts";
import { CONTRACT_SIGNAL_THRESHOLD, contractSignalsIn, looksLikeContract } from "../../lib/intake/contract-signals.ts";
import { normaliseText } from "../../lib/intake/normalise.ts";

function textFiles(dir: URL): Array<[string, string]> {
  return readdirSync(dir)
    .filter((name) => name.endsWith(".txt"))
    .map((name) => [name, readFileSync(new URL(name, dir), "utf8")]);
}

const contracts = [
  ...textFiles(new URL("../../eval/gold-set/corpus/documents/", import.meta.url)),
  ...textFiles(new URL("../../eval/gold-set/fixtures/", import.meta.url)),
  ...textFiles(new URL("../fixtures/", import.meta.url)),
];
const notContracts = textFiles(new URL("../fixtures/not-a-contract/", import.meta.url));

describe("looksLikeContract", () => {
  it("has contracts and non-contracts to test on", () => {
    expect(contracts.length).toBeGreaterThanOrEqual(10);
    expect(notContracts.length).toBeGreaterThanOrEqual(2);
  });

  it.each(contracts)("reads %s as a contract", (_, text) => {
    expect(contractSignalsIn(normaliseText(text)).length, contractSignalsIn(text).join(", ")).toBeGreaterThanOrEqual(
      CONTRACT_SIGNAL_THRESHOLD,
    );
  });

  it.each(notContracts)("doesn't read %s as a contract", (_, text) => {
    expect(looksLikeContract(normaliseText(text))).toBe(false);
  });

  it("counts a kind of wording once however often it appears", () => {
    expect(contractSignalsIn("shall shall shall. The Client shall make payment.")).toEqual(["parties", "obligation", "payment"]);
  });
});

function desk(text: string): string {
  return renderToStaticMarkup(
    createElement(ReadingDesk, { storedText: text, party: "Student", flags: [], receipt: [], checkedRedLines: [], questions: null }),
  );
}

describe("the result page", () => {
  const guide = normaliseText(notContracts.find(([name]) => name === "interview-guide.txt")![1]);
  const contract = normaliseText(contracts.find(([name]) => name === "one-sided-services-agreement.txt")![1]);

  it("says a non-contract doesn't look like one, and calls its text the full document", () => {
    const html = desk(guide);
    expect(html).toContain(NOT_A_CONTRACT_COPY.heading.replace("'", "&#x27;"));
    expect(html).toContain(FULL_DOCUMENT_COPY.heading);
    expect(html).not.toContain(FULL_TEXT_COPY.heading);
  });

  it("shows no notice for a contract", () => {
    const html = desk(contract);
    expect(html).not.toContain("not-a-contract");
    expect(html).toContain(FULL_TEXT_COPY.heading);
  });

  it("uses the preview wording before a check", () => {
    const html = renderToStaticMarkup(createElement(NotAContract, { when: "preview" }));
    expect(html).toContain("Check that you picked the right file.");
  });
});

describe("not-a-contract copy", () => {
  it("uses no banned word", () => {
    for (const line of [...Object.values(NOT_A_CONTRACT_COPY), ...Object.values(FULL_DOCUMENT_COPY)]) {
      expect(findBannedWord(line), line).toBeNull();
    }
  });
});
