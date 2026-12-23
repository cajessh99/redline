// Reading the owner's marks and scoring runs of the PRD section 4 test set (eval/TEST-PLAN.md).
// Pure: no files, no network. scripts/test-set.ts does the reading, the model calls and the saving.
import type { AnalysisResult } from "../lib/analysis/analyse.ts";
import { PRODUCT_RED_LINES, TIERS, type Tier } from "../lib/red-lines/defaults.ts";
import { formatCount, type Count } from "./score.ts";

export type TestDocument = { id: string; category: string; party: string; text: string };
/** One marked sentence. "blank" means an unfilled blank decides the tier: in T2, left out of T3. */
export type Mark = { document: string; redLineId: string; offset: number; sentence: string; tier: Tier | "blank"; aiDraft: boolean; confirmed: boolean };
export type RunFlag = { document: string; redLineId: string; offset: number; sentence: string; tier: Tier };
export type Outcomes = Record<string, AnalysisResult>;
/** The owner's answers for flags no mark covers, by flagKey. */
export type Review = Map<string, boolean>;

/** Reads CSV with quoted fields. Accepts the semicolons Excel writes in some regions. */
export function parseCsv(input: string): Record<string, string>[] {
  const text = input.replace(/^\uFEFF/, "");
  const firstLine = text.split(/\r?\n/, 1)[0];
  const separator = firstLine.includes(",") ? "," : ";";
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c !== '"') field += c;
      else if (text[i + 1] === '"') field += text[++i];
      else quoted = false;
    } else if (c === '"') quoted = true;
    else if (c === separator || c === "\n") {
      row.push(field);
      field = "";
      if (c === "\n") {
        rows.push(row);
        row = [];
      }
    } else if (c !== "\r") field += c;
  }
  if (field || row.length) rows.push([...row, field]);
  const [header = [], ...body] = rows;
  return body
    .filter((cells) => cells.some((cell) => cell.trim()))
    .map((cells) => Object.fromEntries(header.map((name, i) => [name.trim(), cells[i] ?? ""])));
}

const RED_LINE_IDS = new Set<string>(PRODUCT_RED_LINES.map((redLine) => redLine.id));

/** The marked rows of marks.csv. Throws naming every row that cannot be used. */
export function parseMarks(csv: string, documents: readonly TestDocument[]): Mark[] {
  const texts = new Map(documents.map((d) => [d.id, d.text]));
  const problems: string[] = [];
  const marks: Mark[] = [];
  for (const row of parseCsv(csv)) {
    const redLineId = (row.red_line ?? "").trim().toLowerCase();
    const given = (row.tier ?? "").trim().toLowerCase();
    if (!redLineId && !given) continue;
    const where = `${row.contract} sentence ${row.sentence_no}`;
    const tier = given === "blank" ? "blank" : TIERS.find((t) => t.toLowerCase() === given);
    const offset = Number(row.offset);
    if (!RED_LINE_IDS.has(redLineId)) problems.push(`${where}: "${row.red_line}" is not a red line id`);
    else if (!tier) problems.push(`${where}: tier "${row.tier}" is not Severe, Moderate, Minor or blank`);
    else if (!row.sentence || !texts.get(row.contract)?.startsWith(row.sentence, offset)) {
      problems.push(`${where}: the sentence is not in the contract at its offset (was the file saved as CSV UTF-8?)`);
    } else marks.push({
      document: row.contract,
      redLineId,
      offset,
      sentence: row.sentence,
      tier,
      aiDraft: (row.note ?? "").trim().startsWith("AI draft"),
      confirmed: /^y(es)?$/i.test((row.confirmed ?? "").trim()),
    });
  }
  if (problems.length) throw new Error(`${problems.length} row(s) to fix in the marks:\n${problems.join("\n")}`);
  return marks;
}

type Place = { document: string; redLineId: string; offset: number; sentence: string };

export const flagKey = (f: Place) => JSON.stringify([f.document, f.redLineId, f.offset, f.sentence]);

/** The same red line on overlapping text. */
const matches = (a: Place, b: Place) =>
  a.document === b.document &&
  a.redLineId === b.redLineId &&
  a.offset < b.offset + b.sentence.length &&
  b.offset < a.offset + a.sentence.length;

export function flagsOf(outcomes: Outcomes): RunFlag[] {
  return Object.entries(outcomes).flatMap(([document, result]) =>
    result.ok
      ? result.flags.map(({ redLineId, offset, sourceSentence, tier }) => ({ document, redLineId, offset, sentence: sourceSentence, tier }))
      : [],
  );
}

