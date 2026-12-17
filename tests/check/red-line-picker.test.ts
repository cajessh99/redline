// The red-line picker on the check page (CONTEXT.md D18).
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import {
  chosenIds,
  initialChoice,
  PICKER_COPY,
  RedLinePicker,
  type PickableRedLine,
} from "../../app/check/red-line-picker.tsx";
import { productRedLinesForCheck } from "../../lib/analysis/rulebook.ts";
import { findBannedWord } from "../../lib/copy/banned-words.ts";
import { PRODUCT_RED_LINES } from "../../lib/red-lines/defaults.ts";

const product: PickableRedLine[] = productRedLinesForCheck().map(({ id, title, enabled }) => ({ id, title, enabled }));

function render(chosen: Set<string>, extra: { signedIn?: boolean; problem?: boolean } = {}): string {
  return renderToStaticMarkup(
    createElement(RedLinePicker, {
      idBase: "rl",
      redLines: product,
      chosen,
      onChange: () => {},
      signedIn: extra.signedIn ?? false,
      problem: extra.problem ?? false,
      disabled: false,
    }),
  );
}

describe("red-line picker", () => {
  it("starts with exactly the red lines switched on by default", () => {
    expect([...initialChoice(product)]).toEqual(PRODUCT_RED_LINES.filter((r) => r.enabledByDefault).map((r) => r.id));
  });

  it("lists every red line, in list order, with its box ticked only when chosen", () => {
    const chosen = new Set(["auto-renewal"]);
    const html = render(chosen);
    let last = -1;
    for (const redLine of product) {
      const at = html.indexOf(`value="${redLine.id}"`);
      expect(at).toBeGreaterThan(last);
      last = at;
      expect(html).toContain(redLine.title.replace(/'/g, "&#x27;"));
    }
    const ticked = [...html.matchAll(/<input[^>]*>/g)]
      .map((m) => m[0])
      .filter((tag) => /\schecked(=""|\s|>|\/)/.test(tag))
      .map((tag) => /value="([^"]+)"/.exec(tag)![1]);
    expect(ticked).toEqual(["auto-renewal"]);
    expect(html).toContain(PICKER_COPY.count(1, 11));
    expect(html).toContain(PICKER_COPY.allOn);
  });

  it("hides 'switch all on' once all are on", () => {
    const html = render(new Set(product.map((r) => r.id)));
    expect(html).toContain(PICKER_COPY.count(11, 11));
    expect(html).not.toContain(PICKER_COPY.allOn);
  });

  it("returns chosen ids in list order, whatever order they were ticked in", () => {
    expect(chosenIds(product, new Set(["late-fees", "ip-assignment"]))).toEqual(["ip-assignment", "late-fees"]);
  });

  it("tells a signed-in reader the choice is for this check only, and links to the saved list", () => {
    expect(render(new Set(), { signedIn: false })).not.toContain(PICKER_COPY.savedListHint);
    const html = render(new Set(), { signedIn: true });
    expect(html).toContain(PICKER_COPY.savedListHint);
    expect(html).toContain('href="/red-lines"');
  });

  it("shows the none-chosen problem tied to the group", () => {
    const html = render(new Set(), { problem: true });
    expect(html).toContain(PICKER_COPY.noneChosen);
    expect(html).toContain('aria-invalid="true"');
    expect(html).toContain('aria-describedby="rl-hint rl-error"');
  });

  it("uses no banned word in its copy", () => {
    const copy = Object.values(PICKER_COPY).map((v) => (typeof v === "function" ? v(3, 11) : v));
    for (const text of copy) expect(findBannedWord(text)).toBeNull();
  });
});
