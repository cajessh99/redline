// Scores one eval run. Pure: no model, no file system, no network.
//
// Definitions (PRD.md section 4, "How we measure it"; eval/README.md):
// - Recall: in-scope planted clauses found, out of in-scope planted clauses. A planted clause is
//   found when a shown flag's quoted sentence overlaps the planted sentence, measured as character
//   spans in the normalised text. Whether that flag named the right type is reported separately.
// - Groundedness: quotes the model returned that occur in the document character for character,
//   out of every quote the model returned (first pass and regeneration).
// - Clean documents: flags shown on the documents that should come back clean.
// - A document whose model call failed is left out of every denominator.

import type { Flag } from "../lib/analysis/analyse.ts";
import { verifySourceSentence } from "../lib/analysis/verify.ts";
import { normaliseText } from "../lib/intake/normalise.ts";
import { goldTypeOf, IN_SCOPE_GOLD_TYPES } from "./config.ts";
import { CHAR_CLASSES, type CharClass, type GoldClauseType, type GoldDocument } from "./gold-set.ts";

/**
 * A flag the pipeline showed (analyse() result). Scoring reads only the first four fields. The
 * statement and counter-offer are kept so a run can be read by hand for PRD T7 and T9. Runs saved
 * before this was added, which includes every run up to 2026-12-15T19-54-37Z, do not have them.
 */
export type ShownFlag = {
  redLineId: string;
  tier: string;
  sourceSentence: string;
  offset: number;
  statement?: string;
  counterOffer?: string;
};

/** The shown flags of one analyse() result, as a run saves them. */
export function shownFlagsFrom(flags: readonly Flag[]): ShownFlag[] {
  return flags.map(({ redLineId, tier, sourceSentence, offset, statement, counterOffer }) => ({
    redLineId,
    tier,
    sourceSentence,
    offset,
    statement,
    counterOffer,
  }));
}

/** A quote the model returned, before the pipeline's verification. */
export type ReturnedQuote = {
  pass: "first" | "regeneration";
  redLineId: string | null;
  sourceSentence: string;
};

export type DocumentOutcome =
  | { ok: true; flags: ShownFlag[]; returned: ReturnedQuote[]; seconds: number }
  | { ok: false; error: string; seconds: number };

export type Count = { count: number; of: number };

export type ScoredFlag = ShownFlag & {
  document: string;
  goldType: GoldClauseType | null;
  /** Ids of planted clauses whose span the flag's quote overlaps. */
  matchedPlanted: string[];
  /** True when the flag's red line maps to the type of a planted clause it overlaps. */
  rightType: boolean;
  /** True when the quote overlaps one of the manifest's unusual-but-harmless sentences. */
  onUnusualButHarmless: boolean;
};

export type ScoredPlanted = {
  document: string;
  id: string;
  clauseType: GoldClauseType;
  inScope: boolean;
  found: boolean;
  rightType: boolean;
  charClasses: CharClass[];
  sentence: string;
};

export type ScoredQuote = ReturnedQuote & { document: string; verbatim: boolean };

export type EvalScore = {
  inScopeTypes: GoldClauseType[];
  documents: { total: number; scored: number; failed: { id: string; error: string }[] };
  recall: Count;
  rightTypeAmongFound: Count;
  recallByType: Record<string, Count>;
  recallByCharClass: {
    withAny: Count;
    withNone: Count;
    byClass: Record<CharClass, Count>;
  };
  outOfScope: { types: GoldClauseType[]; planted: number; overlappedAnyway: number };
  groundedness: Count;
  groundednessByPass: { first: Count; regeneration: Count };
  shownFlagsVerbatim: Count;
  cleanDocuments: { documents: number; flags: number; byDocument: Record<string, number> };
  flagsOnLoadedDocuments: { total: number; matchedPlanted: number; onUnusualButHarmless: number; unmatched: number };
  flags: ScoredFlag[];
  planted: ScoredPlanted[];
  quotes: ScoredQuote[];
};

function overlaps(aStart: number, aEnd: number, bStart: number, bEnd: number): boolean {
  return aStart < bEnd && bStart < aEnd;
}

function count(items: boolean[]): Count {
  return { count: items.filter(Boolean).length, of: items.length };
}

/** "3/4 (75.0%)", or "0/0 (n/a)" when nothing was counted. */
export function formatCount({ count: n, of }: Count): string {
  return `${n}/${of} (${of === 0 ? "n/a" : `${((n / of) * 100).toFixed(1)}%`})`;
}

