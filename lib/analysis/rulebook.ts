// Which redlines a check uses (CONTEXT.md D22): always all eleven product redlines, worded as
// PRD.md section 5 words them. Nobody picks, switches off, rewords or adds redlines, signed in or
// not, so every check of every contract is checked the same way. A request that still names
// `redLineIds` (a page loaded before this change) is checked against all eleven all the same.

import { PRODUCT_RED_LINES, type RedLine } from "../red-lines/defaults.ts";
import { toRedLine } from "../red-lines/store.ts";

/** The eleven redlines every check uses, in PRD order, with only the fields analysis needs. */
export function checkRedLines(): RedLine[] {
  return PRODUCT_RED_LINES.map(toRedLine);
}
