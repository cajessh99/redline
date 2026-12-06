// The opt-in text recognition copy (D15): no banned word in anything the reader sees, and the
// warning says what the reader needs to know before they rely on a quote from a scan.
import { describe, expect, it } from "vitest";
import { findBannedWord } from "../../lib/copy/banned-words.ts";
import { OCR_COPY, OCR_FAILURE_MESSAGES, OCR_MAX_PAGES } from "../../lib/intake/ocr-copy.ts";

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
});
