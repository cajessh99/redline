// The owner's marks on real contracts keep their shape: known red lines, known tiers, and the mix
// PRD.md section 4 asks for. No model and no network.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { PRODUCT_RED_LINES } from "../../lib/red-lines/defaults.ts";

type Contract = {
  number: number;
  type: string;
  party: string;
  url: string;
  chosenToBeClean: boolean;
  marks: { redLine: string; severity: string; sentence: string }[];
};
const { contracts } = JSON.parse(
  readFileSync(new URL("../../eval/real-contracts/marks.json", import.meta.url), "utf8"),
) as { contracts: Contract[] };

describe("the owner's marks on real contracts", () => {
  it("holds 22 numbered contracts, each with a party and a link", () => {
    expect(contracts.map((c) => c.number)).toEqual(Array.from({ length: 22 }, (_, i) => i + 1));
    for (const c of contracts) {
      expect(c.party).not.toBe("");
      expect(c.url).toMatch(/^https?:\/\//);
    }
  });

  it("uses only tiers the PRD defines for each red line, and marks no sentence twice", () => {
    for (const c of contracts) {
      for (const mark of c.marks) {
        const redLine = PRODUCT_RED_LINES.find((r) => r.id === mark.redLine);
        expect(Object.keys(redLine?.tiers ?? {})).toContain(mark.severity);
        expect(mark.sentence.trim()).not.toBe("");
      }
      const keys = c.marks.map((m) => `${m.redLine}: ${m.sentence}`);
      expect(new Set(keys).size).toBe(keys.length);
    }
  });

  it("meets the mix in PRD.md section 4", () => {
    const count = (...types: string[]) => contracts.filter((c) => types.includes(c.type)).length;
    expect(count("Client contract")).toBeGreaterThanOrEqual(4);
    expect(count("Lease")).toBeGreaterThanOrEqual(4);
    expect(count("Employment")).toBeGreaterThanOrEqual(4);
    expect(count("Membership", "Terms of service")).toBeGreaterThanOrEqual(4);
    const clean = contracts.filter((c) => c.marks.length === 0);
    expect(clean.length).toBeGreaterThanOrEqual(5);
    expect(clean.every((c) => c.chosenToBeClean)).toBe(true);
  });
});
