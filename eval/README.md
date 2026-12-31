# Eval suite

```
npm run eval:all    # all eleven red lines, what a reader gets by default (the headline run)
npm run eval        # the first five red lines only, kept to compare with runs before 2026-12-16
```

Each runs the nine documents in `gold-set/corpus/manifest.json` through Redline's analysis and saves
the run to `eval-runs/<start time>.txt` and `.json`. It needs `OPENROUTER_API_KEY` and
`OPENROUTER_MODEL` in `.env.local`. What the numbers mean is in `PRD.md` section 4, "How we
measure it". The ticket is `.scratch/first-version/issues/15-eval-suite.md`.

The `.json` also keeps each shown flag's plain statement and counter-offer, so a run can be read by
hand for `PRD.md` T7 (counter-offers) and T9 (statements). Nothing in the score uses them. Runs up
to `2026-12-15T19-54-37Z` were saved before this and do not have them.

**Read this before quoting a number.** A model wrote the gold set, so every figure is an upper bound
for this product on these nine documents. It is not a promise to a reader, it is not the T2 result
over twenty real contracts, and it never goes into product copy. See also `gold-set/corpus/README.md`,
which says the same thing at more length.

## Files

| Path | What it is |
|---|---|
| `REPORT.md` | The results, in short. Start here. |
| `REPORT-DETAILS.md` | The full record: every run, label set and change. |
| `labels/`, `judge/` | The owner's hand labels, and the model judge with its rubric and runs. |
| `real-contracts/`, `real-score.ts` | 22 real contracts: marks, questions, judgements and scoring. The contract texts are not published. |
| `t8.ts` | Scoring for the comparison with a general chatbot. |
| `gold-set/corpus/`, `gold-set/fixtures/` | The instructor's gold set, copied byte for byte. Do not edit. |
| `gold-set.ts` | Loads the manifest, documents and sidecars, and locates each planted sentence. |
| `config.ts` | The clause type mapping, which gold types are in scope, and the party for each document. |
| `score.ts` | Pure scoring: recall, type agreement, the character class split, groundedness, clean documents. |
| `report.ts` | Renders the `.txt` run record. |
| `../scripts/eval.ts` | The runner behind `npm run eval`. |
| `../tests/eval/` | Network-free tests: every gold sentence appears exactly once in its document, and the scoring rules hold. |

## Clause type mapping

The gold set uses seven clause types. Redline uses its own eleven red lines (`PRD.md` section 5,
`lib/red-lines/defaults.ts`). A flag names a red line, and the red line maps onto a gold type as
follows:

| Redline red line | Gold type | In scope for `eval:all` | In scope for `eval` |
|---|---|---|---|
| `ip-assignment` (1) | none | no gold type | no gold type |
| `uncapped-indemnity` (2) | `indemnification` | yes | yes |
| `non-compete` (3) | `non-compete` | yes | yes |
| `discretionary-payment` (4) | none | no gold type | no gold type |
| `termination-without-pay` (5) | none | no gold type | no gold type |
| `auto-renewal` (6) | `auto-renewal` | yes | no |
| `arbitration` (7) | `arbitration-and-class-action-waiver` | yes | no |
| `unilateral-changes` (8) | `unilateral-modification` | yes | no |
| `late-fees` (9) | `fee-escalators-and-late-fees` | yes | no |
| `fee-escalators` (10) | `fee-escalators-and-late-fees` | yes | no |
| `client-liability-cap` (11) | `limitation-of-liability` | yes | no |

All eleven red lines have been on by default since 2026-12-16, so `eval:all` measures what a reader
gets, and **all 40 planted clauses are in scope**. `npm run eval` checks only the first five, which
leaves **10 of the 40 in scope** (`non-compete` and `indemnification`). The other 30 are listed as out
of scope for that run and never counted as misses.

## The all-eleven run

`npm run eval:all` switches on all eleven product red lines (`PRODUCT_RED_LINES`) instead of the
five defaults. Nothing else changes: same documents, parties, prompt, model and scoring. A run's
in-scope types are the gold types its switched-on red lines cover, so with all eleven on, every
gold type is in scope and recall is out of all 40 planted clauses.

Since 2026-12-16 this is what a new reader gets: all eleven start switched on (`CONTEXT.md` D18),
so this is the headline run. Before then a reader got it only by switching six red lines on, and
the notes below about the default run describe that time. Its run records end in
`-all-red-lines` and say "ALL ELEVEN" in the header, so the two kinds of run cannot be mixed up.

Runs before 2026-12-16 used thinner wording for the six offered red lines: their descriptions were
the PRD's text after the tier word, and for auto-renewal that was the research note about
complaint volume. Since `CONTEXT.md` D20 every red line has a "Matches when" sentence, which is
what the model receives. Compare runs from either side of that date with this in mind.

## Decisions, with reasons

I made these without the owner, as the brief asked. Each one can be revisited. They date from
2026-12-15, when only the first five red lines were on by default, so "default" and "switched off"
below describe that time.

1. **No eval existed before this one.** I checked package.json for an `eval` script, looked for
   an eval ticket under `.scratch/`, looked for a folder of run records, and searched the repo for
   "eval". The only mentions were in `.scratch/first-version/spec.md`, which says "the eval harness
   is its own effort" and leaves it out of scope. Nothing had been built.

