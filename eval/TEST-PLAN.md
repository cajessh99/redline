# Test plan: the twenty-contract scoring report

How to run `PRD.md` section 4 (T1 to T10) on twenty contracts and report the result so that it
holds up. The tests and thresholds are the PRD's. Anything marked **proposed** is new here and is
the owner's to accept or change.

## The contracts

`US_Contract_Template_Library_20_Templates.pdf`, 29 pages, SHA-256 `0f04fadc18ece02330046aa055cbec97640d2489218481beefb27d1f5b3c2b2c`.

```bash
node scripts/split-contracts.ts <library.pdf>
```

This writes `test-set/`, which is gitignored:

| File | What it is |
|---|---|
| `texts/NN-title.txt` | One contract each, as Redline would store it. The library's page header, contract number and category line are removed |
| `manifest.json` | Each contract's number, title, category, pages, checksum and blank count |
| `marks.csv` | All 549 sentences under their section headings, with empty `red_line`, `tier` and `note` columns |

A contract starts at a numbered title set larger than the rest of its page with a `Category:` line
under it. The result has to match the PDF's contents page or nothing is written.

### What to know about this set

The set is twenty templates, by the owner's decision (`CONTEXT.md` D23): 4 client contracts, 3
vendor or supplier, 4 employment, 3 leases, 3 memberships or subscriptions and 3 terms of service.
The report says they are templates. Two things affect the scores:

- **The terms are blank.** There are 282 bracketed blanks outside the signature blocks. "Invoices
  are due within [PAYMENT PERIOD] days" matches only if the number is late, over 30, so as
  written it is not a match.
- **Some sentences are advice to the person drafting, not terms.** One example is "Confirm
  enforceability and restrictions under relevant state law before use." A flag on one of these is
  a wrong flag.

After editing a file in `texts/`, such as filling in a blank, run this before anything else. It
moves the marks onto the new wording, rebuilds that contract's PDF and updates its checksum. The
report names every contract edited this way.

```bash
npm run test-set -- update
```

## Where to run it

| Work | Where | Why |
|---|---|---|
| Hand marking | The owner's computer, in `marks.csv` | The marks have to be made before anyone sees Redline's output |
| Scored runs (T2, T3, T4, T5, T6, T7) | A local checkout, with `npm run test-set` | Same analysis code as the product, a fixed commit, every raw answer saved, and no hourly limit |
| Answering y or n on unmarked flags | The owner's computer, in the review file | It quotes the contracts, so it stays in the ignored folder |
| A final check of 3 contracts | The production site, signed out | Shows the live site gives the same kind of result. Signed out, no text is stored |
| T9, five readers | In person or on a call | They read a contract and its result side by side |
| T10, scans | A browser on `/check`, with three real scans | Text recognition runs only in the browser. This PDF has real text, so it cannot be used for T10 |

Do not score through the production site. It allows 30 model calls an hour per person and does not
save the raw answers. Do not run the scoring in CI: the repository is public.

## What has to be in place first

1. **The hand marks** in `marks.csv`. `npm run test-set -- check` says whether they are ready.
2. **`.env.local`** with `OPENROUTER_API_KEY` and `OPENROUTER_MODEL`. Every earlier figure used
   `z-ai/glm-5.3-flash`, pinned to Fireworks. Zero data retention stays on in OpenRouter.
3. **The T8 protocol.** The PRD points to `outputs/analyses/redline-t8-protocol.md`, which is not in
   this repository. Find it or write it before running any arm of T8.
4. **Thirty questions for T6**, ten of each kind, written before the runs.
5. **Five readers for T9**, and three real scans for T10.

## Steps

### 1. Mark the contracts, before any run

1. Read each contract as the side given in `eval/test-set-parties.ts`.
2. In `marks.csv`, put the red line id (`lib/red-lines/defaults.ts`) and your tier beside each
   sentence that matches. Copy the row if a sentence matches two red lines. Leave the rest empty.
3. Judge the sentence as written. Where a blank decides only the tier, write `blank` for the tier:
   the sentence counts for T2 and is left out of T3. Where a blank decides whether it matches at
   all, leave it unmarked (**proposed**).
4. A week later, mark four of the contracts again from a clean sheet and report how often you agreed
   with yourself (**proposed**). There is only one marker, so this is the only check on the marks.
5. For T5, copy the unmarked file to `marks-other-side.csv` and mark it as the other party.

**The first marks are an AI draft.** On 2026-12-23 the owner asked Claude to draft them, before any
run. Each drafted row says so in its `note`. Put `y` in `confirmed` to accept one, change it if it
is wrong, or clear `red_line` and `tier` to reject it. Finish before the first run. The report says
how many were drafted and how many the owner confirmed.

### 2. Check that the marks can support a score

Count these before spending anything on runs:

- Contracts with no match. T4 needs five.
- Sentences marked Severe. With fewer than ten, one sentence moves Severe recall by more than ten
  points, so report the count and no percentage (**proposed**).
- Matches per red line. A red line with none was not tested, and the report says so.

### 3. Freeze

Commit the code and write down the commit, the model id, the checksum of `marks.csv`, and the
all-eleven red-line list. Nothing changes after this. If a result leads to a fix, keep the first
score in the report and give the later one separately, because the set is no longer unseen.

### 4. Run

```bash
npm run test-set -- run
```

This makes three runs of every contract, 60 analyses. Add `--side other` for T5's other 60. Each
analysis makes one model call, or two when a quote has to be sent back. Run 1 is the headline; the
other two show how much the answers move. A failed call is tried again and logged, never counted as
a miss. The screen shows progress and not flags.

### 5. Label and score

| Test | How it is scored | Passes at |
|---|---|---|
| T1 citations | Code checks every shown quote against the text | 100% |
| T2 precision | Flags the owner agrees with, out of all flags shown | 95% |
| T2 Severe recall | Severe marks that were flagged, out of all Severe marks | 70% |
| T3 severity | Agreed flags with the owner's tier. Severe against Minor is logged apart | 80% |
| T4 clean contracts | Flags on contracts with no match | 0 |
| T4 receipt | "Found no sentence" lines that are wrong, over three runs | A rate, no pass mark |
| T5 sides | Flags that appear for the wrong side | 0 |
| T6 questions | Right answers in set one; "the document does not say" in sets two and three | 90%; 100% |
| T7 counter-offers | Counter-offers that state a fact the quoted text does not | 0 |
| T8 baseline | Three arms, by the protocol | By the protocol |
| T9 readers | Every quote found; readers who agree with every statement | All; 4 of 5 |
| T10 scans | Refused by default; share of words read correctly | 3 of 3; a rate |

```bash
npm run test-set -- score
```

This scores T1 to T4 and writes the report, plus a review file of the flags no mark covers. Put y or
n beside each and score again. The review file leaves out Redline's tier. For T5, compare the two
sides' reports. T6 to T10 are scored by hand.

### 6. Report

- Give every figure as a count first, such as "41 of 43", and then the percentage.
- Give the three runs side by side, with the headline run marked.
- Show results per red line and per category, including the ones nothing tested.
- List every wrong flag and every missed Severe sentence.
- Say which tests were not run, and why.
- Keep these scores apart from the gold-set scores in `REPORT.md`. The documents differ, so the two
  cannot be averaged.
- State the limits: templates with blank terms, an answer key an AI drafted, one owner who checked it and also built the product, one
  model on one date.
- None of these figures goes into product copy (`PRD.md` section 4).
