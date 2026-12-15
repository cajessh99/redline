import type { Flag, ReceiptLine } from "../../lib/analysis/analyse.ts";
import type { CheckedRedLine } from "../../lib/analysis/run.ts";
import { isVerbatimAt } from "../../lib/analysis/stored.ts";
import { SCOPE_STATEMENT } from "../../lib/copy/scope.ts";
import Link from "next/link";
import { PRODUCT_RED_LINES } from "../../lib/red-lines/defaults.ts";
import { CopyButton } from "./copy-button.tsx";
import { ReferenceAlerts, referenceSources } from "./reference-alerts.tsx";
import { SourceLink } from "./source-links.tsx";
import { flagOriginId, receiptOriginId, type CitedSource } from "./source-jump.ts";

/** The fixed statement from the spec (story 54). Word for word; the one use of a banned word. */
export const PROOF_STATEMENT =
  "Redline shows only what it can prove. A receipt means no red line matched, not that the document is safe.";

/** The not-legal-advice line (story 55), worded as on the landing page. */
export const LEGAL_STATEMENT =
  "Redline isn't legal advice. It reports what your contract says. It doesn't say what the law allows where you live, or whether you should sign.";

/**
 * The receipt line for a red line the model found nothing for (story 44, D9, D13). It reports what
 * Redline found, not what the document contains: code can verify a quoted sentence, never an absence.
 */
export const NOTHING_FOUND = "Redline found no sentence about this.";

/**
 * Shown for a checked red line whose stored result no longer verifies against the text, or is
 * missing part of a flag (its counter-offer).
 */
export const RESULT_UNAVAILABLE =
  "The saved result for this red line is incomplete or no longer matches the document text, so Redline isn't showing it.";

/** Says once, above the flags, what the counter-offer under each one is for (stories 32, 34). */
export const COUNTER_OFFER_HINT =
  "Each flag ends with a counter-offer: replacement wording for the quoted sentence that you can paste into your reply.";

export type ResultViewProps = {
  /** The stored text the flags were checked against. Every quoted sentence is checked against it again here. */
  storedText: string;
  party: string;
  flags: Flag[];
  receipt: ReceiptLine[];
  checkedRedLines: CheckedRedLine[];
};

type ReceiptRow =
  | { kind: "addressed"; id: string; title: string; sentence: string; offset: number }
  | { kind: "not_mentioned"; id: string; title: string }
  | { kind: "unavailable"; id: string; title: string };

/** Next steps, shown on every result (review blocker 4, D13). No claim about other contracts. */
export const NEXT_STEPS_HEADING = "What to do next";
export const NEXT_STEPS_ALWAYS: readonly string[] = [
  "Read the whole contract yourself. Redline reads with an AI model, only for the red lines above, and can miss a sentence.",
  "Redline can't tell you whether you should sign. For anything that affects your money, your work or your rights, a lawyer or a free legal clinic can read the full document.",
];
export const NEXT_STEP_WITH_FLAGS =
  "If a flagged sentence matters to you, ask the other side to change it. The counter-offer under each flag is a draft to start from.";

export const NOT_CHECKED_HEADING = "Red lines available but switched off";
export const NOT_CHECKED_LEAD = "This check didn't look for these. Switch one on and check again to include it.";
export const NOT_CHECKED_LINK = "Open your red lines";

function flagCount(n: number): string {
  return n === 1 ? "1 flag" : `${n} flags`;
}

/** Says how many red lines were checked (story 31). The flags and receipt rows below name each one. */
export function checkedLine(n: number): string {
  return n === 1 ? "Checked against your one red line." : `Checked against your ${n} red lines.`;
}

function noneMatched(n: number): string {
  return n === 1 ? "It didn't match a sentence in this document." : "None of them matched a sentence in this document.";
}

/**
 * One row per checked red line with no shown flag, in the order the red lines were checked. A
 * quoted sentence must still be verbatim in the stored text at its offset. A red line with neither
 * a shown flag nor a verified receipt line is shown as unavailable: never as "not mentioned", and
 * never left off, so every checked red line is accounted for.
 */
