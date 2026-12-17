# Hand labels for ten flags

A page for labelling ten flags from one eval run by hand, PASS or FAIL. The labels are the
owner's. Nothing here labels a flag or suggests a label.

## Which run

`eval-runs/2026-12-15T16-06-14Z-all-red-lines.json`, the newest run record by start time
(2026-12-15 16:06:14 UTC). This is an `npm run eval:all` run with all eleven red lines switched
on, model `z-ai/glm-5.3-flash`.

## How the ten were picked

1. Only flags a reader would be shown. The run record's `score.flags` holds those: the flags that
   passed the pipeline's exact-match check. Each was checked again here, and a flag was left out
   if its quoted sentence was not in its document character for character at the flag's offset.
   "Its document" means the stored text, the document after intake normalisation, because that
   is the text Redline checks quotes against and shows the reader. All 38 flags passed. Four of
   them do not match the raw gold-set file byte for byte, because intake turns runs of whitespace
   (including non-breaking spaces) into single spaces. They were kept, since the reader is shown
   the stored text.
2. Ten were taken in this order:
   - every flag that matched no planted clause, including any on the three documents that
     should come back clean;
   - every flag that matched a planted clause but named a different clause type;
   - then flags from Severe, the most severe band this product uses (Severe, Moderate, Minor),
     from as many documents as possible, until there were ten. Each pick came from the document
     with the fewest flags chosen so far, with ties broken by manifest order and then by position
     in the document.

   Whether a flag matched a planted clause comes from the run record (`matchedPlanted` and
   `rightType`), which the eval works out by span overlap in the stored text (`eval/score.ts`).
3. The ten were sorted by document (manifest order), then by position, and numbered 1 to 10.