/** Every flag no mark covers, once each however many runs showed it. The owner answers these. */
export function flagsToReview(runs: readonly Outcomes[], marks: readonly Mark[]): RunFlag[] {
  const unmatched = runs.flatMap(flagsOf).filter((flag) => !marks.some((mark) => matches(flag, mark)));
  return [...new Map(unmatched.map((flag) => [flagKey(flag), flag])).values()].sort(
    (a, b) => a.document.localeCompare(b.document) || a.offset - b.offset || a.redLineId.localeCompare(b.redLineId),
  );
}

export type RunScore = {
  failed: string[];
  verbatim: Count;
  /** Flags with no mark and no answer yet. T2 precision is not final until this is 0. */
  unreviewed: number;
  precision: Count;
  severeRecall: Count;
  recall: Count;
  tierAgreement: Count;
  severeAgainstMinor: number;
  cleanContracts: number;
  flagsOnClean: number;
  /** Receipt lines saying nothing was found, for a red line the owner marked in that contract. */
  receiptMisses: Count;
  byRedLine: Record<string, { precision: Count; recall: Count }>;
  byCategory: Record<string, { precision: Count; recall: Count }>;
  wrong: RunFlag[];
  missed: Mark[];
};

const count = (items: boolean[]): Count => ({ count: items.filter(Boolean).length, of: items.length });

export function scoreTestRun(
  documents: readonly TestDocument[],
  allMarks: readonly Mark[],
  outcomes: Outcomes,
  review: Review,
): RunScore {
  // A contract whose call failed is left out of every count and named. It is never a miss.
  const scored = documents.filter((d) => outcomes[d.id]?.ok);
  const texts = new Map(scored.map((d) => [d.id, d.text]));
  const category = new Map(documents.map((d) => [d.id, d.category]));
  const marks = allMarks.filter((mark) => texts.has(mark.document));
  const flags = flagsOf(outcomes).filter((flag) => texts.has(flag.document));

  const agreed = (flag: RunFlag) => marks.some((mark) => matches(flag, mark)) || review.get(flagKey(flag));
  const decided = flags.filter((flag) => agreed(flag) !== undefined);
  const found = (mark: Mark) => flags.some((flag) => matches(flag, mark));
  const precisionOf = (list: RunFlag[]) => count(list.map((flag) => agreed(flag) === true));
  const recallOf = (list: Mark[]) => count(list.map(found));

  const tiers = flags.flatMap((flag) => {
    const mark = marks.find((m) => matches(flag, m));
    return mark && mark.tier !== "blank" ? [[flag.tier, mark.tier] as const] : [];
  });
  const clean = scored.filter((d) => !marks.some((mark) => mark.document === d.id)).map((d) => d.id);
  const notFound = scored.flatMap((d) => {
    const result = outcomes[d.id];
    return result.ok
      ? result.receipt
          .filter((line) => line.kind === "not_mentioned")
          .map((line) => marks.some((mark) => mark.document === d.id && mark.redLineId === line.redLineId))
      : [];
  });
  const group = <K extends string>(keys: Iterable<K>, of: (item: Place) => K | undefined) =>
    Object.fromEntries(
      [...new Set(keys)].map((key) => [
        key,
        { precision: precisionOf(decided.filter((f) => of(f) === key)), recall: recallOf(marks.filter((m) => of(m) === key)) },
      ]),
    );

  return {
    failed: documents.filter((d) => !texts.has(d.id)).map((d) => d.id),
    verbatim: count(flags.map((flag) => texts.get(flag.document)!.startsWith(flag.sentence, flag.offset))),
    unreviewed: flags.length - decided.length,
    precision: precisionOf(decided),
    severeRecall: recallOf(marks.filter((mark) => mark.tier === "Severe")),
    recall: recallOf(marks),
    tierAgreement: count(tiers.map(([shown, own]) => shown === own)),
    severeAgainstMinor: tiers.filter((pair) => pair.includes("Severe") && pair.includes("Minor")).length,
    cleanContracts: clean.length,
    flagsOnClean: flags.filter((flag) => clean.includes(flag.document)).length,
    receiptMisses: count(notFound),
    byRedLine: group(RED_LINE_IDS, (item) => item.redLineId),
    byCategory: group(documents.map((d) => d.category), (item) => category.get(item.document)),
    wrong: decided.filter((flag) => agreed(flag) === false),
    missed: marks.filter((mark) => !found(mark)),
  };
}

