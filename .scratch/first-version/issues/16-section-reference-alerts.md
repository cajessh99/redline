# 16: Alerts for section and document references in a flagged sentence

**What to build:** Sometimes a flagged sentence names another part of the contract ("Section 5") or a document outside it ("Exhibit B", "the Restricted List"). When that happens, the flag carries a short alert that sends the reader to it. Finding the reference is done in code, the same way every time: no model call, no prompt change, no judgment. Anything quoted in an alert comes from the stored text and is checked the same way a flag's source sentence is checked.

**Blocked by:** none. Builds on 12 (full-text view). No new dependency.

**Status:** done (2026-12-15, on branch `section-reference-alerts`, not merged; not checked by eye in a browser)

## Where this came from

On 2026-12-15 the owner hand-labelled ten flags from `eval-runs/2026-12-15T16-06-14Z-all-red-lines.json` (`eval/labels/`), and a fresh-context judge labelled the same ten three times (`eval/judge/run-1.json` to `run-3.json`). Most of the disagreements came from references inside the flagged sentence, three of them:
- an indemnity reaching "a breach by the Analyst of Section 4 or Section 5", where Section 5 is a non-compete;
- a non-compete scoped by "the Restricted Field as that term is defined in Exhibit B", a document not in the text;
- an arbitration opt-out that names its own "Section 12".

A third label, INCOMPLETE, was tried for these flags and dropped. The judge applied it inconsistently: the Exhibit B flag came back PASS, INCOMPLETE, then PASS. Finding a reference is mechanical, so the owner decided on 2026-12-15 that code finds references and alerts the reader, and the judge goes back to PASS or FAIL on the quoted sentence alone.

An earlier draft of this ticket linked flags to one another and ignored references to a flag's own section. Both were dropped for this simpler version.

## Behaviour

1. **Finding references.** A pure function reads a flagged sentence and returns every reference it makes, in order:
   - to a part of the contract: "Section 5", "Sections 4 and 5", "Section 4 or Section 5", "clause 5", "paragraph 5", and dotted numbers such as "5.2", in any letter case;
   - to a document: "Exhibit B", "Schedule 1", "Appendix A", "Annex 2", and a capitalised name ending in "List", "Handbook", "Policy" or "Rules" ("the Restricted List", "the Programme Handbook", "the Club Rules").
2. **Resolving a section reference.** A section reference resolves when exactly one paragraph of the stored text is a heading for that number. Such a heading starts with the number followed by a full stop or a space ("5. POST-PROGRAMME OBLIGATIONS"), or with "Section 5". The section runs from that heading to the next numbered heading. A reference to the flag's own section resolves like any other.
3. **Resolving a document reference.** A document reference resolves when the stored text has a heading that starts with that name (for example "EXHIBIT B", in any letter case). Otherwise it is unavailable.
4. **The alerts.** Each flag shows one alert per distinct reference, under its source sentence:
   - **Resolved:** "Review Section 5", with the section's heading. The alert opens the full-text view at that section, highlighted (reusing ticket 12).
   - **Unavailable:** "This refers to Exhibit B, which isn't in this document." This covers a document that has no heading in the text and a section number that matches no heading or more than one. A section that matches more than one heading is never guessed.

   The wording above is a placeholder. It must be run through the humanizer skill before it ships.
5. **Exact text only.** An alert quotes nothing but the reference as it appears in the flagged sentence and, for a resolved section, its heading. Both are checked against the stored text with `isVerbatimAt` before display. An alert that fails the check is not shown.
6. **Computed when the result is shown.** Alerts are derived from the stored text and the stored flags each time a result is shown, so saved documents in the library get them too. No database or migration change.
7. **No change to what is flagged.** Analysis, the prompt, the model settings, severity, ranking and the receipt are untouched. An alert never adds, removes or changes a flag, and never says what the referenced part costs the reader.

## Acceptance

- [x] `findReferences(sentence)`, `resolveReference(storedText, reference)` and `referenceAlerts(storedText, flag)` are pure, in `lib/analysis/`, with unit tests for each pattern in item 1 and each outcome in items 2 to 4: resolved, no heading, two matching headings, own section, and a document not in the text
- [x] Against `eval/gold-set/corpus/documents/internship-agreement.txt`, the Section 6 indemnity sentence gives "Review Section 4" and "Review Section 5", resolved to the headings "4. CONFIDENTIALITY" and "5. POST-PROGRAMME OBLIGATIONS"
- [x] Against `eval/gold-set/corpus/documents/offer-letter.txt`, the non-compete sentence gives an unavailable alert for Exhibit B (the letter names Exhibit B three times but does not contain it)
- [x] Against the internship agreement, the non-compete sentence gives an unavailable alert for the Restricted List (it is "issued to the Analyst" and not in the text)
- [x] Against `eval/gold-set/fixtures/adhesion-contract.txt`, the arbitration opt-out sentence gives "Review Section 12" (heading "12. DISPUTE RESOLUTION") and "Review Section 11" (heading "11. NOTICES")
- [x] A network-free test runs `findReferences` over every planted sentence in the gold set and checks the result against a fixed list of expected references, so any change to the patterns shows up as a diff
- [x] Every alert passes `isVerbatimAt` before it is shown, and a test feeds a heading that does not match the stored text and asserts the alert is not shown
- [x] The result view shows the alerts under each flag, and a resolved alert opens the full-text view at the section
- [x] All new reader-facing copy (alert wording, link text) has been run through the humanizer skill before commit
- [x] `npm run typecheck` and `npm test` pass

## Out of scope

- Saying what a referenced section or document costs the reader, or raising a flag from it. That needs a model and its own quote check.
- Linking one flag to another flag in the referenced section (the earlier draft of this ticket).
- References to a statute or regulation ("under the Fair Labor Standards Act"). These are not parts of the contract.
- The eval side. The labelling page and the judge's rubric went back to PASS and FAIL on 2026-12-15. The rubric now tells the judge to judge only the quoted sentence and to leave references to the product's alerts (`eval/judge/rubric.md`, `eval/labels/README.md`).

## Comments

**2026-12-15, implementation.** `lib/analysis/references.ts` (pure), `app/analysis/reference-alerts.tsx` (the alerts and their copy), wired into `result-view.tsx`; `SourceLink` was split so `JumpLink` can carry other link text. Tests: `tests/analysis/references.test.ts` and `tests/analysis/reference-alerts.test.ts`. Choices made where the ticket left room:

- **The full text highlights the heading, not the whole section.** The alert quotes the heading, and the full text's note says it highlights every sentence Redline quotes, so the link lands on the highlighted heading. `resolveReference` still returns where the section ends, for later use.
- **"Read Section 5"** in place of "Review Section 5", under the label "Mentioned in this sentence". Run through the humanizer.
- **Missing and ambiguous have different wording.** Code can confirm a heading is there but can't prove a document doesn't exist, so a missing one reads "Redline couldn't find Exhibit B in this document." with "Ask the other side for a copy." for documents. Two matching headings read "This document has more than one Section 5, so Redline can't tell which one this sentence means." A document that matches more than one heading is treated the same way, never guessed.
- **A heading that runs on into its section** is quoted up to its first full stop, or its first 120 characters.
- Across the gold set's planted sentences the patterns also find the Club Rules (adhesion contract) and the Programme Handbook (internship agreement, twice). Neither has a heading of its own in the text, so both show as not found. The fixed list in the test records all nine sentences.

