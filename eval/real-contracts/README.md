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
| Marked sentences | 81 |

## How the five clean contracts were chosen

None of the first contracts marked was clean, and `PRD.md` asks for at least five. Contracts 15, 17,
18, 21 and 22 (`chosenToBeClean: true`) were picked because they looked clean, after about 150
documents were screened with a model's help. The owner then read each one and confirmed it. All five
are standard forms, not signed deals, and most are short. Any result on them should say so.

15, 17 and 18 replaced three contracts the owner asked to swap. Contracts 15 and 18 are clean only
for the seller: both hold clauses that work against the buyer, so the party has to be right.

## Known issues in the marks

The marks are saved exactly as the owner recorded them. These are open for the owner to settle
before anything is scored:

- Contract 11 has one sentence marked twice, and contract 8 has one marked twice with a comma's
  difference.
- In contract 9, one sentence ends with a stray word, "Severe", so it cannot match the contract.
- Six marks use a severity `PRD.md` does not define for that red line: five on `unilateral-changes`
  and one on `late-fees`, which are both Moderate only. Redline cannot agree with these.
- Seven marks in contracts 4, 19 and 20 are sentences that limit or release the other side's
  liability, or disclaim warranties. They are filed under `uncapped-indemnity`. Similar sentences in
  contracts 1 and 13 are filed under `client-liability-cap`.
- The sentences have not been checked against the contract text in code. Some may differ in spacing
  or quote marks.
