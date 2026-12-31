// Which side of the contract is which (CONTEXT.md D24). The reader picks their party (D10). The
// model says what the document calls that party and the other one, and code checks two things with
// it: that the model did not swap the sides, and that a match costs the reader something. Pure.

/** What the document calls the reader's party and the other side, as the model read it. */
export type Sides = { reader: string; other: string };

export type Hurts = "reader" | "other" | "both";

/** Roles that are always on opposite sides of a contract. */
const OPPOSITE_ROLES: readonly (readonly [readonly string[], readonly string[]])[] = [
  [["employer"], ["employee"]],
  [["landlord", "lessor"], ["tenant", "lessee"]],
  [["buyer", "purchaser"], ["seller"]],
  [["licensor"], ["licensee"]],
];

const FILLER = new Set(["the", "and", "for", "party", "side"]);

function words(text: string): Set<string> {
  const found = text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
  return new Set(found.map((w) => (w.length > 3 ? w.replace(/s$/, "") : w)).filter((w) => w.length > 2 && !FILLER.has(w)));
}

const share = (wanted: Iterable<string>, has: Set<string>) => [...wanted].some((word) => has.has(word));

/**
 * Whether the model seems to have taken the other side for the reader's party: the party's own
 * words sit only in the other side's name, or the reader's side is given the opposite role. It can
 * be wrong either way, so it only ever leads to asking the model again.
 */
export function sidesLookSwapped(party: string, sides: Sides): boolean {
  const wanted = words(party);
  const reader = words(sides.reader);
  const other = words(sides.other);
  if (share(wanted, other) && !share(wanted, reader)) return true;
  return OPPOSITE_ROLES.flatMap(([a, b]) => [[a, b], [b, a]] as const).some(
    ([own, opposite]) =>
      share(own, wanted) && !share(opposite, wanted) && share(opposite, reader) && !share(opposite, other),
  );
}

/** A side's name without its article, case and punctuation, for comparing. */
export const plain = (name: string) =>
  name.toLowerCase().replace(/^\s*the\s+/, "").replace(/[^\p{L}\p{N}]+/gu, " ").trim();

/**
 * Whether a match costs only the other side. The model says so outright, or names the other side
 * as the one that loses while still calling it the reader's problem.
 */
export function costsOnlyOtherSide(match: { losingParty: string; hurts: Hurts }, sides: Sides): boolean {
  if (match.hurts !== "reader") return match.hurts === "other";
  const other = plain(sides.other);
  return other !== "" && other !== plain(sides.reader) && plain(match.losingParty) === other;
}
