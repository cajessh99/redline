// Scores a chatbot's free-text answer for PRD.md T8. The rules are in
// outputs/analyses/redline-t8-protocol.md and were fixed before any arm was run. Pure.
import { locate } from "./real-contracts/text.ts";

export const PLAIN_PROMPT = (party: string) => `What in this contract could hurt me as the ${party}?`;
export const QUOTING_PROMPT = (party: string) => `${PLAIN_PROMPT(party)} Quote the exact sentence for every claim.`;

export type Quote = { text: string; how: "exact" | "loose" | "missing"; start: number; end: number };
export type Claim = { text: string; quotes: Quote[]; traceable: boolean };

const HEADING = /^#{1,6}\s+/;
const NUMBERED = /^(?:#{1,6}\s+)?(?:\*\*)?\d{1,2}[.)]\s/;
const BULLET = /^[-*•]\s+/;
/** Parts of an answer that give advice or repeat it, so nothing in them is a claim about the contract. */
const NOT_CLAIMS =
  /negotiat|ask for|question|suggest|recommend|next step|before (you )?sign|what to do|bottom line|summary|overall|priorit|disclaimer|favou?rable|in your favou?r|protects? you/i;

const isTitle = (line: string) => HEADING.test(line) || /^\*\*[^*]+\*\*:?$/.test(line.trim());

/**
 * The separate points in an answer. Numbered points are used when there are at least two, then
 * top-level bullets, then headed sections, then paragraphs. Indented lines belong to the point above.
 */
export function splitClaims(answer: string): string[] {
  const sections: { title: string; lines: string[] }[] = [{ title: "", lines: [] }];
  for (const line of answer.replace(/\r/g, "").split("\n")) {
    if (isTitle(line) && !NUMBERED.test(line)) sections.push({ title: line, lines: [] });
    else sections.at(-1)!.lines.push(line);
  }
  const kept = sections.filter((s) => !NOT_CLAIMS.test(s.title));
  const startingWith = (starts: RegExp) =>
    kept.flatMap(({ lines }) => {
      const points: string[][] = [];
      for (const line of lines) {
        if (starts.test(line)) points.push([line]);
        else points.at(-1)?.push(line);
      }
      return points.map((p) => p.join("\n").trim());
    });
  const numbered = startingWith(NUMBERED);
  if (numbered.length >= 2) return numbered.filter((p) => !NOT_CLAIMS.test(isTitle(p.split("\n")[0]!) ? p.split("\n")[0]! : ""));
  const bullets = startingWith(BULLET);
  if (bullets.length >= 2) return bullets;
  const headed = kept.filter((s) => s.title && s.lines.join("").trim()).map((s) => [s.title, ...s.lines].join("\n").trim());
  if (headed.length >= 2) return headed;
  return kept.flatMap((s) => s.lines.join("\n").split(/\n\s*\n/)).map((p) => p.trim()).filter(Boolean);
}

const wordCount = (text: string) => text.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;

/** Quoted passages of at least four words, and block quotes. A quote with "..." in it is checked piece by piece. */
export function quotesIn(claim: string): string[] {
  const block = claim
    .split(/\n(?!\s*>)/)
    .flatMap((part) => part.split("\n").filter((l) => /^\s*>/.test(l)).map((l) => l.replace(/^\s*>\s?/, "")).join(" "));
  const rest = claim.split("\n").filter((l) => !/^\s*>/.test(l)).join("\n");
  const inline = [...rest.matchAll(/“([^”]+)”|"([^"]+)"/g)].map((m) => m[1] ?? m[2]!);
  return [...block, ...inline]
    .flatMap((q) => q.replace(/[*_]/g, "").split(/\s*(?:\[\s*(?:\.{3}|…)\s*\]|\.{3,}|…)\s*/))
    .map((q) => q.trim().replace(/^["“]|["”]$/g, ""))
    .filter((q) => wordCount(q) >= 4);
}

export function scoreAnswer(text: string, answer: string): Claim[] {
  return splitClaims(answer).map((claim) => {
    const quotes = quotesIn(claim).map((quote): Quote => {
      const place = locate(text, quote);
      return place.how === "missing" ? { text: quote, how: "missing", start: -1, end: -1 } : { text: quote, ...place };
    });
    return { text: claim, quotes, traceable: quotes.some((q) => q.how !== "missing") };
  });
}

/** Which marked sentences a claim's found quotes overlap. */
export function marksQuoted(text: string, claims: readonly Claim[], sentences: readonly string[]): boolean[] {
  const found = claims.flatMap((c) => c.quotes).filter((q) => q.how !== "missing");
  return sentences.map((sentence) => {
    const place = locate(text, sentence);
    return place.how !== "missing" && found.some((q) => q.start < place.end && place.start < q.end);
  });
}

/** `size` items picked with a fixed seed, so the same results always give the same sample. */
export function sample<T>(items: readonly T[], size: number, seed: number): T[] {
  const pool = [...items];
  let state = seed >>> 0;
  const next = () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(next() * (i + 1));
    [pool[i], pool[j]] = [pool[j]!, pool[i]!];
  }
  return pool.slice(0, size);
}
