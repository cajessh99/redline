import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import Landing from "../../app/page.js";
import { metadata } from "../../app/layout.js";
import { clauses, flags, parties, receipt } from "../../app/sample.js";
import { PRODUCT_RED_LINES } from "../../lib/red-lines/defaults.ts";
import { LANDING_NAMES } from "../../lib/red-lines/landing-names.ts";
import { findBannedWord } from "../../lib/copy/banned-words.ts";
import { TIER_MEANINGS } from "../../app/try-sample.js";

const html = renderToStaticMarkup(createElement(Landing));

function decode(text: string): string {
  return text
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(Number(dec)))
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");
}

/** Everything a reader sees or hears: element text plus aria-label values, entities decoded. */
function readerText(markup: string): string {
  const labels = [...markup.matchAll(/aria-label="([^"]*)"/g)].map((m) => m[1]);
  const text = markup.replace(/<[^>]+>/g, " ");
  return decode([text, ...labels].join(" ")).replace(/\s+/g, " ");
}

const text = readerText(html);

// The sample contract's own clauses (and the source sentences quoted from them) are contract
// wording, not Redline's copy; a real contract says "may" all the time. They are cut out before
// the banned-word scan. Everything Redline says about them (statements, counter-offers, red lines)
// stays in.
const contractWording = [parties, ...clauses.map((c) => c.text), ...flags.map((f) => f.source)].sort(
  (a, b) => b.length - a.length,
);
const redlineCopy = contractWording.reduce((rest, quote) => rest.split(quote).join(" "), text);

describe("landing page", () => {
  it("leads to a check with no account, and offers sign-up only for saving (CONTEXT.md D19)", () => {
    const actions = [...html.matchAll(/<a[^>]*class="action"[^>]*>[^<]*<\/a>/g)].map((m) => m[0]);
    expect(actions.length).toBeGreaterThan(0);
    for (const action of actions) expect(action).toMatch(/href="\/check"[^>]*>Check a contract</);
    expect(html).toContain('href="/sign-up"');
    expect(html).toMatch(/<a[^>]*href="\/sign-in"[^>]*>Sign in<\/a>/);
    expect(text).toContain("No account required");
  });

  it("lists all eleven red lines as switched on when you start", () => {
    for (const redLine of PRODUCT_RED_LINES) expect(text).toContain(LANDING_NAMES[redLine.id]);
    expect(text).toContain("These eleven redline reviews help clarify details");
    expect(text).not.toMatch(/Five are on/);
  });

  it("uses the landing page's redline names on every sample flag and receipt line", () => {
    const titles = Object.values(LANDING_NAMES);
    for (const flag of flags) expect(titles).toContain(flag.redLine);
    for (const line of receipt) expect(titles).toContain(line);
  });

  it("names the six accepted document types", () => {
    for (const type of [
      "Client contracts",
      "Vendor and supplier contracts",
      "Employment offers and non-competes",
      "Leases",
      "Memberships and subscriptions",
      "Terms of service",
    ]) {
      expect(text).toContain(type);
    }
  });

  it("says scanned documents are not accepted, and no longer says terms of service are refused", () => {
    expect(text).toContain("redline reads Client contracts");
    expect(text).toMatch(/Scans and photos are read only if you ask/);
    expect(text).toMatch(/too unclear to read reliably is turned away/);
    expect(text).not.toMatch(/Terms of service and memberships/);
  });

  it("no longer carries the scope statement the owner removed", () => {
    expect(text).not.toContain("redline checks the document only against");
  });

  it("says every flag quotes the sentence it came from", () => {
    expect(text).toContain("Quotes the exact sentence");
  });

  it("says under Disclaimers what happens to the contract text, and links to the privacy page", () => {
    expect(text).toContain("Disclaimers");
    expect(text).toContain("With an account, redline keeps the text and result until you delete the document");
    expect(text).not.toContain("Without an account, redline keeps nothing");
    expect(html).toMatch(/<a[^>]*href="\/privacy"[^>]*>Data Policies &amp; Disclaimers<\/a>/);
  });

  it("says it is not legal advice and makes no claim about the law where the reader lives", () => {
    expect(text).toContain("Not legal advice. redline reports what your contract says");
    expect(text).toContain("not what the law allows where you live or whether you should sign");
  });

  it("shows each sample flag with its source sentence taken word for word from its clause", () => {
    for (const flag of flags) {
      const clause = clauses.find((c) => c.id === flag.clause);
      expect(clause?.text, flag.key).toContain(flag.source);
      expect(text).toContain(flag.statement);
      expect(text).toContain(flag.counter);
      expect(text).toContain(flag.source);
    }
  });

  it("prints the tier word on every tab", () => {
    const tabs = [...html.matchAll(/<button[^>]*class="tab"[^>]*>(.*?)<\/button>/g)];
    expect(tabs).toHaveLength(flags.length);
    // Tabs follow the contract's clause order, not the ranking.
    const inPageOrder = clauses.filter((c) => c.flag).map((c) => flags.find((f) => f.key === c.flag));
    tabs.forEach((tab, i) => expect(tab[1]).toContain(`<span class="tab-word">${inPageOrder[i]?.tier}</span>`));
  });

  it("uses no banned word in Redline's own copy", () => {
    // The scan still covers every statement and counter-offer after the contract wording is cut.
    for (const flag of flags) {
      expect(redlineCopy).toContain(flag.statement);
      expect(redlineCopy).toContain(flag.counter);
    }
    expect(findBannedWord(redlineCopy)).toBeNull();
    expect(findBannedWord(`${metadata.title} ${metadata.description}`)).toBeNull();
  });

  it("shows no prices, counts, testimonials, or accuracy figures", () => {
    expect(text).not.toMatch(/[$€£]\s?\d/);
    expect(text).not.toMatch(/\d\s?%/);
    expect(text).not.toMatch(/\b(pric(e|ing)|per month|testimonial|customers|accura(te|cy))\b/i);
    expect(text).not.toMatch(/\b\d[\d,]*\+?\s+(users|freelancers|contracts checked|people)\b/i);
  });

  it("loads only Vercel's cookieless analytics, nothing else", () => {
    // Vercel's analytics injects its script from the browser after load (tests/landing/analytics.test.ts
    // proves the landing page renders it), so the server markup carries no script tag of any kind.
    expect(html).not.toMatch(/<script/i);
    expect(html).not.toMatch(/gtag|googletagmanager|plausible|segment|mixpanel|posthog|hotjar|cookie/i);

    // The only analytics or tracking package installed is Vercel's.
    const pkg = JSON.parse(readFileSync(new URL("../../package.json", import.meta.url), "utf8"));
    const installed = Object.keys({ ...pkg.dependencies, ...pkg.devDependencies });
    const trackers = installed.filter((name) =>
      /analytics|gtag|tag-?manager|plausible|segment|mixpanel|posthog|hotjar|amplitude|umami|fathom|matomo|cookie/i.test(
        name,
      ),
    );
    expect(trackers).toEqual(["@vercel/analytics"]);
  });

  it("says once, in Try it, what each tier means", () => {
    for (const [tier, meaning] of Object.entries(TIER_MEANINGS)) {
      expect(text).toContain(meaning);
      expect(text.split(meaning).length - 1, tier).toBe(1);
      expect(findBannedWord(meaning), tier).toBeNull();
    }
  });

  it("never names a redline as I or me", () => {
    for (const name of Object.values(LANDING_NAMES)) expect(name).not.toMatch(/\b(I|me|my)\b/);
  });
});
