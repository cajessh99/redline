// References inside a flagged sentence (ticket 16): finding them, resolving them against the stored
// text, and checking every alert verbatim before it can be shown. No model and no network.
import { describe, expect, it } from "vitest";
import { loadGoldSet } from "../../eval/gold-set.ts";
import {
  findReferences,
  isAlertVerbatim,
  referenceAlerts,
  resolveReference,
  type Reference,
} from "../../lib/analysis/references.ts";

/** The parts of a reference a reader would notice, for compact expectations. */
function brief(references: Reference[]): string[] {
  return references.map((r) => `${r.kind}: ${r.label} <${r.text}>`);
}

describe("findReferences", () => {
  it("finds a single section", () => {
    expect(brief(findReferences("as set out in Section 5 of this Agreement."))).toEqual(["section: Section 5 <Section 5>"]);
  });

  it("splits a list of sections into one reference each", () => {
    expect(brief(findReferences("subject to Sections 4 and 5."))).toEqual([
      "section: Section 4 <Sections 4 and 5>",
      "section: Section 5 <Sections 4 and 5>",
    ]);
    expect(brief(findReferences("under clauses 3, 4 or 7"))).toEqual([
      "section: Clause 3 <clauses 3, 4 or 7>",
      "section: Clause 4 <clauses 3, 4 or 7>",
      "section: Clause 7 <clauses 3, 4 or 7>",
    ]);
  });

  it("finds each section when the word is repeated", () => {
    expect(brief(findReferences("a breach of Section 4 or Section 5"))).toEqual([
      "section: Section 4 <Section 4>",
      "section: Section 5 <Section 5>",
    ]);
  });

  it("finds clauses and paragraphs, in any letter case", () => {
    expect(brief(findReferences("see clause 5"))).toEqual(["section: Clause 5 <clause 5>"]);
    expect(brief(findReferences("see paragraph 5"))).toEqual(["section: Paragraph 5 <paragraph 5>"]);
    expect(brief(findReferences("SEE SECTION 7"))).toEqual(["section: Section 7 <SECTION 7>"]);
  });

  it("finds dotted numbers, with or without a word before them", () => {
    expect(brief(findReferences("as described in 5.2, and in Section 12.3.1."))).toEqual([
      "section: Section 5.2 <5.2>",
      "section: Section 12.3.1 <Section 12.3.1>",
    ]);
  });

  it("does not take money, percentages or a number in brackets for a section", () => {
    expect(findReferences("a fee of $5.50 rising by 2.5% after twelve (12) months")).toEqual([]);
  });

  it("finds exhibits, schedules, appendices and annexes", () => {
    expect(brief(findReferences("defined in Exhibit B, Schedule 1, Appendix A and Annex 2."))).toEqual([
      "document: Exhibit B <Exhibit B>",
      "document: Schedule 1 <Schedule 1>",
      "document: Appendix A <Appendix A>",
      "document: Annex 2 <Annex 2>",
    ]);
  });

  it("does not take an ordinary word after 'schedule' for a document", () => {
    expect(findReferences("We will schedule a call. The Schedule of Fees applies.")).toEqual([]);
  });

  it("finds a capitalised name ending in List, Handbook, Policy or Rules", () => {
    expect(
      brief(findReferences("any firm on the Restricted List, under the Programme Handbook, the Privacy Policy and the Club Rules")),
    ).toEqual([
      "document: the Restricted List <Restricted List>",
      "document: the Programme Handbook <Programme Handbook>",
      "document: the Privacy Policy <Privacy Policy>",
      "document: the Club Rules <Club Rules>",
    ]);
  });

  it("leaves a capitalised word that starts the sentence out of the name", () => {
    expect(brief(findReferences("The Club Rules may change."))).toEqual(["document: the Club Rules <Club Rules>"]);
  });

  it("does not take a bare 'List' or 'Policy' for a name", () => {
    expect(findReferences("Policy matters aside, the list is long.")).toEqual([]);
  });

  it("lists a reference once, at its first mention", () => {
    expect(brief(findReferences("Section 5 and clause 5 and Exhibit B and exhibit B"))).toEqual([
      "section: Section 5 <Section 5>",
      "document: Exhibit B <Exhibit B>",
    ]);
  });

  it("gives each reference's text exactly as and where it appears in the sentence", () => {
    const sentence = "Under Sections 4 and 5 and the Restricted List in Exhibit B.";
    for (const reference of findReferences(sentence)) {
      expect(sentence.slice(reference.index, reference.index + reference.text.length)).toBe(reference.text);
    }
  });
});