/** Who made the answer key. Null when no mark is an AI draft. */
export function answerKeyNote(marks: readonly Mark[]): string | null {
  const drafts = marks.filter((mark) => mark.aiDraft);
  if (drafts.length === 0) return null;
  const confirmed = drafts.filter((mark) => mark.confirmed).length;
  return `**An AI (Claude) drafted ${drafts.length} of the ${marks.length} marks these scores are measured against. The owner has confirmed ${confirmed} of those ${drafts.length}.**`;
}

export type ReportHeader = {
  startedAt: string;
  model: string;
  commit: string;
  side: string;
  marksSha256: string;
  marksChanged: boolean;
  answerKey: string | null;
  /** Contracts whose text the owner edited after the split. */
  edited: string[];
};

const percent = ({ count: n, of }: Count) => (of === 0 ? 0 : (n / of) * 100);

export function renderTestReport(header: ReportHeader, scores: readonly RunScore[]): string {
  const row = (name: string, cell: (score: RunScore) => string | number, target: string) =>
    `| ${name} | ${scores.map(cell).join(" | ")} | ${target} |`;
  const severe = (s: RunScore) =>
    s.severeRecall.of < 10 ? `${s.severeRecall.count} of ${s.severeRecall.of} (too few for a percentage)` : formatCount(s.severeRecall);
  const [headline] = scores;
  const unreviewed = scores.reduce((sum, s) => sum + s.unreviewed, 0);
  const place = (item: Place) => `- ${item.document}, ${item.redLineId}: "${item.sentence}"`;
  const table = (title: string, groups: RunScore["byRedLine"]) => [
    `| ${title} | Precision | Recall |`,
    "|---|---|---|",
    ...Object.entries(groups).map(([name, g]) =>
      g.precision.of + g.recall.of === 0
        ? `| ${name} | not tested | not tested |`
        : `| ${name} | ${formatCount(g.precision)} | ${formatCount(g.recall)} |`,
    ),
    "",
  ];
  return [
    `# Twenty-contract score, ${header.side} side`,
    "",
    "Twenty contract templates (CONTEXT.md D23). These figures describe Redline on this set.",
    header.edited.length
      ? `The owner filled in or changed wording in: ${header.edited.join(", ")}. The others are as published, blanks included.`
      : "Their blanks are left unfilled.",
    "",
    `Started ${header.startedAt}. Model ${header.model}. Commit ${header.commit}. Marks SHA-256 ${header.marksSha256}.`,
    "",
    ...(header.answerKey ? [header.answerKey, ""] : []),
    ...(header.marksChanged ? ["**The marks changed after these runs started, so this score is not blind.**", ""] : []),
    ...(unreviewed ? [`**Not final:** ${unreviewed} flag(s) across the runs still need a yes or no in the review file. They are left out of precision.`, ""] : []),
    `| Test | ${scores.map((_, i) => (i === 0 ? "Run 1 (headline)" : `Run ${i + 1}`)).join(" | ")} | Target |`,
    `|---|${scores.map(() => "---|").join("")}---|`,
    row("T1 quotes found in the text", (s) => formatCount(s.verbatim), "100%"),
    row("T2 precision", (s) => formatCount(s.precision) + (s.precision.of && percent(s.precision) < 95 ? " below target" : ""), "95%"),
    row("T2 Severe recall", severe, "70%"),
    row("Recall, all tiers", (s) => formatCount(s.recall), "none set"),
    row("T3 severity agreement", (s) => formatCount(s.tierAgreement), "80%"),
    row("T3 Severe against Minor", (s) => s.severeAgainstMinor, "logged"),
    row("T4 flags on contracts with no match", (s) => `${s.flagsOnClean} on ${s.cleanContracts} contract(s)`, "0 on at least 5"),
    row("T4 wrong \"found no sentence\" lines", (s) => formatCount(s.receiptMisses), "none set"),
    row("Contracts left out, call failed", (s) => (s.failed.length ? s.failed.join(", ") : 0), "0"),
    "",
    "The rest is the headline run.",
    "",
    ...table("Red line", headline.byRedLine),
    ...table("Category", headline.byCategory),
    `## Wrong flags (${headline.wrong.length})`,
    "",
    ...headline.wrong.map(place),
    "",
    `## Marked sentences Redline missed (${headline.missed.length})`,
    "",
    ...headline.missed.map((mark) => `${place(mark)} [${mark.tier}]`),
    "",
  ].join("\n");
}
