# 16: Linked section references between flags

**What to build:** Sometimes a flagged sentence names another part of the contract, such as "a breach by the Analyst of Section 4 or Section 5". When that happens, the reader sees what that part says, and is told when it was flagged too. Today each flag stands alone. A reader can see the indemnity flag and the non-compete flag without learning that breaking the non-compete also triggers the indemnity. This ticket is option 2 from the 2026-12-15 discussion of the first hand-labelling run. It is built in code only: no model call, no prompt change, and nothing is shown that is not quoted from the stored text.

**Blocked by:** none. Builds on 12 (full-text view). No new dependency.

**Status:** ready-for-agent

## Where this came from

The owner hand-labelled ten flags from `eval-runs/2026-12-15T16-06-14Z-all-red-lines.json` (`eval/labels/`). In the internship agreement, the indemnity sentence in Section 6 reaches "a breach by the Analyst of Section 4 or Section 5". Section 5 holds the non-compete, which Redline flagged separately. The owner failed the indemnity flag because the link was not shown. The judge passed it, because it saw only the words "Section 5" (`eval/judge/run-1.json`). Under PRD section 4, T2, the flag itself was a real match. The missing link is a gap to log, not a wrong flag. This ticket closes that gap.

## Behaviour

1. **Finding references.** A pure function reads a flagged sentence and returns the parts of the contract it names. It covers "Section 5", "Sections 4 and 5", "Section 4 or Section 5", "clause 5", "paragraph 5" and dotted numbers such as "5.2", in any letter case.
2. **Resolving a reference.** A reference resolves only when exactly one paragraph of the stored text is a heading for that number. Such a heading starts with the number followed by a full stop or a space ("5. POST-PROGRAMME OBLIGATIONS"), or with "Section 5". The section runs from that heading to the next numbered heading. If no heading or more than one heading matches, the reference is left unresolved and nothing is shown. Never guess.
3. **References to the flag's own section are ignored.** One example is an opt-out sentence inside Section 12 that mentions "this Section 12". Naming its own section adds nothing for the reader.
4. **Showing what a reference points to.** Under a flag with a resolved reference, show the referenced section's heading and text, quoted exactly from the stored text and checked with `isVerbatimAt` before display, in the same way a flag's source sentence is checked. Collapse it by default if it is long. A section that fails the check is not shown.
5. **Linking flags.** If another shown flag's source sentence falls inside a referenced section, both flags carry a note:
   - on the flag whose sentence makes the reference: the referenced section is flagged too, with that flag's red line title, and a link that scrolls to it;
   - on the referenced flag: another clause applies if this one is broken or triggered, with the referencing flag's red line title and a link back.

   A note never claims a combined effect beyond what the two quoted sentences say. It names the two flags and quotes them, nothing more.
6. **Computed when the result is shown.** References and links are derived from the stored text and the stored flags each time the result is shown, so saved documents in the library get them too. No database or migration change.
7. **No change to what is flagged.** Analysis, the prompt, the model settings, severity and the receipt are untouched. Linking adds context to flags that are already shown. It never adds, removes or re-ranks a flag.

## Acceptance

- [ ] `findReferences(sentence)` and `resolveReference(storedText, reference)` are pure, in `lib/analysis/`, with unit tests for each pattern in item 1 and each "show nothing" case in items 2 and 3 (no heading, two matching headings, self-reference)
- [ ] A test against `eval/gold-set/corpus/documents/internship-agreement.txt` shows that the Section 6 indemnity sentence resolves both Section 4 and Section 5. When the non-compete in Section 5 is a shown flag, the two flags are linked in both directions
- [ ] A test against `eval/gold-set/fixtures/adhesion-contract.txt` (section 12 heading at "12. DISPUTE RESOLUTION") shows that the arbitration opt-out sentence's "this Section 12" produces no reference
- [ ] Every quoted section passes `isVerbatimAt` before it is shown, and a test feeds a section text that does not match and asserts it is not shown
- [ ] The result view shows the referenced section under the flag and the link note on both flags, and each link scrolls to and highlights the other flag's sentence (reusing ticket 12's highlighting)
- [ ] All new reader-facing copy (the note wording, link text and any empty or collapsed state) has been run through the humanizer skill before commit
- [ ] `npm run typecheck` and `npm test` pass

## Out of scope

- Asking the model to judge the combined effect of two clauses, or raising a second flag type from a referenced section. That was option 3 in the discussion. It changes the prompt and would need its own quote check for any claim about the combined effect.
- References to outside documents ("the Handbook", "Exhibit B", "the Restricted List"). These cannot be resolved inside the stored text. A later ticket may say that the clause depends on a document Redline has not seen.
- The eval side. That was done on 2026-12-15 under `eval/`: the labelling page has a third label, INCOMPLETE (right, but misses a linked clause), and rubric edge case 3 now gives INCOMPLETE rather than FAIL. Once this ticket ships, a hand-labelling round should show fewer INCOMPLETE labels for flags that make references.
