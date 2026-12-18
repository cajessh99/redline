// The redlines page (CONTEXT.md D22): the eleven redlines every check uses, read only, each with
// its "Matches when" sentence and its tiers word for word from PRD.md section 5.
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { RedlineList, REDLINES_PAGE_COPY } from "../../app/red-lines/redline-list.tsx";
import { findBannedWord } from "../../lib/copy/banned-words.ts";
import { PRODUCT_RED_LINES } from "../../lib/red-lines/defaults.ts";

const prd = readFileSync(new URL("../../PRD.md", import.meta.url), "utf8").replace(/\s+/g, " ");
const section5 = prd.slice(prd.indexOf("## 5. My red lines"), prd.indexOf("## 6."));

function decode(markup: string): string {
  return markup
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(Number(dec)))
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");
}

const html = decode(renderToStaticMarkup(createElement(RedlineList)));

describe("redlines page", () => {
  it("lists all eleven product redlines in PRD order, with no switch, edit or delete", () => {
    let last = -1;
    for (const redLine of PRODUCT_RED_LINES) {
      const at = html.indexOf(`>${redLine.title}</h2>`);
      expect(at, redLine.id).toBeGreaterThan(last);
      last = at;
    }
    expect(PRODUCT_RED_LINES).toHaveLength(11);
    expect(html).not.toMatch(/role="switch"|<button|<input|<form/);
  });

  it("shows each redline's Matches when sentence and tier descriptions word for word from PRD section 5", () => {
    let tierCount = 0;
    for (const redLine of PRODUCT_RED_LINES) {
      const start = html.indexOf(`>${redLine.title}</h2>`);
      const end = html.indexOf("</li>", start);
      const item = html.slice(start, end);
      expect(item).toContain(redLine.description);
      for (const [tier, text] of Object.entries(redLine.tiers)) {
        expect(section5).toContain(text);
        expect(item).toContain(`<span class="stamp">${tier}</span></dt><dd>${text}</dd>`);
        tierCount++;
      }
      const shownTiers = [...item.matchAll(/class="stamp">(\w+)</g)].map((m) => m[1]);
      expect(shownTiers).toEqual(Object.keys(redLine.tiers));
    }
    expect(tierCount).toBe(5 * 3 + 7);
  });

  it("uses no banned word in its own copy", () => {
    expect(findBannedWord(`${REDLINES_PAGE_COPY.title} ${REDLINES_PAGE_COPY.lead}`)).toBeNull();
  });
});