2. **"Types this product flags" means the types a default-on red line covers.** The PRD says
   nothing is flagged unless it matches a switched-on red line (section 3, item 3). Five are on by
   default, and `npm run smoke` checks exactly those five (`defaultEnabledRedLines()`). The eval
   has to run the way smoke runs, so it checks the same five. Section 6 names the cost of that
   choice in so many words: "Worse off: the reader whose contract has a nasty arbitration clause
   and gets a receipt." So a planted arbitration clause that goes unflagged is the product working
   as designed, not a miss. The alternative was to switch on all eleven red lines, which would
   bring every gold type into scope. I didn't, because that is a run smoke never makes and a reader
   never gets by default. The owner asked for that second run on 2026-12-15, and it is now
   `npm run eval:all` (see "The all-eleven run" below). It sits beside the default run and does
   not replace it.

3. **`limitation-of-liability` maps to red line 11, not red line 2.** All four planted instances
   are the drafter capping its own liability to the reader ("Meridian's total liability to you...
   will not exceed..."). Red line 2 is the reader's own exposure ("unlimited liability on me"), and
   PRD section 5 says red line 11 is "distinct from red line 2, which is the reader's own exposure."
   Red line 11 ships switched off, so this type is out of scope.

4. **`indemnification` maps to red line 2.** All six planted instances have the reader
   indemnifying the drafter, with no cap stated. That is red line 2's Severe tier.

5. **Late fees and fee escalators both map to the one gold type.** The gold set merges them.
   Redline splits them into red lines 9 and 10, both off by default.

6. **Red lines 1, 4 and 5 have no gold type.** IP assignment, discretionary payment and
   termination without pay are not among the seven. A flag on one of them overlaps no planted
   clause. It is listed in the run under "other flags" and counted nowhere else. It may well be a
   correct flag that the gold set did not plant.

7. **The party for each document is set by hand in `config.ts`.** The product never infers a
   party (PRD section 3, item 2), so whoever runs the eval has to choose one, the way a reader
   would. Each is the side the planted clauses work against, in the document's own words where it
   defines a term ("Member", "Occupant", "Analyst", "Plot Holder"). Where it defines none, I used
   what a reader would type ("you (the subscriber)", "you (the Candidate being offered
   employment)", "you (the customer)", "the volunteer", "the parent or guardian registering").
   Smoke uses "Contractor" because its fixture is a services contract. None of these documents has
   a contractor.

8. **Matching happens on the normalised text.** The product stores and analyses
   `normaliseText(raw)` (`lib/intake/normalise.ts`), which turns every whitespace run, a
   non-breaking space included, into one space. A flag can only quote that text, so each planted
   sentence is normalised the same way and located there. The test suite checks that every
   normalised planted sentence occurs exactly once.

9. **"Overlaps" means the two character spans in the normalised text intersect.** The flag's span
   starts at the offset the pipeline returns, which is the first occurrence of the quote. A quote
   covering half of a planted sentence counts. So does one that runs on into the next sentence.

10. **The character class split reads the raw gold sentence.** That follows the brief, and it is
    how the gold set's own README counts its ten special sentences. One consequence needs saying:
    intake normalisation removes non-breaking spaces and double spaces before the model sees the
    text. For those two classes the model never sees the character, so a difference in recall there
    reflects the clause, not the typography. Curly quotes, ligatures and em dashes survive
    normalisation, and the model has to copy them.

11. **Groundedness is measured on what the model returned, before the check.** `analyse()` drops
    any flag whose quote is not verbatim, so its output is 100% grounded by construction (T1). To
    measure the model, the runner wraps the model client in a recorder that passes every call
    through unchanged and keeps a copy of each raw response. Every `sourceSentence` in a first-pass
    match or a regeneration correction counts as a returned quote, extras the pipeline ignores
    included. Each one is checked with the product's own `verifySourceSentence`. The run reports
    first pass and regeneration separately, plus a T1 line confirming every shown flag is verbatim
    at its offset. The wrapper changes no request or response, so the pipeline is the one smoke
    runs.

12. **A failed call is any `analyse()` result with `ok: false`, or a throw.** `analyse()` fails the
    whole document when either of its two model calls fails or returns malformed output, so there
    are no partial results to score. The runner does not retry: a retry would hide how often calls
    fail, and the run reports the count instead.

13. **No fake model.** Smoke falls back to a fake built from its fixture sidecar. An eval against a
    fake would measure the fake, so without the key the eval refuses and exits 1.

14. **One run, one sample.** The model's answer changes between runs (PRD section 4, T4, cites 2 of
    3 runs agreeing). A single run is one sample. Compare runs, and do not read a one-clause
    difference on ten in-scope clauses as a change.

15. **Run records are committed.** `eval-runs/` holds quotes from the gold set's synthetic
    documents and the model name, never the key. Keeping them in the repo lets a later run be
    compared with an earlier one.

16. **The gold set was cloned with line-ending conversion off.** This machine has
    `core.autocrlf=true`, and a first clone turned the seven corpus documents into CRLF files,
    although the gold set's README says LF. I deleted that copy, cloned again with
    `-c core.autocrlf=false` (commit `c41170d`), and copied that. `.gitattributes` now marks
    `eval/gold-set/**` as `-text`, so git will not convert the files on commit or checkout. A test
    checks that no carriage return has crept back in.

17. **The whole gold set was copied, including parts the eval does not use.** The question sets and
    the PDF fixtures came along with `tests/fixtures`, as instructed. The gold set's README points at
    `npm run verify:corpus` and `tests/eval-corpus.test.ts` in the instructor's repo. Neither exists
    here. Their job is done by `tests/eval/gold-set.test.ts`, which `npm test` runs.

18. **"How we measure it" is a sub-heading at the end of PRD section 4.** A new numbered section
    would have shifted sections 5 to 9, and the spec, CONTEXT.md and the code all cite them by
    number.

19. **No humanizer pass.** CLAUDE.md requires it for copy a user of the product reads. The eval
    output and this README are developer notes, so I wrote them plainly and did not run the pass.
