// What the reader is told about opt-in text recognition of a scanned PDF (D15). Kept apart from
// ocr.ts so the check page can show this copy without loading the recognition library.

/** Pages read per file. Recognition runs on the reader's device and takes seconds per page. */
export const OCR_MAX_PAGES = 30;

export const OCR_COPY = {
  offer:
    "Redline can try to read this scan with text recognition. It runs on your computer, and the file isn't uploaded. Recognition can misread words, so you'll compare the text with your pages before you check anything.",
  button: "Read it anyway",
  starting: "Loading text recognition…",
  working: (page: number, total: number) => `Reading page ${page} of ${total}…`,
  notice:
    "Redline read this text from images of the pages. It can contain misread words, and a quote Redline shows is a quote from this text, not proof that your page says the same.",
  acknowledge:
    "I've compared this text with my pages, and I understand a misread word can change what a clause says.",
  acknowledgeProblem: "Tick the box first. Redline won't check this text until you do.",
  tooManyPages: `That scan has more than ${OCR_MAX_PAGES} pages. Split it, or paste the text below.`,
  noText: "Text recognition found no words on those pages. Try a clearer scan, or paste the text below.",
  failed: "Text recognition didn't work on this file. Try a clearer scan, or paste the text below.",
} as const;

export type OcrFailure = "too_many_pages" | "no_text" | "failed";

export const OCR_FAILURE_MESSAGES: Record<OcrFailure, string> = {
  too_many_pages: OCR_COPY.tooManyPages,
  no_text: OCR_COPY.noText,
  failed: OCR_COPY.failed,
};
