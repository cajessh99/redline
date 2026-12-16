// Which red lines a check uses (D4: they are the whole rulebook; D18: chosen on every check).
//
// The red lines a check can choose from: signed in, the reader's whole saved list, on and off;
// signed out, or with accounts not configured, the eleven product red lines held in code
// (BUILD-REPORT.md B3). A check names the ones it uses by id. A check that names none uses the
// ones switched on (the saved list's, or the product defaults). A choice applies to that check
// only and never changes the saved list.
//
// A signed-in reader whose list can't be loaded gets an error, never the defaults: that would
// check against a rulebook they didn't set. An id the reader doesn't have is refused, never
// dropped, so a check never runs against fewer red lines than the reader saw switched on.

import { PRODUCT_RED_LINES, type RedLine } from "../red-lines/defaults.ts";
import { toRedLine } from "../red-lines/store.ts";

/** A red line a check can choose, with whether it starts switched on. */
export type AvailableRedLine = RedLine & { enabled: boolean };

export type Rulebook =
  | { ok: true; redLines: RedLine[] }
  | { ok: false; code: "red_lines_unavailable" | "bad_request"; error: string };

/** The eleven product red lines as a reader without an account starts from. */
export function productRedLinesForCheck(): AvailableRedLine[] {
  return PRODUCT_RED_LINES.map((redLine) => ({ ...toRedLine(redLine), enabled: redLine.enabledByDefault }));
}

/** A request body's `redLineIds`, unchecked, or undefined when the body has none. */
export function redLineIdsOf(body: unknown): unknown {
  if (typeof body !== "object" || body === null) return undefined;
  return (body as { redLineIds?: unknown }).redLineIds;
}

/** The ids a request names, or null when the request names none, or "bad" when it is malformed. */
function requestedIds(requested: unknown): string[] | null | "bad" {
  if (requested === undefined || requested === null) return null;
  if (!Array.isArray(requested)) return "bad";
  if (!requested.every((id) => typeof id === "string")) return "bad";
  return requested;
}

/**
 * `loadReaderRedLines` is null when nobody is signed in. `requested` is the request's
 * `redLineIds`, unchecked.
 */
export async function rulebookFor(
  loadReaderRedLines: (() => Promise<AvailableRedLine[]>) | null,
  requested?: unknown,
): Promise<Rulebook> {
  const ids = requestedIds(requested);
  if (ids === "bad") return { ok: false, code: "bad_request", error: "redLineIds is not a list of ids" };

  let available: AvailableRedLine[];
  if (!loadReaderRedLines) {
    available = productRedLinesForCheck();
  } else {
    try {
      available = await loadReaderRedLines();
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      return { ok: false, code: "red_lines_unavailable", error: message };
    }
  }

  if (ids === null) return { ok: true, redLines: available.filter((r) => r.enabled).map(toRedLine) };

  const chosen = new Set(ids);
  const known = new Set(available.map((r) => r.id));
  const unknown = ids.find((id) => !known.has(id));
  if (unknown !== undefined) return { ok: false, code: "bad_request", error: `no red line ${unknown} for this reader` };
  return { ok: true, redLines: available.filter((r) => chosen.has(r.id)).map(toRedLine) };
}
