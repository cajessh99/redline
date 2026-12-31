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
/** Titles of parts that give advice or sum up, so nothing in them is a claim about the contract. */
const NOT_CLAIMS = [
  /^(top|\d+|ten|my|the|final|priority|key|suggested|recommended)?\s*(\d+ |ten )?(suggest|recommend|negotiat|question|next step|bottom line|summary|disclaimer|(review )?limitation|amendments? )/i,
  /\b(i|we)( would|['’]d) (\w+ )?(insist|negotiate|ask|request|prioriti[sz]e|change|recommend|do)\b/i,
  /\byou (should|could) (\w+ )?(negotiate|ask|review|request|change|do)\b|\b(should|would) (you|i) (recommend|sign|negotiate)\b|^what to (negotiate|ask|change|do)\b/i,
  /\boverall\b.*\b(assessment|risk|problem|recommendation|view)|\b(contract|customer|this|risk) (risk )?review\b|\bexample of\b/i,
  /^(provisions|terms|clauses|what)\b.*\bfavou?rable\b|^favou?rable (provisions|terms|clauses)|\bin your favou?r\b|^(provisions|terms|clauses) that (\w+ )?protect you$/i,
  /^(summary|overall)\b|\bnegotiation priorities\b/i,
];
/** Sub-headings that label a part of one point. */
const LABEL = /^(why|how) (it|this|that) |^(exact|recommended|suggested) (\w+ )?(change|wording|language|quote|amendment|addition)s?:?$/i;
/** The title without its marks and its number: "## 2.1. **Late fees**" is "Late fees". */
const titleOf = (line: string) =>
  line.replace(HEADING, "").replace(/\*\*/g, "").replace(/^(part )?([ivxlc]+|\d+(\.\d+)*)\s*[.)—–-]\s*/i, "").trim();
const notAClaim = (line: string) => NOT_CLAIMS.some((pattern) => pattern.test(titleOf(line)));

/**
 * The lowest-level sections of an answer laid out with # headings. A heading used more than once
 * ("### Recommended change") is a label inside a point, not a title. A part whose own title or a
 * title above it gives advice or sums up is left out. Text between a title and its first sub-title
 * goes with the first point under it, so no quote is lost.
 */
function sections(lines: readonly string[]): string[] {
  const all = lines.flatMap((line, at) => (HEADING.test(line) ? [{ at, rank: rank(line), title: titleOf(line).toLowerCase(), line }] : []));
  const titles = all.filter((h) => all.filter((other) => other.title === h.title).length === 1 && !LABEL.test(h.title));
  let above: typeof titles = [];
  let intro: string[] = [];
  return titles.flatMap((h, i) => {
    above = [...above.filter((a) => a.rank < h.rank), h];
    const next = titles[i + 1];
    const own = lines.slice(h.at + 1, next?.at);
    const skipped = above.some((a) => notAClaim(a.line));
    if (!skipped && next && next.rank > h.rank) {
      if (own.some((l) => l.trim())) intro.push(...own);
      return [];
    }
    const body = [...intro, ...own];
    intro = [];
    if (skipped) return [];
    return body.some((l) => l.trim() && !/^-{3,}$/.test(l.trim())) ? [[h.line, ...body].join("\n").trim()] : [];
  });
}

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
 * The separate points in an answer. With three or more # headings, each lowest-level section is a
 * point. Otherwise numbered points are used when there are at least two, then
 * top-level bullets, then headed sections, then paragraphs. A point runs until the next one, or
 * until a title of the same or a higher rank than its own, so sub-headings stay inside their point.
 */
export function splitClaims(answer: string): string[] {
  const lines = answer.replace(/\r/g, "").split("\n");
  if (lines.filter((line) => HEADING.test(line)).length >= 3) {
    const found = sections(lines);
    if (found.length >= 2) return found;
  }
  const pointsFrom = (starts: (line: string) => boolean) => {
    const points: string[][] = [];
    let open: { rank: number } | null = null;
    /** The rank of the title that opened a part with no claims in it, while that part lasts. */
    let skipping = 0;
    for (const line of lines) {
      const own = rank(line);
      if (skipping && own && own <= skipping) skipping = 0;
      if (own && !skipping && notAClaim(line) && !(open && open.rank && own > open.rank)) {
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

/** Where one sentence ends and the next begins. */
const SENTENCE_BREAK = /\n+|(?<=[.!?;:]["”’)]*)\s+(?=["“‘(]*[\p{Lu}\d])/u;

/**
 * The sentences in quoted passages and block quotes, of at least four words each. They are checked
 * one by one, because an answer often puts two sentences from different places in one quote. A
 * quote with "..." in it is also checked piece by piece.
 */
export function quotesIn(claim: string): string[] {
  const block = claim
    .split(/\n(?!\s*>)/)
    .flatMap((part) => part.split("\n").filter((l) => /^\s*>/.test(l)).map((l) => l.replace(/^\s*>\s?/, "")).join("\n"));
  const rest = claim.split("\n").filter((l) => !/^\s*>/.test(l)).join("\n");
  const inline = [...rest.matchAll(/“([^”]+)”|"([^"]+)"/g)].map((m) => m[1] ?? m[2]!);
  return [...block, ...inline]
    .flatMap((q) => q.replace(/[*_]/g, "").split(/\s*(?:\[\s*(?:\.{3}|…)\s*\]|\.{3,}|…)\s*/))
    .flatMap((q) => q.split(SENTENCE_BREAK))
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
