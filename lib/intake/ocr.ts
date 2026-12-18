// Opt-in text recognition for a scanned PDF (review follow-up, D15). The default stays a refusal:
// readPdf() returns "scanned" and the reader is shown why. Only when the reader chooses "Read it
// anyway" does this module draw each page and recognise it in the browser with tesseract.js. The
// file never leaves the computer. The result goes to the same preview step as any other text, with
// a notice that the words were read from images and can be wrong, and the reader must tick a box
// before checking it. The citation check still runs against this text, so a quote proves it is in
// the text Redline read, not that the page says it. The reader compares against their own pages.
import { normaliseText } from "./normalise.ts";
import { ocrAssetPaths } from "./ocr-assets.ts";
import { OCR_MAX_PAGES, tooUnclear, type OcrFailure } from "./ocr-copy.ts";
import { loadPdfJs } from "./pdf.ts";

export type OcrResult = { ok: true; text: string; pages: number } | { ok: false; reason: OcrFailure };

/** Draws each page of the PDF and recognises its text, in the browser only. */
export async function ocrPdf(
  bytes: ArrayBuffer | Uint8Array,
  onPage: (page: number, total: number) => void,
): Promise<OcrResult> {
  if (typeof document === "undefined") return { ok: false, reason: "failed" };
  const pdfjs = await loadPdfJs();
  const task = pdfjs.getDocument({
    data: new Uint8Array(bytes).slice(),
    disableFontFace: true,
    useSystemFonts: false,
    verbosity: pdfjs.VerbosityLevel.ERRORS,
  });
  let worker: Awaited<ReturnType<(typeof import("tesseract.js"))["createWorker"]>> | null = null;
  try {
    const doc = await task.promise;
    if (doc.numPages > OCR_MAX_PAGES) return { ok: false, reason: "too_many_pages" };
    const { createWorker } = await import("tesseract.js");
    // Every file comes from Redline's own origin, never the CDN (lib/intake/ocr-assets.ts).
    worker = await createWorker("eng", undefined, ocrAssetPaths(window.location.origin));
    const pages: string[] = [];
    const read: { text: string; confidence: number }[] = [];
    for (let n = 1; n <= doc.numPages; n++) {
      onPage(n, doc.numPages);
      const page = await doc.getPage(n);
      const viewport = page.getViewport({ scale: 2 });
      const canvas = document.createElement("canvas");
      canvas.width = Math.ceil(viewport.width);
      canvas.height = Math.ceil(viewport.height);
      const context = canvas.getContext("2d");
      if (!context) return { ok: false, reason: "failed" };
      await page.render({ canvas, canvasContext: context, viewport }).promise;
      const { data } = await worker.recognize(canvas);
      pages.push(data.text);
      read.push({ text: data.text, confidence: data.confidence });
      page.cleanup();
      canvas.width = 0;
      canvas.height = 0;
    }
    const text = normaliseText(pages.join("\n\n"));
    if (text.replace(/\s/g, "").length === 0) return { ok: false, reason: "no_text" };
    // A page read with low confidence comes back garbled; refuse it rather than show it. Blank and
    // near-empty pages (a signature page) are left out: see tooUnclear.
    if (tooUnclear(read)) return { ok: false, reason: "unclear" };
    return { ok: true, text, pages: doc.numPages };
  } catch {
    return { ok: false, reason: "failed" };
  } finally {
    await worker?.terminate().catch(() => {});
    await task.destroy().catch(() => {});
  }
}
