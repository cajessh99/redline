// Text recognition loads its worker, engine and English data from Redline's own origin, never the
// CDN (QUESTIONS.md Q13). The copies in public/tesseract/ must match the installed packages, so an
// upgrade that forgets to recopy them fails here instead of in a reader's browser.
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { OCR_ASSET_DIR, OCR_CORE_FILES, ocrAssetPaths } from "../../lib/intake/ocr-assets.ts";

const ROOT = join(import.meta.dirname, "..", "..");
const PUBLIC = join(ROOT, "public", OCR_ASSET_DIR);
const MODULES = join(ROOT, "node_modules");

function sameBytes(a: string, b: string): boolean {
  return readFileSync(a).equals(readFileSync(b));
}

describe("text recognition file paths", () => {
  it("are absolute URLs on the page's own origin", () => {
    const paths = ocrAssetPaths("https://redline.example/");
    expect(paths).toEqual({
      workerPath: "https://redline.example/tesseract/worker.min.js",
      corePath: "https://redline.example/tesseract/core",
      langPath: "https://redline.example/tesseract/lang",
    });
    for (const url of Object.values(paths)) {
      expect(new URL(url).origin).toBe("https://redline.example");
    }
  });

  it("are the ones the recogniser is started with", () => {
    const source = readFileSync(join(ROOT, "lib", "intake", "ocr.ts"), "utf8");
    expect(source).toContain("ocrAssetPaths(window.location.origin)");
    expect(source).not.toMatch(/createWorker\("eng"\)/);
  });
});

describe("the hosted copies", () => {
  it("include the worker script, byte for byte as installed", () => {
    expect(
      sameBytes(join(PUBLIC, "worker.min.js"), join(MODULES, "tesseract.js", "dist", "worker.min.js")),
    ).toBe(true);
  });

  it.each(OCR_CORE_FILES)("include the engine build %s, byte for byte as installed", (file) => {
    expect(sameBytes(join(PUBLIC, "core", file), join(MODULES, "tesseract.js-core", file))).toBe(true);
  });

  it("include the English data the LSTM engine asks for, gzipped", () => {
    // tesseract.js fetches `${langPath}/eng.traineddata.gz` when gzip is on, its default.
    const worker = readFileSync(
      join(MODULES, "tesseract.js", "src", "worker-script", "index.js"),
      "utf8",
    );
    expect(worker).toContain("4.0.0_best_int");
    const data = readFileSync(join(PUBLIC, "lang", "eng.traineddata.gz"));
    expect(data.subarray(0, 2)).toEqual(Buffer.from([0x1f, 0x8b]));
  });

  it("leave out builds the worker never asks for", () => {
    expect(existsSync(join(PUBLIC, "core", "tesseract-core.wasm.js"))).toBe(false);
    expect(existsSync(join(PUBLIC, "core", "tesseract-core-simd.wasm.js"))).toBe(false);
  });
});
