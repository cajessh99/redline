// Loads the owner's marks (marks.json) and the collected texts, which are never committed.
import { existsSync, readFileSync } from "node:fs";
import { dropPageNumbers } from "./text.ts";
import type { ProductRedLineId, Tier } from "../../lib/red-lines/defaults.ts";

export type Mark = { redLine: ProductRedLineId; severity: Tier; sentence: string };
export type RealContract = {
  number: number;
  type: string;
  name: string;
  party: string;
  form: string;
  approxWords: number;
  url: string;
  chosenToBeClean: boolean;
  marks: Mark[];
};

export const TEXTS_DIR = new URL("./texts/", import.meta.url);

/** The other side of each contract, for PRD T5 (party inversion). */
export const OTHER_PARTY: Record<number, string> = {
  1: "landlord", 2: "company", 3: "employer", 4: "landlord", 5: "landlord", 6: "landlord",
  7: "company", 8: "company", 9: "company", 10: "employer", 11: "employer", 12: "employer",
  13: "market", 14: "city", 15: "buyer", 16: "city", 17: "guild", 18: "operator buying the forage",
  19: "app provider", 20: "service provider", 21: "university", 22: "landlord",
};

export function loadContracts(): RealContract[] {
  const raw = readFileSync(new URL("./marks.json", import.meta.url), "utf8");
  return (JSON.parse(raw) as { contracts: RealContract[] }).contracts;
}

export const textFile = (number: number) => new URL(`${String(number).padStart(2, "0")}.txt`, TEXTS_DIR);

export function loadText(number: number): string | null {
  const file = textFile(number);
  return existsSync(file) ? dropPageNumbers(readFileSync(file, "utf8")) : null;
}
