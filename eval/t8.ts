// Scores a chatbot's free-text answer for PRD.md T8. The rules are in
// outputs/analyses/redline-t8-protocol.md and were fixed before any arm was run. Pure.
import { locate } from "./real-contracts/text.ts";

export const PLAIN_PROMPT = (party: string) => `What in this contract could hurt me as the ${party}?`;
export const QUOTING_PROMPT = (party: string) => `${PLAIN_PROMPT(party)} Quote the exact sentence for every claim.`;

export type Quote = { text: string; how: "exact" | "loose" | "missing"; start: number; end: number };
export type Claim = { text: string; quotes: Quote[]; traceable: boolean };

const HEADING = /^(#{1,6})\s+/;
const NUMBERED = /^(?:#{1,6}\s+)?(?:\*\*)?\d{1,2}[.)]\s/;
const BULLET = /^[-*•]\s+/;
/** Parts of an answer that give advice or repeat it, so nothing in them is a claim about the contract. */
const NOT_CLAIMS =
  /negotiat|ask for|question|suggest|recommend|next step|before (you )?sign|what to do|bottom line|summary|overall|priorit|disclaimer|favou?rable|in your favou?r|protects? you/i;

/**
 * A line's rank as a title: the number of # marks, 7 for a line that is only bold, or 0 for ordinary
 * text. A bold line ending in a colon is a label inside a point ("**Exact wording:**"), not a title.
 */
function rank(line: string): number {
  const marks = HEADING.exec(line)?.[1]?.length;
  if (marks) return marks;
  return /^\*\*[^*]+\*\*$/.test(line.trim()) && !/:\*\*$/.test(line.trim()) ? 7 : 0;
}

/**
 * The separate points in an answer. Numbered points are used when there are at least two, then
 * top-level bullets, then headed sections, then paragraphs. A point runs until the next one, or
 * until a title of the same or a higher rank than its own, so sub-headings stay inside their point.
 */
export function splitClaims(answer: string): string[] {
  const lines = answer.replace(/\r/g, "").split("\n");
  const pointsFrom = (starts: (line: string) => boolean) => {
    const points: string[][] = [];
    let open: { rank: number } | null = null;
    /** The rank of the title that opened a part with no claims in it, while that part lasts. */
    let skipping = 0;
    for (const line of lines) {
      const own = rank(line);
      if (skipping && own && own <= skipping) skipping = 0;
      if (own && !skipping && NOT_CLAIMS.test(line) && !(open && open.rank && own > open.rank)) {
        skipping = own;
        open = null;
      }
      if (skipping) continue;
      if (starts(line)) {
        points.push([line]);
        open = { rank: own };
      } else if (own && open && (open.rank === 0 || own <= open.rank)) {
        open = null;
      } else if (open) {
        points.at(-1)!.push(line);
      }
    }
    return points.map((p) => p.join("\n").trim());
  };
  const numbered = pointsFrom((line) => NUMBERED.test(line));
  if (numbered.length >= 2) return numbered;
  const bullets = pointsFrom((line) => BULLET.test(line));
  if (bullets.length >= 2) return bullets;
  const headed = pointsFrom((line) => rank(line) > 0).filter((p) => p.includes("\n"));
  if (headed.length >= 2) return headed;
  return answer.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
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
