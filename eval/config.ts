// What the eval decides that the product does not: how this product's red lines map onto the gold
// set's seven clause types, which gold types are in scope, and which party each document is read
// for. eval/README.md gives the reason for each choice.

import { DEFAULT_RED_LINE_IDS, type ProductRedLineId } from "../lib/red-lines/defaults.ts";
import { GOLD_CLAUSE_TYPES, type GoldClauseType } from "./gold-set.ts";

/**
 * Each product red line, mapped onto the gold clause type it covers, or null when the gold set
 * has no type for it. Every product red line is listed, whether or not it is switched on by default.
 */
export const RED_LINE_TO_GOLD_TYPE: Record<ProductRedLineId, GoldClauseType | null> = {
  // Default on (PRD section 5, items 1 to 5). These are the red lines npm run smoke checks.
  "ip-assignment": null,
  "uncapped-indemnity": "indemnification",
  "non-compete": "non-compete",
  "discretionary-payment": null,
  "termination-without-pay": null,
  // Offered, default off (PRD section 5, items 6 to 11).
  "auto-renewal": "auto-renewal",
  arbitration: "arbitration-and-class-action-waiver",
  "unilateral-changes": "unilateral-modification",
  "late-fees": "fee-escalators-and-late-fees",
  "fee-escalators": "fee-escalators-and-late-fees",
  "client-liability-cap": "limitation-of-liability",
};

/** The gold type a flag's red line names, or null for a red line outside the gold set's types. */
export function goldTypeOf(redLineId: string): GoldClauseType | null {
  return (RED_LINE_TO_GOLD_TYPE as Record<string, GoldClauseType | null>)[redLineId] ?? null;
}

/**
 * Gold types a run can flag: the types covered by the red lines switched on for it. A planted
 * clause of any other type is out of scope for that run and never counted as a miss.
 */
export function inScopeGoldTypes(redLineIds: readonly string[]): GoldClauseType[] {
  const types = redLineIds.map(goldTypeOf).filter((type) => type !== null);
  return GOLD_CLAUSE_TYPES.filter((type) => types.includes(type));
}

/**
 * Gold types this product flags out of the box: the types a default-on red line covers. The other
 * gold types map only to red lines that ship switched off, so the run that smoke makes cannot flag
 * them.
 */
export const IN_SCOPE_GOLD_TYPES: readonly GoldClauseType[] = inScopeGoldTypes(DEFAULT_RED_LINE_IDS);

/**
 * The reader's party for each gold document. The product never infers a party (PRD section 3,
 * item 2), so a person running the eval has to give one, as a reader would. Each is the side the
 * planted clauses work against, worded as the document names that side. Where the document
 * defines no term for it, the wording is what a reader would type.
 */
export const PARTY_BY_DOCUMENT: Record<string, string> = {
  "adhesion-contract": "Member",
  "clean-document": "Plot Holder",
  "saas-subscription": "you (the subscriber)",
  "offer-letter": "you (the Candidate being offered employment)",
  "storage-unit-rental": "Occupant",
  "phone-plan-terms": "you (the customer)",
  "internship-agreement": "Analyst",
  "library-volunteer-agreement": "the volunteer",
  "swim-lesson-registration": "the parent or guardian registering",
};
