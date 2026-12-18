// Reference alerts on the result page (ticket 16), rendered to HTML from gold-set documents: each
// flag shows its alerts under the source sentence, a resolved alert links to its heading, and the
// full text highlights that heading so the link lands on it. Also the copy.
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { loadGoldSet } from "../../eval/gold-set.ts";
import { REFERENCE_COPY, referenceOriginId } from "../../app/analysis/reference-alerts.tsx";
import { FullTextSheet } from "../../app/analysis/full-text.tsx";
import { ReadingDesk } from "../../app/analysis/reading-desk.tsx";
import { citedSources } from "../../app/analysis/result-view.tsx";
import { FULL_TEXT_COPY, jumpTarget } from "../../app/analysis/source-jump.ts";
import type { Flag } from "../../lib/analysis/analyse.ts";
import { findBannedWord } from "../../lib/copy/banned-words.ts";

const gold = loadGoldSet();

function document(id: string) {
  const doc = gold.find((d) => d.id === id);
  if (!doc) throw new Error(`no gold document ${id}`);
  return doc;
}

function flagFor(docId: string, clauseId: string, redLineId: string): Flag {
  const clause = document(docId).planted.find((p) => p.id === clauseId)!;
  return {
    redLineId,
    redLineTitle: redLineId,
    tier: "Severe",
    statement: "A statement.",
    sourceSentence: clause.normalisedSentence,
    offset: clause.start,
    counterOffer: "A counter-offer.",
  };
}

function render(text: string, flags: Flag[]): string {
  return renderToStaticMarkup(
    createElement(ReadingDesk, {
      storedText: text,
      party: "Analyst",
      flags,
      receipt: [],
      checkedRedLines: [],
      questions: null,
    }),
  );
}

function decode(markup: string): string {
  return markup
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(Number(dec)))
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");
}

describe("reference alerts on the result page", () => {
  it("links each resolved section to its heading, which the full text highlights", () => {
    const doc = document("internship-agreement");
    const flag = flagFor("internship-agreement", "P-04", "uncapped-indemnity");
    const html = decode(render(doc.text, [flag]));

    expect(html).toContain(`>${REFERENCE_COPY.label}</p>`);
    const headings = ["4. CONFIDENTIALITY", "5. POST-PROGRAMME OBLIGATIONS"];
    headings.forEach((heading, index) => {
      const target = jumpTarget({ sentence: heading, offset: doc.text.indexOf(heading) });
      const label = REFERENCE_COPY.read(`Section ${heading.charAt(0)}`);
      expect(html).toContain(`<a id="${referenceOriginId(flag, index)}" href="#${target}">${label}</a>`);
      expect(html).toContain(`<q class="reference-heading">${heading}</q>`);
      // The full text marks the heading under the id the link points at, and nothing else.
      expect(html).toMatch(new RegExp(`<mark id="${target}"[^>]*>${heading}</mark>`));
    });
  });

  it("says a document it couldn't find is missing, and to ask for a copy", () => {
    const doc = document("offer-letter");
    const flag = flagFor("offer-letter", "P-02", "non-compete");
    const html = decode(render(doc.text, [flag]));
    // The product name is wrapped in its brand style; the words are unchanged.
    expect(html.replace(/<span class="brand-name">(redline)<\/span>/g, "$1")).toContain(`${REFERENCE_COPY.missing("Exhibit B")} ${REFERENCE_COPY.askForCopy}`);
    expect(html).not.toContain(">Read Exhibit B<");
  });

  it("shows no alerts for a flag whose sentence names nothing", () => {
    const doc = document("internship-agreement");
    const clause = doc.planted.find((p) => !/Section|List|Handbook|Exhibit/.test(p.normalisedSentence))!;
    const flag = { ...flagFor("internship-agreement", "P-04", "x"), sourceSentence: clause.normalisedSentence, offset: clause.start };
    expect(render(doc.text, [flag])).not.toContain(REFERENCE_COPY.label);
  });

  it("leads back from the highlighted heading to the alert the reader followed", () => {
    const doc = document("internship-agreement");
    const flag = flagFor("internship-agreement", "P-04", "uncapped-indemnity");
    const sources = citedSources(doc.text, [flag], [], []);
    const heading = sources.find((s) => s.originId === referenceOriginId(flag, 1))!;
    expect(heading.sentence).toBe("5. POST-PROGRAMME OBLIGATIONS");
    const active = { spanId: jumpTarget(heading), originId: heading.originId, kind: heading.kind };
    const html = renderToStaticMarkup(createElement(FullTextSheet, { storedText: doc.text, sources, active, open: true }));
    expect(html).toContain(`<a class="back-link" href="#${heading.originId}">${FULL_TEXT_COPY.back.flag}</a>`);
  });

  it("uses no banned word in its copy", () => {
    const lines = [
      REFERENCE_COPY.label,
      REFERENCE_COPY.read("Section 5"),
      REFERENCE_COPY.missing("Exhibit B"),
      REFERENCE_COPY.askForCopy,
      REFERENCE_COPY.ambiguous("Section 5"),
    ];
    for (const line of lines) expect(findBannedWord(line), line).toBeNull();
  });
});
