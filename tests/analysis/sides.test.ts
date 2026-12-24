import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { sidesLookSwapped, type Sides } from "../../lib/analysis/sides.ts";

describe("sidesLookSwapped", () => {
  it("catches the two swaps in the saved run on real contracts, and nothing else", () => {
    const run = JSON.parse(readFileSync(new URL("../../eval-runs/2026-12-24T18-03-29Z-real.json", import.meta.url), "utf8"));
    const results = run.results as { contract: number; run: string; party: string; proposed: { parties: Sides }[] }[];
    const swapped = results.filter((r) => sidesLookSwapped(r.party, r.proposed[0]!.parties));
    expect(results).toHaveLength(44);
    expect(swapped.map((r) => [r.contract, r.run])).toEqual([[10, "other-party"], [13, "other-party"]]);
  });

  it("reads the party's own words and opposite roles", () => {
    expect(sidesLookSwapped("tenant", { reader: "Lessor", other: "Acme Ltd" })).toBe(true);
    expect(sidesLookSwapped("tenant", { reader: "Lessee", other: "Lessor" })).toBe(false);
    expect(sidesLookSwapped("freelancer", { reader: "Contractor", other: "Company" })).toBe(false);
    expect(sidesLookSwapped("the vendors", { reader: "the City", other: "Vendor" })).toBe(true);
  });
});
