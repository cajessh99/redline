// Does the text read like a contract? A pure, pattern-based scan, no model call, run on the text
// the reader is about to check. Redline still checks anything it is given; this only decides
// whether the reader sees a notice that the document doesn't look like a contract, so a reader who
// uploads the wrong file (an interview guide, a CV, an article) isn't left reading "No flags" as
// though a contract had come back clean.
//
// The scan counts how many different kinds of contract wording appear: words that name the
// agreement or its sides, obligation words, payment and ending terms, legal boilerplate, signing.
// A contract hits many kinds; other writing that happens to say "must" or "pay" hits one or two.
// Every document in the eval corpus and the test fixtures, from a phone plan's terms to a swim
// lesson registration form, hits at least CONTRACT_SIGNAL_THRESHOLD (tests/intake/contract-signals.test.ts).

/** Each kind of contract wording the scan looks for. A kind counts once however often it appears. */
export const CONTRACT_SIGNALS: Readonly<Record<string, RegExp>> = {
  // The document names itself as an agreement.
  agreement:
    /\b(agreement|contract|licen[cs]e|lease|tenancy|terms and conditions|terms of (service|use)|offer of employment|statement of work)\b/i,
  // It refers to itself as the agreement: "this Agreement", "this Lease".
  selfReference: /\bthis (agreement|contract|lease|licen[cs]e|tenancy|offer letter|policy)\b/i,
  // It names the sides to it.
  parties: /\b(part(y|ies)|between\b[^.]{1,200}\band\b|landlord|tenant|employer|employee|contractor|client|customer|licensee|licensor|supplier|vendor)\b/i,
  // A defined term in brackets: (the "Client"), ("Agreement").
  definedTerm: /\((the )?["“'‘][A-Z][^"”'’)]{1,40}["”'’]\)/,
  // Someone binds themselves.
  obligation: /\b(shall|agree(s|d)? (to|that|about)|undertakes?|(is|are) obliged|(is|are) responsible for|(is|are)( not)? entitled to)\b/i,
  // Money changes hands.
  payment: /\b(fees?|payment|payable|invoice[sd]?|rent|salary|compensation|deposit|refund)\b/i,
  // How it ends.
  ending: /\b(terminat(e|es|ed|ion)|end(s)? this (agreement|contract|lease|licen[cs]e|tenancy)|cancel(s|led|lation)?|renew(s|al|ed)?|expir(e|es|y|ation)|notice period|written notice)\b/i,
  // Who carries the risk.
  liability: /\b(liab(le|ility)|indemni(fy|fies|ty|fication)|warrant(y|ies|s)|damages|breach)\b/i,
  // Legal boilerplate.
  boilerplate:
    /\b(governed by|governing law|jurisdiction|hereby|herein|hereto|hereunder|whereas|in witness whereof|entire agreement|severab(le|ility)|force majeure|assign(ment)?)\b/i,
  // A place or a step to sign.
  signing: /\b(sign(ed|ature|atures|ing)?|executed|accept(s|ed|ance)? (of )?(these|this|the) (terms|agreement|offer))\b/i,
};

/** Fewer kinds than this and the text doesn't read like a contract. */
export const CONTRACT_SIGNAL_THRESHOLD = 4;

/** The kinds of contract wording found in the text, in CONTRACT_SIGNALS order. */
export function contractSignalsIn(text: string): string[] {
  return Object.entries(CONTRACT_SIGNALS)
    .filter(([, pattern]) => pattern.test(text))
    .map(([kind]) => kind);
}

/** True when the text has enough kinds of contract wording to read like a contract. */
export function looksLikeContract(text: string): boolean {
  return contractSignalsIn(text).length >= CONTRACT_SIGNAL_THRESHOLD;
}
