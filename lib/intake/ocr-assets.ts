// Where text recognition loads its files from (QUESTIONS.md Q13, decided 2026-12-16: self-host).
// Left to its defaults, tesseract.js fetches three things from the jsDelivr CDN: its worker
// script, the WebAssembly engine, and the English language data. Redline serves all three from
// its own origin, out of public/tesseract/, so a reader's computer runs no third-party code or data
// when they choose "Read it anyway".
//
// The copies come from the installed packages and must match them:
// - worker.min.js from tesseract.js/dist
// - core/tesseract-core-{lstm,simd-lstm,relaxedsimd-lstm}.wasm.js from tesseract.js-core. The
//   worker picks one of the three by the browser's SIMD support. Only the LSTM builds are copied,
//   because Redline uses the default engine mode, LSTM only.
// - lang/eng.traineddata.gz, the 4.0.0_best_int file from @tesseract.js-data/eng 1.0.0. This is the
//   file tesseract.js fetches by default in LSTM-only mode. It is not an npm dependency: it was
//   downloaded once and committed.
// tests/intake/ocr-assets.test.ts fails when an upgrade leaves a copy out of date.

export const OCR_ASSET_DIR = "/tesseract";

/** The core builds the worker can ask for, by SIMD support. */
export const OCR_CORE_FILES = [
  "tesseract-core-lstm.wasm.js",
  "tesseract-core-simd-lstm.wasm.js",
  "tesseract-core-relaxedsimd-lstm.wasm.js",
] as const;

export type OcrAssetPaths = { workerPath: string; corePath: string; langPath: string };

/**
 * Absolute URLs on Redline's own origin. They have to be absolute: the worker runs from a blob URL,
 * where a path starting with "/" has no origin to resolve against.
 */
export function ocrAssetPaths(origin: string): OcrAssetPaths {
  const base = `${origin.replace(/\/$/, "")}${OCR_ASSET_DIR}`;
  return {
    workerPath: `${base}/worker.min.js`,
    corePath: `${base}/core`,
    langPath: `${base}/lang`,
  };
}
