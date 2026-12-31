// Scoring a chatbot's answer for PRD T8 (outputs/analyses/redline-t8-protocol.md).
import { describe, expect, it } from "vitest";
import { marksQuoted, quotesIn, sample, scoreAnswer, splitClaims } from "../../eval/t8.ts";

const text = "The Tenant shall pay all legal costs of the Landlord. Rent is due on the first day. The Landlord may enter at any time without notice.";

describe("splitting an answer into claims", () => {
  it("takes each numbered heading as one claim, with its bullets", () => {
    const answer = "Intro.\n\n## Big risks\n\n### 1. Legal costs\nYou pay.\n- No cap.\n\n### 2. Entry\nAny time.\n\n## What to negotiate\n1. A cap\n2. Notice\n\nHope this helps.";
    expect(splitClaims(answer)).toEqual(["### 1. Legal costs\nYou pay.\n- No cap.", "### 2. Entry\nAny time."]);
  });
  it("takes top-level bullets when nothing is numbered, and keeps indented ones with their point", () => {
    expect(splitClaims("Risks:\n- Legal costs\n  - no cap\n- Entry")).toEqual(["- Legal costs\n  - no cap", "- Entry"]);
  });
  it("keeps labels and sub-headings, and the quotes under them, inside their point", () => {
    const answer = '## 1. Costs\n\n**Exact contractual language:**\n\n> "The Tenant shall pay all legal costs of the Landlord."\n\n### Why it hurts\nNo cap.\n\n## 2. Entry\n\n**Exact wording**\n"The Landlord may enter at any time without notice."\n\n## Overall\n1. Be careful\n2. Read it';
    expect(splitClaims(answer)).toHaveLength(2);
    expect(scoreAnswer(text, answer).map((c) => c.traceable)).toEqual([true, true]);
  });
  it("takes the lowest headings as the claims, under groups that are numbered too", () => {
    const answer = "# Review\n\n## 1. High-priority risks\n\nThese matter most.\n\n### 1.1. Legal costs\nYou pay.\n\n### Why this hurts\nNo cap.\n\n### 1.2. Unfavorable entry terms\nAny time.\n\n### Why this hurts\nNo notice.\n\n## 2. Prior negotiations may not protect you\nOnly the lease counts.\n\n## 3. Provisions that are favorable to you\n\n### Rent\nIt is fixed.\n\n## 4. The 10 changes I would insist on\n1. A cap\n2. Notice";
    const claims = splitClaims(answer);
    expect(claims.map((c) => c.split("\n")[0])).toEqual(["### 1.1. Legal costs", "### 1.2. Unfavorable entry terms", "## 2. Prior negotiations may not protect you"]);
    expect(claims[0]).toContain("These matter most.");
    expect(claims[0]).toContain("No cap.");
  });
  it("falls back to headed sections, then paragraphs", () => {
    expect(splitClaims("## Costs\nYou pay.\n\n## Entry\nAny time.\n\n## Bottom line\nCareful.")).toHaveLength(2);
    expect(splitClaims("You pay costs.\n\nThey can enter.")).toHaveLength(2);
  });
});

describe("finding what a claim quotes", () => {
  it("reads inline and block quotes, checks each side of an ellipsis, and skips short phrases", () => {
    expect(quotesIn('It says "Rent is due on the first day" and "legal costs".')).toEqual(["Rent is due on the first day"]);
    expect(quotesIn("1. Costs\n> “The Tenant shall pay ... legal costs of the Landlord.”\nBad.")).toEqual(["The Tenant shall pay", "legal costs of the Landlord."]);
  });
  it("checks each sentence of a quote that joins two places", () => {
    const claims = scoreAnswer(text, "1. Costs\n> The Tenant shall pay all legal costs of the Landlord.\n>\n> The Landlord may enter at any time without notice.\n2. \"Rent is due on the first day. The Tenant waives a jury trial.\"");
    expect(claims.map((c) => c.quotes.map((q) => q.how))).toEqual([["exact", "exact"], ["exact", "missing"]]);
    expect(claims.map((c) => c.traceable)).toEqual([true, true]);
  });
  it("tells exact, loose and missing quotes apart, and one found quote makes a claim traceable", () => {
    const claims = scoreAnswer(text, '1. "Rent is due on the first day."\n2. "the landlord may enter at any time, without notice"\n3. "The Tenant waives a jury trial."\n4. They can raise rent.');
    expect(claims.map((c) => c.quotes[0]?.how)).toEqual(["exact", "loose", "missing", undefined]);
    expect(claims.map((c) => c.traceable)).toEqual([true, true, false, false]);
    expect(marksQuoted(text, claims, ["The Landlord may enter at any time without notice.", "The Tenant shall pay all legal costs of the Landlord."])).toEqual([true, false]);
  });
});

it("picks the same sample every time", () => {
  const items = Array.from({ length: 50 }, (_, i) => i);
  expect(sample(items, 20, 8)).toEqual(sample(items, 20, 8));
  expect(new Set(sample(items, 20, 8)).size).toBe(20);
  expect(sample(items, 20, 8)).not.toEqual(sample(items, 20, 9));
});