const TEXT = [
  "AGREEMENT",
  "1. SCOPE",
  "The work is described here.",
  "2. PAYMENT",
  "Payment is due as described in Section 2.",
  "2.1 Invoices",
  "Invoices go out monthly.",
  "3. ENDING",
  "Either party may end this under Section 3.",
  "EXHIBIT A",
  "The rate card.",
].join("\n\n");

const section = (number: string): Reference => ({ kind: "section", number, label: `Section ${number}`, text: `Section ${number}`, index: 0 });
const document = (name: string): Reference => ({ kind: "document", name, label: name, text: name, index: 0 });

describe("resolveReference", () => {
  it("resolves a section to its heading, ending before the next section that is not a subsection", () => {
    const resolution = resolveReference(TEXT, section("2"));
    expect(resolution).toEqual({
      status: "resolved",
      heading: "2. PAYMENT",
      headingOffset: TEXT.indexOf("2. PAYMENT"),
      sectionEnd: TEXT.indexOf("3. ENDING") - 2,
    });
  });

  it("resolves a subsection to its own heading", () => {
    const resolution = resolveReference(TEXT, section("2.1"));
    expect(resolution).toMatchObject({ status: "resolved", heading: "2.1 Invoices", sectionEnd: TEXT.indexOf("3. ENDING") - 2 });
  });

  it("is missing when no heading has the number", () => {
    expect(resolveReference(TEXT, section("9"))).toEqual({ status: "missing" });
  });

  it("is ambiguous, never guessed, when two headings have the number", () => {
    const twice = `${TEXT}\n\n3. ENDING AGAIN\n\nMore text.`;
    expect(resolveReference(twice, section("3"))).toEqual({ status: "ambiguous" });
  });

  it("accepts a heading that starts with the word Section", () => {
    const text = "Section 4 Confidentiality\n\nKeep it secret.";
    expect(resolveReference(text, section("4"))).toMatchObject({ status: "resolved", heading: "Section 4 Confidentiality" });
  });

  it("resolves a document whose heading is in the text, in any letter case", () => {
    expect(resolveReference(TEXT, document("Exhibit A"))).toMatchObject({ status: "resolved", heading: "EXHIBIT A" });
  });

  it("is missing when a document named in the text has no heading of its own", () => {
    expect(resolveReference(TEXT, document("Exhibit B"))).toEqual({ status: "missing" });
  });

  it("quotes only the start of a heading that runs on into its section", () => {
    const text = `4. Confidentiality. ${"The Analyst keeps the Firm's information secret. ".repeat(4)}`.trim();
    expect(resolveReference(text, section("4"))).toMatchObject({ status: "resolved", heading: "4. Confidentiality." });
  });
});

describe("referenceAlerts", () => {
  it("resolves a reference to the flag's own section like any other", () => {
    const sentence = "Either party may end this under Section 3.";
    const alerts = referenceAlerts(TEXT, { sourceSentence: sentence, offset: TEXT.indexOf(sentence) });
    expect(alerts).toHaveLength(1);
    expect(alerts[0].resolution).toMatchObject({ status: "resolved", heading: "3. ENDING" });
  });

  it("gives no alerts for a flag whose sentence is not verbatim at its offset", () => {
    const sentence = "Either party may end this under Section 3.";
    expect(referenceAlerts(TEXT, { sourceSentence: sentence, offset: TEXT.indexOf(sentence) + 1 })).toEqual([]);
  });

  it("does not show an alert whose heading does not match the stored text", () => {
    const sentence = "Payment is due as described in Section 2.";
    const flag = { sourceSentence: sentence, offset: TEXT.indexOf(sentence) };
    const [alert] = referenceAlerts(TEXT, flag);
    expect(isAlertVerbatim(TEXT, flag, alert)).toBe(true);
    if (alert.resolution.status !== "resolved") throw new Error("expected a resolved alert");
    const tampered = { ...alert, resolution: { ...alert.resolution, heading: "2. PAYMENTS" } };
    expect(isAlertVerbatim(TEXT, flag, tampered)).toBe(false);
    const moved = { ...alert, resolution: { ...alert.resolution, headingOffset: alert.resolution.headingOffset + 1 } };
    expect(isAlertVerbatim(TEXT, flag, moved)).toBe(false);
  });

  it("does not show an alert whose reference is not where the sentence says it is", () => {
    const sentence = "Payment is due as described in Section 2.";
    const flag = { sourceSentence: sentence, offset: TEXT.indexOf(sentence) };
    const [alert] = referenceAlerts(TEXT, flag);
    expect(isAlertVerbatim(TEXT, flag, { ...alert, reference: { ...alert.reference, index: alert.reference.index + 1 } })).toBe(false);
  });
});