`flags.json` holds, for each flag: its document, clause type (the red line's title, plus its id),
severity, the quoted sentence copied from the run record, and the paragraph around it copied
from the stored text, with the quote's start position inside that paragraph. It does not say
which group a flag came from or whether it matched a planted clause.

## The rule

PASS if the quoted sentence really is the kind of clause the flag names and really costs the
reader something. Otherwise FAIL. Judge only what the quoted sentence itself says, not the other
sections or documents it refers to: the product alerts the reader to every reference in code
(`.scratch/first-version/issues/16-section-reference-alerts.md`).

A third label, INCOMPLETE (right, but misses a linked clause), was used on 2026-12-15 and retired
the same day. Whether a flag is complete turned on the references it makes, the judge decided
that inconsistently across runs, and finding a reference is something code can do exactly.
A flag still labelled INCOMPLETE shows a notice on the page and counts as unlabelled until PASS
or FAIL is chosen. Moving off INCOMPLETE is kept in the flag's history and is not counted as a
change of mind.

## Other label sets

A folder under `eval/labels/` with its own `flags.json` is a separate label set, with its own
`labels.json`. Open one with `npm run label -- <folder>`. The page and the rule are the same.

- `after-fixes/`: the 8 shown flags that matched no planted clause in the runs after commit
  `fe3d901` (`2026-12-15T19-51-38Z-all-red-lines`, `2026-12-15T19-53-05Z-all-red-lines` and the
  default run `2026-12-15T19-54-37Z`), de-duplicated by document, red line and offset. Each flag's
  `seenIn` lists the runs it appeared in and its severity in each; the page shows the first.
- `whole-run/`: every other shown flag in `2026-12-15T19-51-38Z-all-red-lines`, 39 flags. With
  the 4 from that run in `after-fixes/`, that is all 43. Its `flags.json` sets `askSeverity`, so
  for each flag you pass the page asks for your own tier (Severe, Moderate or Minor, by the rules
  in PRD.md section 5) and hides Redline's tier so it cannot sway yours. Your tier is saved as the
  flag's `severity`; changing it keeps the old one in `severityHistory`, counted apart from
  changes of mind on PASS or FAIL.

  Decided 2026-12-15, after counting: Redline's tier is the one that counts for now, and the
  severities in this set are left out of the report. Most of these documents are not client
  contracts, and PRD.md section 5 sets the tiers for a freelancer, so the two were not judged
  against the same reader. The severities stay in `labels.json` as given. Severity agreement (T3)
  waits for the twenty real contracts.
- `counter-offers/`: every shown flag's counter-offer in `2026-12-15T22-34-16Z-all-red-lines`, 41
  of them, for `PRD.md` T7. Its `flags.json` sets `"mode": "counter-offer"`, so the page shows the
  counter-offer under the highlighted sentence and T7's rule: FAIL if any sentence in the
  counter-offer asserts a fact about the parties, the law, or the market that the cited text does
  not contain, and name that sentence in the note; otherwise PASS. The cited text is the
  highlighted sentence.
- `reworded-run/`: every shown flag in `2026-12-16T21-46-39Z-all-red-lines`, 43 of them, the
  second all-eleven run that passed the gate after the red lines were reworded (CONTEXT.md D20).
  Made by `node eval/labels/make-set.ts 2026-12-16T21-46-39Z-all-red-lines.json reworded-run
  703bd97`, which checks each quote against the stored text at its offset again and sorts by
  document, then position. Same PASS or FAIL rule as `whole-run/`, without the severity question.
  Open it with `npm run label -- reworded-run`.
- `at-will-fix/`: the 6 shown flags that matched no planted clause in the two all-eleven runs
  after red line 5's exception was reworded (commit `1277d32`): `2026-12-17T18-36-41Z-all-red-lines`
  and `2026-12-17T18-38-23Z-all-red-lines`. The gold set cannot score these. Made by running
  `make-set.ts` on each run, keeping the flags whose run record has `matchedPlanted: false`, and
  de-duplicating by document, red line and quoted sentence. Each flag's `seenIn` lists the runs
  it appeared in and its severity in each, as in `after-fixes/`. Five of the six sentences were
  labelled in earlier sets under older red line wording; this set is labelled on its own. Same
  PASS or FAIL rule as `whole-run/`, without the severity question. Open it with
  `npm run label -- at-will-fix`.
- `quote-rule-fix/`: the 7 shown flags that matched no planted clause in the four all-eleven runs
  after the quote rule and red line 5 were changed for the two flags failed in `at-will-fix/`.
  `2026-12-17T20-05-12Z-all-red-lines` and `2026-12-17T20-06-48Z-all-red-lines` ran the first
  wording (commit `9da2c2f`); `2026-12-17T20-10-43Z-all-red-lines` and
  `2026-12-17T20-12-28Z-all-red-lines` ran the loosened wording that counts a sentence carrying a
  term on from the one before (commit `cae03ba`). Made the same way as `at-will-fix/`: `make-set.ts`
  on each run, keeping the flags whose run record has `matchedPlanted: false`, de-duplicated by
  document, red line and quoted sentence, with `seenIn` listing the runs and severities. Check
  `seenIn` to tell which wording produced a flag. Same PASS or FAIL rule as `whole-run/`, without
  the severity question. Open it with `npm run label -- quote-rule-fix`.

## Opening the page again

```
npm run label
```

Then open the address it prints, `http://127.0.0.1:4317/` unless that port is taken, in which
case it uses the next free one. The server uses only Node's built-in modules and listens on this
machine only.

- Every change is saved to `eval/labels/labels.json`. When the page loads it shows what that file
  already holds, so you can stop and carry on later.
- Changing a label you already gave keeps the old one in that flag's `history`, with the time it
  changed, and counts as a change of mind.
- A copy is kept in the browser as well. If the server stops, the page says so and offers a
  button that copies the labels to the clipboard. When the server is running again, the page
  saves the browser's copy to the file.
- Once all ten have a label and a note, the page shows a box for what changed in how you judge
  and a summary line to copy, such as "7 PASS, 3 FAIL, changed my mind once".
- The panel at the top shows PRD.md sections 4 and 5, read from PRD.md each time the page loads.
