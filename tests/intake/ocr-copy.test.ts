// The opt-in text recognition copy (D15): no banned word in anything the reader sees, and the
// warning says what the reader needs to know before they rely on a quote from a scan.
import { describe, expect, it } from "vitest";
import { findBannedWord } from "../../lib/copy/banned-words.ts";
import {
  OCR_COPY,
  OCR_FAILURE_MESSAGES,
  OCR_MAX_PAGES,
  OCR_MIN_CONFIDENCE,
  OCR_MIN_WORDS,
  tooUnclear,
} from "../../lib/intake/ocr-copy.ts";

describe("OCR copy", () => {
  it("uses no banned word", () => {
    const all = [
      OCR_COPY.offer,
      OCR_COPY.button,
      OCR_COPY.working(2, 5),
      OCR_COPY.notice,
      OCR_COPY.acknowledge,
      OCR_COPY.acknowledgeProblem,
      ...Object.values(OCR_FAILURE_MESSAGES),
    ];
    for (const copy of all) expect(findBannedWord(copy), copy).toBeNull();
  });

  it("says the file stays on the computer and that recognition can misread words", () => {
    expect(OCR_COPY.offer).toMatch(/runs on your computer/);
    expect(OCR_COPY.offer).toMatch(/isn't uploaded/);
    expect(OCR_COPY.offer).toMatch(/misread words/);
    expect(OCR_COPY.notice).toMatch(/not proof that your page says the same/);
  });

  it("names the page limit and every failure has a next step", () => {
    expect(OCR_COPY.tooManyPages).toContain(String(OCR_MAX_PAGES));
    for (const message of Object.values(OCR_FAILURE_MESSAGES)) expect(message).toMatch(/paste the text below|Split it/);
  });

  it("refuses a scan when any page that carries text was read with low confidence", () => {
    // A clear typed scan read at 95; the 5x7 pixel fixture, which came back garbled, read at 74.
    const page = (confidence: number, words = OCR_MIN_WORDS) => ({ text: "word ".repeat(words), confidence });
    expect(tooUnclear([page(95)])).toBe(false);
    expect(tooUnclear([page(95), page(74)])).toBe(true);
    expect(tooUnclear([page(OCR_MIN_CONFIDENCE)])).toBe(false);
    expect(tooUnclear([page(Number.NaN)])).toBe(true);
    expect(OCR_COPY.unclear).toMatch(/too unclear/);
    expect(OCR_COPY.unclear).not.toMatch(/\d/);
  });

  it("leaves blank and near-empty pages out, unless every page is short", () => {
    const page = (confidence: number, words: number) => ({ text: "word ".repeat(words), confidence });
    // A clear contract whose last page is blank, or holds only signature lines.
    expect(tooUnclear([page(95, 300), page(94, 280), page(0, 0)])).toBe(false);
    expect(tooUnclear([page(95, 300), page(30, 6)])).toBe(false);
    // A garbled full page still refuses the file.
    expect(tooUnclear([page(95, 300), page(70, 250), page(20, 4)])).toBe(true);
    // A short scan with no full page is still checked.
    expect(tooUnclear([page(60, 8)])).toBe(true);
    expect(tooUnclear([page(92, 8)])).toBe(false);
  });
});
