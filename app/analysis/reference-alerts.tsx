import type { Flag } from "../../lib/analysis/analyse.ts";
import { referenceAlerts, type ReferenceAlert } from "../../lib/analysis/references.ts";
import { JumpLink } from "./source-links.tsx";
import { flagOriginId, type CitedSource } from "./source-jump.ts";
import { brand } from "../brand";

/**
 * Every line a reference alert shows (ticket 16). Run through the humanizer skill; checked for
 * banned words in tests. A missing reference is worded as what Redline couldn't find, never as a
 * fact about the document: code can confirm a heading is there, not that a document doesn't exist.
 */
export const REFERENCE_COPY = {
  label: "Mentioned in this sentence",
  read: (label: string) => `Read ${label}`,
  missing: (label: string) => `redline couldn't find ${label} in this document.`,
  askForCopy: "Ask the other side for a copy.",
  ambiguous: (label: string) => `This document has more than one ${label}, so redline can't tell which one this sentence means.`,
} as const;

/** The DOM id of the link to a flag's `index`th reference. "Back to the flag" returns here. */
export function referenceOriginId(flag: Pick<Flag, "redLineId" | "offset">, index: number): string {
  return `${flagOriginId(flag.redLineId, flag.offset)}-ref-${index}`;
}

/** The heading a resolved alert quotes, as a source the full text highlights and the alert links to. */
function headingSource(flag: Flag, alert: ReferenceAlert, index: number): CitedSource | null {
  if (alert.resolution.status !== "resolved") return null;
  return {
    kind: "flag",
    originId: referenceOriginId(flag, index),
    sentence: alert.resolution.heading,
    offset: alert.resolution.headingOffset,
  };
}

/** The headings every shown flag's resolved references quote, for the full text to highlight. */
export function referenceSources(storedText: string, flags: Flag[]): CitedSource[] {
  return flags.flatMap((flag) =>
    referenceAlerts(storedText, flag).flatMap((alert, index) => headingSource(flag, alert, index) ?? []),
  );
}

/**
 * The alerts under a flag's source sentence: one per distinct section or document the sentence
 * names. A resolved one links to its heading in the full text and quotes it; the rest say Redline
 * couldn't find it, or couldn't tell which one is meant. Nothing is rendered when there are none.
 */
export function ReferenceAlerts({ storedText, flag }: { storedText: string; flag: Flag }) {
  const alerts = referenceAlerts(storedText, flag);
  if (alerts.length === 0) return null;
  const listId = `${flagOriginId(flag.redLineId, flag.offset)}-refs`;
  return (
    <div className="flag-references">
      <p className="slip-label" id={listId}>
        {REFERENCE_COPY.label}
      </p>
      <ul className="reference-list" aria-labelledby={listId}>
        {alerts.map((alert, index) => {
          const { reference, resolution } = alert;
          const source = headingSource(flag, alert, index);
          return (
            <li key={`${reference.kind}-${reference.label}`} className="reference" data-status={resolution.status}>
              {source && resolution.status === "resolved" ? (
                <>
                  <JumpLink source={source}>{REFERENCE_COPY.read(reference.label)}</JumpLink>
                  <q className="reference-heading">{resolution.heading}</q>
                </>
              ) : resolution.status === "ambiguous" ? (
                <p className="reference-note">{brand(REFERENCE_COPY.ambiguous(reference.kind === "document" ? reference.name : reference.label))}</p>
              ) : (
                <p className="reference-note">
                  {brand(REFERENCE_COPY.missing(reference.label))}
                  {reference.kind === "document" ? ` ${REFERENCE_COPY.askForCopy}` : null}
                </p>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
