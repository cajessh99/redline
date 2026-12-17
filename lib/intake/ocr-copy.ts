// What the reader is told about opt-in text recognition of a scanned PDF (D15). Kept apart from
// ocr.ts so the check page can show this copy without loading the recognition library.

/** Pages read per file. Recognition runs on the reader's device and takes seconds per page. */
export const OCR_MAX_PAGES = 30;

/**
 * The lowest recognition confidence (0 to 100, as tesseract reports it) a page can have before the
 * scan is refused as too unclear (decided by the owner 2026-12-17). A clear scan of a typed contract
 * reads at about 95; the fixture drawn in a 5x7 pixel font, which came back garbled, reads at 74.
 * The number is never shown to the reader (D8, D15).
 */
export const OCR_MIN_CONFIDENCE = 85;

/** True when any page was read with less confidence than OCR_MIN_CONFIDENCE. */
export function tooUnclear(pageConfidences: readonly number[]): boolean {
  return pageConfidences.some((c) => !(c >= OCR_MIN_CONFIDENCE));
}

export const OCR_COPY = {
  offer:
    "redline can try to read this scan with text recognition. It runs on your computer, and the file isn't uploaded. Recognition can misread words, so you'll compare the text with your pages before you check anything.",
  button: "Read it anyway",
  starting: "Loading text recognition…",
  working: (page: number, total: number) => `Reading page ${page} of ${total}…`,
  notice:
    "redline read this text from images of the pages. It can contain misread words, and a quote redline shows is a quote from this text, not proof that your page says the same.",
  acknowledge:
    "I've compared this text with my pages, and I understand a misread word can change what a clause says.",
  acknowledgeProblem: "Tick the box first. redline won't check this text until you do.",
  tooManyPages: `That scan has more than ${OCR_MAX_PAGES} pages. Split it, or paste the text below.`,
  noText: "Text recognition found no words on those pages. Try a clearer scan, or paste the text below.",
  unclear:
    "This scan is too unclear to read reliably, and a misread word could change what a clause says. Try a sharper scan or a photo in good light, or paste the text below.",
  failed: "Text recognition didn't work on this file. Try a clearer scan, or paste the text below.",
} as const;

export type OcrFailure = "too_many_pages" | "no_text" | "unclear" | "failed";

export const OCR_FAILURE_MESSAGES: Record<OcrFailure, string> = {
  too_many_pages: OCR_COPY.tooManyPages,
  no_text: OCR_COPY.noText,
  unclear: OCR_COPY.unclear,
  failed: OCR_COPY.failed,
};
