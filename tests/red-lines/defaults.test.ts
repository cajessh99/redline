import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  DEFAULT_RED_LINE_IDS,
  OFFERED_RED_LINE_IDS,
  PRODUCT_RED_LINES,
  TIERS,
  defaultEnabledRedLines,
  firstFiveRedLines,
} from "../../lib/red-lines/defaults.ts";
import { findBannedWord } from "../../lib/copy/banned-words.ts";

// PRD.md wraps lines, so compare against its text with every whitespace run collapsed.
const prd = readFileSync(new URL("../../PRD.md", import.meta.url), "utf8").replace(/\s+/g, " ");
const section5 = prd.slice(prd.indexOf("## 5. My red lines"), prd.indexOf("## 6."));

describe("product red lines", () => {
  it("has the eleven fixed ids, all on by default since the D18 gate held, the first five kept apart", () => {
    expect(PRODUCT_RED_LINES.map((r) => r.id)).toEqual([...DEFAULT_RED_LINE_IDS, ...OFFERED_RED_LINE_IDS]);
    expect(defaultEnabledRedLines().map((r) => r.id)).toEqual(PRODUCT_RED_LINES.map((r) => r.id));
    expect(firstFiveRedLines().map((r) => r.id)).toEqual([...DEFAULT_RED_LINE_IDS]);
    for (const redLine of PRODUCT_RED_LINES) {
      const isFirstFive = (DEFAULT_RED_LINE_IDS as readonly string[]).includes(redLine.id);
      expect(redLine.kind).toBe(isFirstFive ? "default" : "offered");
      expect(redLine.enabledByDefault).toBe(true);
    }
  });

  it("gives each of the first five all three tiers, and their sentences appear verbatim in PRD.md section 5", () => {
    for (const redLine of firstFiveRedLines()) {
      expect(Object.keys(redLine.tiers)).toEqual([...TIERS]);
      for (const tier of TIERS) {
        const sentence = redLine.tiers[tier] as string;
        expect(sentence.startsWith(`${tier} when `)).toBe(true);
        expect(section5).toContain(sentence);
      }
      expect(section5).toContain(` ${redLine.title}.**`);
    }
  });

  it("gives every red line a \"Matches when\" sentence from PRD.md section 5 as its description", () => {
    for (const redLine of PRODUCT_RED_LINES) {
      expect(section5).toContain(`Matches when: ${redLine.description}`);
      expect(redLine.description).not.toBe(`${redLine.title}.`);
    }
  });

  it("words every red line for any reader: no freelancer-only words, no banned words", () => {
    for (const redLine of PRODUCT_RED_LINES) {
      const text = [redLine.title, redLine.description, ...Object.values(redLine.tiers)].join(" ");
      expect(text).not.toMatch(/\b(client|engagement|freelancer)\b/i);
      expect(findBannedWord(text)).toBeNull();
    }
  });

  it("takes every offered item's title, description and tier text from PRD.md section 5", () => {
    for (const redLine of PRODUCT_RED_LINES.filter((r) => r.kind === "offered")) {
      expect(section5).toContain(`**${redLine.title}.**`);
      const tiers = Object.entries(redLine.tiers);
      expect(tiers.length).toBeGreaterThan(0);
      for (const [, text] of tiers) expect(section5).toContain(text);
    }
  });
});
