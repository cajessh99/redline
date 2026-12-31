# Real contracts, marked by the owner

`marks.json` is the answer key for `PRD.md` section 4: 22 real, public contracts, each read and
marked by hand by the owner on 2026-12-23 against the eleven red lines in `PRD.md` section 5. It is separate
from `../gold-set/`, which a model wrote. No Redline output is in this folder. The run on
these contracts is `eval-runs/2026-12-24T03-26-52Z-real.json`, and its results are in `../REPORT.md`.

Each contract has a link, the party the reader is, and the sentences the owner marked, with the red
line and severity they chose. A contract with an empty `marks` list is one the owner read and
confirmed breaks none of the eleven. The full contract texts are not stored here, because this
repository is public and the documents belong to other people.

| | Count |
|---|---|
| Contracts | 22 |
| Leases | 5 |
| Client contracts | 5 |
| Employment | 4 |
| Vendor or supplier | 4 |
| Memberships and terms of service | 4 |
| Contracts with no match | 5 |
| Marked sentences | 79 |

## How the five clean contracts were chosen

None of the first contracts marked was clean, and `PRD.md` asks for at least five. Contracts 15, 17,
18, 21 and 22 (`chosenToBeClean: true`) were picked because they looked clean, after about 150
documents were screened with a model's help. The owner then read each one and confirmed it. All five
are standard forms, not signed deals, and most are short. Any result on them should say so.

15, 17 and 18 replaced three contracts the owner asked to swap. Contracts 15 and 18 are clean only
for the seller: both hold clauses that work against the buyer, so the party has to be right.

## Corrections to the marks

The owner recorded 81 marks. On 2026-12-23, before Redline was run on any of these contracts, the
owner approved these corrections, which Claude had suggested:

- Removed one repeated sentence in contract 8 and one in contract 11, which leaves 79.
- Removed a stray word, "Severe", from the end of a sentence in contract 9.
- Set five marks to Moderate, the only severity `PRD.md` defines for their red lines: four on
  `unilateral-changes` and one on `late-fees`. (A sixth was the repeated sentence in contract 11.)
- Moved seven marks in contracts 4, 19 and 20 from `uncapped-indemnity` to `client-liability-cap`,
  and set them to Moderate. They limit or release the other side's liability, or disclaim
  warranties.

The marks as first recorded are in the first commit of `marks.json`.

## How a run is scored

The rules are in `../real-score.ts` and were fixed on 2026-12-24, before any run on these contracts.
The targets are the ones in `PRD.md` section 4.

- Each contract is checked three times as the owner's party and once as the other party. Run 1 is
  the scored run. Runs 2 and 3 are reported beside it.
- A flag matches a mark when its quote overlaps the marked sentence.
- A flag that matches a mark under the same red line is one the owner agrees with. The owner passes
  or fails every other flag by hand. Until then, precision is given as a range.
- A "found no sentence" line counts as a miss when it changes between the three runs, or when the
  owner marked a sentence under that red line.
- A sentence flagged under the same red line for both parties waits for the owner's review.
- The thirty question box questions (`questions.json`, `PRD.md` T6) are asked once each. Ten are
  answerable from a sentence the owner marked, ten need outside knowledge, and ten ask about
  something the contract does not mention. The owner judges the ten real answers.
- `judgements.json` holds the owner's judgements of run 1, made on 2026-12-24.
  One was changed that day: the flag on contract 15 went from a match to not a match, because the
  owner had confirmed that contract as clean.
- `judgements-side-check.json` holds the owner's judgements of the run made after the side check
  (`CONTEXT.md` D24). Three flags and one sentence in it were already judged in run 1 and carry the
  same answer.
- `judgements-double-check.json` holds the owner's judgements of the run made after the double check
  (`CONTEXT.md` D25). Eleven flags and two sentences in it were already judged and carry the same
  answer. Two severities, in contracts 7 and 13, were changed on 2026-12-31 after Claude asked about them.
- `judgements-full-check.json` holds the owner's judgements of the run made after the look for gaps
  and the who-loses question (`CONTEXT.md` D26). Fifteen flags and one sentence in it were already
  judged and carry the same answer. The owner judged the other six on 2026-12-31 after talking them
  through with Claude, who suggested not a match for the Exhibit B sentence in contract 9, which the
  owner judged a match and Severe, and Moderate for the last two.
- `judgements-t8.json` holds the owner's judgements for the comparison with a chatbot (`PRD.md` T8): 60 claims
  picked at random with the arm hidden, 6 Severe sentences the plain answers did not quote, and the
  Redline flags that match no mark. Fourteen of those 22 flags were already judged and carry the same answer. The
  owner judged the other 8 after talking them through with Claude. The chatbot's claims are listed by
  contract and position, without their text.
- `judgements-counter-offers.json` holds the owner's reading of all 71 counter-offers in that same run
  (`PRD.md` T7).
- Added after the run, before the owner judged anything: when the owner agrees with a flag they had
  not marked, they also choose its severity without seeing Redline's, and it joins severity
  agreement. `PRD.md` T3 counts every flag the owner agrees with, and the first rules left these out.
- A contract whose model call failed is left out of every count, and the result says so.

```
node scripts/real-collect.ts
node --env-file-if-exists=.env.local scripts/real-eval.ts --estimate
node --env-file-if-exists=.env.local scripts/real-eval.ts --run
```

The first collects the texts into `texts/`, which is gitignored, and checks the marks against them.
The second prices the run without calling the model. The third is the paid run.

## The marks against the contract texts

On 2026-12-23 all 22 texts were collected and the 79 marks checked against them in code. 73 match
exactly and two differ only in spacing, case or punctuation. Two in contract 9 are cut by a printed
page number, which the loader now removes. The other two, in contracts 3 and 5, had
copying slips in their first words. The owner approved changing both to the contract's wording
before the run.