function receiptRows(storedText: string, flagged: Set<string>, receipt: ReceiptLine[], checked: CheckedRedLine[]): ReceiptRow[] {
  const valid = receipt.filter(
    (line) => line.kind === "not_mentioned" || isVerbatimAt(storedText, line.sentence, line.offset),
  );
  const order: CheckedRedLine[] =
    checked.length > 0 ? checked : receipt.map((line) => ({ id: line.redLineId, title: line.redLineTitle }));
  return order
    .filter((redLine) => !flagged.has(redLine.id))
    .map((redLine): ReceiptRow => {
      const line = valid.find((l) => l.redLineId === redLine.id);
      if (!line) return { kind: "unavailable", id: redLine.id, title: redLine.title };
      if (line.kind === "addressed") {
        return { kind: "addressed", id: redLine.id, title: redLine.title, sentence: line.sentence, offset: line.offset };
      }
      return { kind: "not_mentioned", id: redLine.id, title: redLine.title };
    });
}

/** The flags that are shown: verbatim at their offset, with a counter-offer. */
export function shownFlags(storedText: string, flags: Flag[]): Flag[] {
  return flags.filter(
    (flag) => isVerbatimAt(storedText, flag.sourceSentence, flag.offset) && flag.counterOffer.trim() !== "",
  );
}

function flagSource(flag: Flag): CitedSource {
  return { kind: "flag", originId: flagOriginId(flag.redLineId, flag.offset), sentence: flag.sourceSentence, offset: flag.offset };
}

function receiptSource(row: { id: string; sentence: string; offset: number }): CitedSource {
  return { kind: "receipt", originId: receiptOriginId(row.id), sentence: row.sentence, offset: row.offset };
}

/**
 * Every sentence the result quotes, in the order shown: each shown flag's source sentence, then
 * each receipt line's addressing sentence, then the headings the flags' reference alerts quote
 * (ticket 16). Each gets a link into the full text.
 */
export function citedSources(
  storedText: string,
  flags: Flag[],
  receipt: ReceiptLine[],
  checkedRedLines: CheckedRedLine[],
): CitedSource[] {
  const shown = shownFlags(storedText, flags);
  const flagged = new Set(shown.map((flag) => flag.redLineId));
  const fromReceipt = receiptRows(storedText, flagged, receipt, checkedRedLines).flatMap((row) =>
    row.kind === "addressed" ? [receiptSource(row)] : [],
  );
  return [...shown.map(flagSource), ...fromReceipt, ...referenceSources(storedText, shown)];
}

/**
 * The result of one analysis: flags ranked Severe, Moderate, Minor, each with its red line, tier
 * word, plain statement and verified source sentence; then the receipt, one row for every checked
 * red line with no flag; then the two fixed statements. A flag or receipt sentence that is not
 * verbatim in the stored text at its offset is not rendered (ADR-0001). Each flag ends with its
 * counter-offer and a button that copies it; a flag with no counter-offer is malformed and is not
 * rendered either.
 */