export function scoreRun(
  documents: GoldDocument[],
  outcomes: Map<string, DocumentOutcome>,
  inScopeTypes: readonly GoldClauseType[] = IN_SCOPE_GOLD_TYPES,
): EvalScore {
  const failed: { id: string; error: string }[] = [];
  const flags: ScoredFlag[] = [];
  const planted: ScoredPlanted[] = [];
  const quotes: ScoredQuote[] = [];
  const cleanByDocument: Record<string, number> = {};

  for (const doc of documents) {
    const outcome = outcomes.get(doc.id);
    if (!outcome || !outcome.ok) {
      failed.push({ id: doc.id, error: outcome && !outcome.ok ? outcome.error : "not run" });
      continue;
    }

    const harmlessSpans = doc.unusualButHarmless
      .map((raw) => {
        const sentence = normaliseText(raw);
        const at = doc.text.indexOf(sentence);
        return at === -1 ? null : { start: at, end: at + sentence.length };
      })
      .filter((span) => span !== null);

    const docFlags = outcome.flags.map((flag): ScoredFlag => {
      const start = flag.offset;
      const end = flag.offset + flag.sourceSentence.length;
      const goldType = goldTypeOf(flag.redLineId);
      const hits = doc.planted.filter((p) => overlaps(start, end, p.start, p.end));
      return {
        ...flag,
        document: doc.id,
        goldType,
        matchedPlanted: hits.map((p) => p.id),
        rightType: hits.some((p) => p.clauseType === goldType),
        onUnusualButHarmless: harmlessSpans.some((span) => overlaps(start, end, span.start, span.end)),
      };
    });
    flags.push(...docFlags);
    if (doc.benign) cleanByDocument[doc.id] = docFlags.length;

    for (const p of doc.planted) {
      const hits = docFlags.filter((flag) => flag.matchedPlanted.includes(p.id));
      planted.push({
        document: doc.id,
        id: p.id,
        clauseType: p.clauseType,
        inScope: inScopeTypes.includes(p.clauseType),
        found: hits.length > 0,
        rightType: hits.some((flag) => flag.goldType === p.clauseType),
        charClasses: p.charClasses,
        sentence: p.sentence,
      });
    }

    for (const quote of outcome.returned) {
      quotes.push({ ...quote, document: doc.id, verbatim: verifySourceSentence(doc.text, quote.sourceSentence).ok });
    }
  }

  const inScope = planted.filter((p) => p.inScope);
  const found = inScope.filter((p) => p.found);

  const recallByType: Record<string, Count> = {};
  for (const type of inScopeTypes) {
    recallByType[type] = count(inScope.filter((p) => p.clauseType === type).map((p) => p.found));
  }

  const byClass = {} as Record<CharClass, Count>;
  for (const charClass of CHAR_CLASSES) {
    byClass[charClass] = count(inScope.filter((p) => p.charClasses.includes(charClass)).map((p) => p.found));
  }

  const outOfScopePlanted = planted.filter((p) => !p.inScope);
  const loadedFlags = flags.filter((flag) => !documents.find((d) => d.id === flag.document)?.benign);
  const outOfScopeTypes = [...new Set(documents.flatMap((d) => d.planted.map((p) => p.clauseType)))].filter(
    (type) => !inScopeTypes.includes(type),
  );

  return {
    inScopeTypes: [...inScopeTypes],
    documents: { total: documents.length, scored: documents.length - failed.length, failed },
    recall: count(inScope.map((p) => p.found)),
    rightTypeAmongFound: count(found.map((p) => p.rightType)),
    recallByType,
    recallByCharClass: {
      withAny: count(inScope.filter((p) => p.charClasses.length > 0).map((p) => p.found)),
      withNone: count(inScope.filter((p) => p.charClasses.length === 0).map((p) => p.found)),
      byClass,
    },
    outOfScope: {
      types: outOfScopeTypes,
      planted: outOfScopePlanted.length,
      overlappedAnyway: outOfScopePlanted.filter((p) => p.found).length,
    },
    groundedness: count(quotes.map((q) => q.verbatim)),
    groundednessByPass: {
      first: count(quotes.filter((q) => q.pass === "first").map((q) => q.verbatim)),
      regeneration: count(quotes.filter((q) => q.pass === "regeneration").map((q) => q.verbatim)),
    },
    shownFlagsVerbatim: count(
      flags.map((flag) => {
        const doc = documents.find((d) => d.id === flag.document) as GoldDocument;
        return doc.text.slice(flag.offset, flag.offset + flag.sourceSentence.length) === flag.sourceSentence;
      }),
    ),
    cleanDocuments: {
      documents: Object.keys(cleanByDocument).length,
      flags: Object.values(cleanByDocument).reduce((a, b) => a + b, 0),
      byDocument: cleanByDocument,
    },
    flagsOnLoadedDocuments: {
      total: loadedFlags.length,
      matchedPlanted: loadedFlags.filter((flag) => flag.matchedPlanted.length > 0).length,
      onUnusualButHarmless: loadedFlags.filter((flag) => flag.onUnusualButHarmless).length,
      unmatched: loadedFlags.filter((flag) => flag.matchedPlanted.length === 0).length,
    },
    flags,
    planted,
    quotes,
  };
}

/**
 * Pulls every quoted source sentence out of the model's raw responses, in the two shapes
 * lib/analysis/analyse.ts asks for. Anything that does not have the shape is skipped: analyse()
 * itself rejects a malformed response, and that document then counts as a failed call.
 */
export function quotesFromResponse(schemaName: string, response: unknown): ReturnedQuote[] {
  const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
  const fromMatches = (matches: unknown, pass: ReturnedQuote["pass"], redLineId: string | null): ReturnedQuote[] =>
    Array.isArray(matches)
      ? matches.flatMap((m) =>
          isRecord(m) && typeof m.sourceSentence === "string" ? [{ pass, redLineId, sourceSentence: m.sourceSentence }] : [],
        )
      : [];
  if (!isRecord(response)) return [];
  if (schemaName === "redline_analysis" && Array.isArray(response.redLines)) {
    return response.redLines.flatMap((entry) =>
      isRecord(entry) ? fromMatches(entry.matches, "first", typeof entry.redLineId === "string" ? entry.redLineId : null) : [],
    );
  }
  if (schemaName === "redline_regeneration" && Array.isArray(response.corrections)) {
    return response.corrections.flatMap((entry) => {
      if (!isRecord(entry)) return [];
      const failureId = typeof entry.failureId === "string" ? entry.failureId : "";
      return fromMatches(entry.matches, "regeneration", failureId.split("#")[0] || null);
    });
  }
  return [];
}
