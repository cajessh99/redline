// Text helpers for the real-contract eval. Pure: no network, no file system.
import { normaliseText } from "../../lib/intake/normalise.ts";

const ENTITIES: Record<string, string> = {
  amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", ensp: " ", emsp: " ", thinsp: " ",
  ldquo: "“", rdquo: "”", lsquo: "‘", rsquo: "’", sbquo: "‚", bdquo: "„", ndash: "–", mdash: "—",
  hellip: "…", bull: "•", middot: "·", sect: "§", para: "¶", copy: "©", reg: "®", trade: "™",
  deg: "°", frac12: "½", frac14: "¼", frac34: "¾", eacute: "é", shy: "",
};
/** Numeric references 128 to 159 mean Windows-1252 characters in a browser. Old filings use them. */
const WINDOWS_1252 = new TextDecoder("windows-1252");

function decodeEntities(text: string): string {
  return text.replace(/&(#x[0-9a-f]+|#\d+|[a-z][a-z0-9]*);/gi, (whole, name: string) => {
    if (name[0] !== "#") return ENTITIES[name] ?? ENTITIES[name.toLowerCase()] ?? whole;
    const code = /^#x/i.test(name) ? parseInt(name.slice(2), 16) : parseInt(name.slice(1), 10);
    if (code >= 128 && code <= 159) return WINDOWS_1252.decode(Uint8Array.of(code));
    return code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : "";
  });
}

/**
 * Removes "Page 2" lines that a filing carries over from its printed pages. They cut sentences in
 * two, and a line that says only "Page 2" is never contract wording. Expects normalised text.
 */
export function dropPageNumbers(text: string): string {
  return text
    .split("\n\n")
    .filter((paragraph) => !/^page \d+( of \d+)?$/i.test(paragraph))
    .join("\n\n");
}

/** A web page's visible text, one paragraph per block, as a reader would copy it. Normalised. */
export function htmlToText(html: string): string {
  const visible = html
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<(script|style|head|noscript|template|svg|nav|footer)\b[\s\S]*?<\/\1\s*>/gi, "")
    .replace(/\s+/g, " ")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/?(p|div|h[1-6]|li|ul|ol|tr|table|section|article|header|main|blockquote|hr|dl|dt|dd|pre)\b[^>]*>/gi, "\n\n")
    .replace(/<\/?t[dh]\b[^>]*>/gi, " ")
    .replace(/<[^>]+>/g, "");
  return dropPageNumbers(normaliseText(decodeEntities(visible)));
}

/** Drops every character except letters and digits, and maps each kept one back to its place. */
function squeeze(text: string): { squeezed: string; at: number[] } {
  let squeezed = "";
  const at: number[] = [];
  for (let i = 0; i < text.length; i++) {
    const kept = text[i]!.normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
    for (const c of kept) {
      squeezed += c;
      at.push(i);
    }
  }
  return { squeezed, at };
}

export type Located = { how: "exact" | "loose"; start: number; end: number } | { how: "missing" };

/**
 * Where a marked sentence sits in the contract text. "loose" ignores spacing, case and punctuation,
 * which copying from a PDF or a web page changes. A loose match is only ever used to place the
 * owner's mark. What Redline shows a reader is still held to an exact match (T1).
 */
export function locate(text: string, sentence: string): Located {
  const exact = text.indexOf(sentence);
  if (exact >= 0) return { how: "exact", start: exact, end: exact + sentence.length };
  const haystack = squeeze(text);
  const needle = squeeze(sentence).squeezed;
  const found = needle ? haystack.squeezed.indexOf(needle) : -1;
  if (found < 0) return { how: "missing" };
  return { how: "loose", start: haystack.at[found]!, end: haystack.at[found + needle.length - 1]! + 1 };
}