export function ResultView({ storedText, party, flags, receipt, checkedRedLines }: ResultViewProps) {
  const shown = shownFlags(storedText, flags);
  const flagged = new Set(shown.map((flag) => flag.redLineId));
  const rows = receiptRows(storedText, flagged, receipt, checkedRedLines);
  // Titles come from the red lines as they were when this check ran (the stored snapshot), never
  // from the reader's current list, so editing a red line later doesn't change an old result.
  const titleOf = (flag: Flag) => checkedRedLines.find((r) => r.id === flag.redLineId)?.title ?? flag.redLineTitle;
  const checkedCount = checkedRedLines.length > 0 ? checkedRedLines.length : new Set([...flagged, ...rows.map((r) => r.id)]).size;
  // Product red lines this run did not check, from the product's own list. Matched by id or title
  // so a red line the reader switched on is never listed as off.
  const switchedOff =
    checkedRedLines.length === 0
      ? []
      : PRODUCT_RED_LINES.filter(
          (p) => !checkedRedLines.some((c) => c.id === p.id || c.title === p.title),
        );

  return (
    <section className="result-view" aria-labelledby="result-heading">
      <h2 id="result-heading">{shown.length === 0 ? "No flags" : flagCount(shown.length)}</h2>
      <p className="result-meta">
        Your party: <strong>{party}</strong>.
        {shown.length > 1 ? " Severe flags come first, then Moderate, then Minor." : null}
      </p>
      {shown.length > 0 ? <p className="result-meta result-hint">{COUNTER_OFFER_HINT}</p> : null}

      {shown.length > 0 ? (
        <ol className="flag-list">
          {shown.map((flag) => {
            const key = `${flag.redLineId}-${flag.offset}`;
            const counterId = `counter-${key}`;
            return (
              <li key={key} className="flag" data-tier={flag.tier.toLowerCase()}>
                <div className="slip-head">
                  <span className="stamp">{flag.tier}</span>
                  <h3 className="flag-line">{titleOf(flag)}</h3>
                </div>
                <p className="flag-statement">{flag.statement}</p>
                <p className="slip-label">Source sentence</p>
                <blockquote className="flag-source">
                  <p>{flag.sourceSentence}</p>
                </blockquote>
                <SourceLink source={flagSource(flag)} />
                <ReferenceAlerts storedText={storedText} flag={flag} />
                <p className="slip-label flag-counter-label">Counter-offer</p>
                <p className="flag-counter" id={counterId}>
                  {flag.counterOffer}
                </p>
                <CopyButton text={flag.counterOffer} redLineTitle={titleOf(flag)} targetId={counterId} />
              </li>
            );
          })}
        </ol>
      ) : null}

      {checkedCount > 0 ? (
        <p className={shown.length === 0 ? "result-empty" : "result-checked"}>
          {checkedLine(checkedCount)}
          {shown.length === 0 && rows.length > 0 ? ` ${noneMatched(checkedCount)}` : null}
        </p>
      ) : null}

      {rows.length > 0 ? (
        <>
          <h3 className="receipt-heading" id="receipt-heading">
            Red lines with no flag
          </h3>
          <ul className="receipt-list" aria-labelledby="receipt-heading">
            {rows.map((row) => (
              <li key={row.id} className="receipt-line" data-kind={row.kind}>
                <div className="receipt-head">
                  {row.kind === "unavailable" ? null : <span className="stamp stamp-plain">No flag</span>}
                  <h4 className="receipt-title">{row.title}</h4>
                </div>
                {row.kind === "addressed" ? (
                  <>
                    <p className="slip-label">What the document says</p>
                    <blockquote className="receipt-source">
                      <p>{row.sentence}</p>
                    </blockquote>
                    <SourceLink source={receiptSource(row)} />
                  </>
                ) : (
                  <p className="receipt-note">{row.kind === "not_mentioned" ? NOTHING_FOUND : RESULT_UNAVAILABLE}</p>
                )}
              </li>
            ))}
          </ul>
        </>
      ) : null}

      <h3 className="receipt-heading" id="next-steps-heading">
        {NEXT_STEPS_HEADING}
      </h3>
      <ul className="next-steps" aria-labelledby="next-steps-heading">
        {shown.length > 0 ? <li>{NEXT_STEP_WITH_FLAGS}</li> : null}
        {NEXT_STEPS_ALWAYS.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ul>

      {switchedOff.length > 0 ? (
        <>
          <h3 className="receipt-heading" id="not-checked-heading">
            {NOT_CHECKED_HEADING}
          </h3>
          <p className="result-meta">{NOT_CHECKED_LEAD}</p>
          <ul className="not-checked-list" aria-labelledby="not-checked-heading">
            {switchedOff.map((redLine) => (
              <li key={redLine.id}>{redLine.title}</li>
            ))}
          </ul>
          <p className="result-meta">
            <Link href="/red-lines">{NOT_CHECKED_LINK}</Link>
          </p>
        </>
      ) : null}

      <p className="proof-statement">{SCOPE_STATEMENT}</p>
      <p className="proof-statement">{PROOF_STATEMENT}</p>
      <p className="legal result-legal">{LEGAL_STATEMENT}</p>
    </section>
  );
}
