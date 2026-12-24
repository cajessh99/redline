# Real contracts, marked by the owner

`marks.json` is the answer key for `PRD.md` section 4: 22 real, public contracts, each read and
marked by hand by the owner on 2026-12-23 against the eleven red lines in `PRD.md` section 5. It is separate
from `../gold-set/`, which a model wrote. No Redline output is in this folder, and Redline has not
been run on these contracts yet.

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

The sentences have not been checked against the contract text in code. Some may differ in spacing
or quote marks.