// The gold set, as the product stores it (normalised).
const gold = loadGoldSet();
const goldDoc = (id: string) => {
  const doc = gold.find((d) => d.id === id);
  if (!doc) throw new Error(`no gold document ${id}`);
  return doc;
};
const plantedFlag = (docId: string, clauseId: string) => {
  const clause = goldDoc(docId).planted.find((p) => p.id === clauseId);
  if (!clause) throw new Error(`no planted clause ${docId} ${clauseId}`);
  return { sourceSentence: clause.normalisedSentence, offset: clause.start };
};
const shown = (text: string, flag: { sourceSentence: string; offset: number }) =>
  referenceAlerts(text, flag).map(({ reference, resolution }) =>
    resolution.status === "resolved" ? `${reference.label}: ${resolution.heading}` : `${reference.label}: ${resolution.status}`,
  );

describe("alerts on the gold set", () => {
  it("internship agreement, Section 6 indemnity: Sections 4 and 5, resolved to their headings", () => {
    const doc = goldDoc("internship-agreement");
    const flag = plantedFlag("internship-agreement", "P-04");
    expect(flag.sourceSentence).toContain("Section 4 or Section 5");
    expect(shown(doc.text, flag)).toEqual(["Section 4: 4. CONFIDENTIALITY", "Section 5: 5. POST-PROGRAMME OBLIGATIONS"]);
  });

  it("offer letter, non-compete: Exhibit B is named but not in the letter", () => {
    const doc = goldDoc("offer-letter");
    expect(doc.text.split("Exhibit B").length - 1).toBe(3);
    const flag = plantedFlag("offer-letter", "P-02");
    expect(shown(doc.text, flag)).toEqual(["Exhibit B: missing"]);
  });

  it("internship agreement, non-compete: the Restricted List is not in the text", () => {
    const doc = goldDoc("internship-agreement");
    const flag = plantedFlag("internship-agreement", "P-03");
    expect(shown(doc.text, flag)).toEqual(["the Restricted List: missing"]);
  });

  it("adhesion contract, arbitration opt-out: its own Section 12, and Section 11", () => {
    const doc = goldDoc("adhesion-contract");
    const sentence =
      "You may opt out of this Section 12 by delivering written notice to the address in Section 11 within thirty (30) days after you ﬁrst accept this Agreement, and opting out will not affect your membership or your standing in the Program.";
    const offset = doc.text.indexOf(sentence);
    expect(offset).toBeGreaterThan(-1);
    expect(shown(doc.text, { sourceSentence: sentence, offset })).toEqual([
      "Section 12: 12. DISPUTE RESOLUTION",
      "Section 11: 11. NOTICES",
    ]);
  });

  it("finds exactly the expected references in every planted sentence", () => {
    // A change to the patterns shows up here as a diff. Sentences with no reference are left out.
    const found: Record<string, string[]> = {};
    for (const doc of gold) {
      for (const clause of doc.planted) {
        const references = findReferences(clause.normalisedSentence);
        if (references.length > 0) found[`${doc.id} ${clause.id}`] = brief(references);
      }
    }
    expect(found).toEqual({
      "adhesion-contract P-04": ["document: the Club Rules <Club Rules>"],
      "saas-subscription P-06": ["section: Section 2 <Section 2>"],
      "offer-letter P-02": ["document: Exhibit B <Exhibit B>"],
      "offer-letter P-04": ["section: Section 4 <Section 4>", "section: Section 5 <Section 5>"],
      "storage-unit-rental P-01": ["section: Section 8 <Section 8>"],
      "internship-agreement P-01": ["document: the Programme Handbook <Programme Handbook>"],
      "internship-agreement P-02": ["document: the Programme Handbook <Programme Handbook>"],
      "internship-agreement P-03": ["document: the Restricted List <Restricted List>"],
      "internship-agreement P-04": ["section: Section 4 <Section 4>", "section: Section 5 <Section 5>"],
    });
  });

  it("every alert on a planted sentence passes the verbatim check", () => {
    for (const doc of gold) {
      for (const clause of doc.planted) {
        const flag = { sourceSentence: clause.normalisedSentence, offset: clause.start };
        for (const alert of referenceAlerts(doc.text, flag)) expect(isAlertVerbatim(doc.text, flag, alert)).toBe(true);
      }
    }
  });
});
