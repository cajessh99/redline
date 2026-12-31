# Redline: work and testing record

**This is a record of the project as of 2026-12-19.** Since then, PRs #23 to #29 tested Redline on 22
real contracts, fixed what that found, and compared it with a chatbot. `eval/REPORT.md` has the current
results. Notes marked "Updated" below were added later.

As of 2026-12-19. **Status: finished as a portfolio piece** (`CONTEXT.md` D22). Main was at
commit `aebe724` (merge of PR #21) when this was written. Production runs at
https://redline-seven-beta.vercel.app and is behind a site password. Every figure below comes from
a file in this repo, and each section names the file. Read this file before anything older:
earlier notes, chats and the first build report describe an earlier state.

## What exists

Redline takes a contract the reader hasn't signed yet (a client or vendor contract, an offer letter,
a lease, a membership or terms of service). It shows the clauses that match the reader's red lines,
each with the exact sentence it came from, a severity (Severe, Moderate, Minor), a plain statement
and a drafted counter-offer. It also has a question box that answers only from the document, an
editable list of eleven red lines (all on by default since 2026-12-16), a saved library for
signed-in readers, and a landing page. A check needs no account.

Stack: Next.js 16, Supabase (auth and database, row-level security, cascading deletes), Vercel,
OpenRouter pinned to Fireworks with no fallbacks and zero data retention, model `z-ai/glm-5.3-flash`.
Files are parsed in the browser, and only the extracted text is stored.

## Build history

- **First version:** 14 tickets, all built (`BUILD-REPORT.md`). At that point there were 473
  tests in 36 files, the typecheck and build passed, and a real-model smoke run returned 6 verified
  flags.
- **20 pull requests merged**, #1 to #21 except #14. **PR #14 was closed on 2026-12-19
  without being merged** ("Check every contract against the same eleven redlines"). It would have removed
  reader-editable red lines, so none of it is in main or on production. Merged PRs:
  - #1 refuse terms-of-service and non-contract text
  - #2 to #4 review-panel fixes, and stopping counter-offers from making concessions
  - #5 the eval suite
  - #6 section-reference alerts
  - #7 and #10 public reader (checks without an account)
  - #8, #9, #11, #12 further project work
  - #13 rate-limit and launch fixes
  - #15 landing-page redesign
  - #16 security headers, the site password gate, brand styling
  - #17 and #19 DESIGN.md rewritten to match the shipped design
  - #18 data deletion by email, and the Data Policies page behind the password
  - #20 PRD section 9 (privacy and data) brought up to date
  - #21 rate-limit wording on Data Policies

## Automated tests

- `npm test` (vitest): **617 tests in 49 files, all passing** on 2026-12-19.
  Updated 2026-12-31: 683 tests in 55 files, all passing. `npm run typecheck` and
  `npm run build` pass too.
- **T1, citation integrity (the PRD's hard gate), is met in code.** Every flag's sentence is checked
  against the stored text as an exact match before it is shown. Tests feed a deliberately
  misquoted flag, receipt line and answer and assert each is dropped (`tests/analysis/analyse.test.ts`,
  `receipt.test.ts`, `answer.test.ts`, `result-view.test.ts`).
- **The site gate** has 7 tests (`tests/access/gate.test.ts`): locked pages, the cookie, the right
  and wrong passwords, and the landing page showing the gate only when a password is set.

## Eval against a real model (`eval/REPORT.md`, runs in `eval-runs/`)

`npm run eval:all` runs a fixed gold set of nine synthetic documents (six with 40 planted clauses,
three clean) through the real pipeline with all eleven red lines on.

- **Recall:** 39 of 40 planted clauses, then 40 of 40 in the two latest runs (2026-12-17, after the
  red line 5 rewording). It started at 36 of 40 on 2026-12-15, before the fixes.
- **Clean documents:** 0 flags in every run since the rewording gate.
- **Gate (CONTEXT.md D18):** two runs with 0 flags on clean documents and recall of at least 39 of
  40. It held on 2026-12-16, which is why all eleven red lines are now on by default.
- **Precision (hand-labelled by the owner):** 43 of 43 shown flags passed before the neutral
  rewording and 41 of 43 after. A model judge agreed with the owner's labels on all 43.
- **Counter-offers (T7):** in one run, 39 of 41 passed (40 of 41 under T7's strict rule). One
  counter-offer added a detail the cited sentence didn't contain. T7's target is zero, so this is
  not met yet.
- **Limit:** a model wrote the gold set, so these figures are an upper bound on nine documents.
  They are not the PRD's test set and none of them is used in product copy.

## Manual and browser testing

- **Skeptical-reader test, 2026-12-04, on production** (`FINDINGS.md`): eight analyses through
  the browser. What held up:
  - every quoted sentence matched the text (20+ sentences across six documents)
  - a hidden prompt-injection instruction in a contract was ignored
  - a 188,786-character contract was read to the end
  - a Spanish contract was quoted correctly
  - the question box answered "The document does not say." to off-document questions
  - saved work, 404s and deletion all worked

  The issues it found (terms of service being analysed, an unstable receipt, an invented
  concession in a counter-offer) were fixed in PRs #1 and #4.
- **Launch checks (December 2026):**
  - the rate-limit migration was confirmed applied in Supabase
  - OpenRouter logging is off and zero data retention is on
  - a PDF and a scanned PDF were each tested on production; the scan correctly ran recognition
    only when asked
- **Site gate and headers (PR #16):**
  - checked on a local production build with a throwaway password: wrong and right passwords,
    locked routes (307 for pages, 401 for the API), PDF reading, the scanned-PDF recognition path
    under the new Content Security Policy, a full check returning 7 cited flags, and no CSP
    violations
  - then checked on production: the gate, the locked routes and every header were present
- **After PR #18:** `/privacy` redirects to the gate, and the landing page shows no email.
- **After PR #21:** the owner checked the new wording on production.

## Security (`SECURITY_REVIEW.md`)

- **F1, unlimited paid model calls from signed-out visitors (High):** fixed. There's an hourly
  limit per IP and per account (migration 0008), the migration is applied, and an OpenRouter
  spend cap is set.
- **F2, sign-up link built from request headers (Low):** a configuration check. It's safe if the
  Supabase redirect allow list holds only the production and local URLs.
- **F3, no security headers (Low):** fixed 2026-12-18 (CSP, X-Frame-Options, Referrer-Policy,
  Permissions-Policy, nosniff; Vercel adds HSTS).
- **F4, prompt injection through documents (Informational):** citations are checked in code, and
  the skeptical-reader test confirmed an injected instruction was ignored.
- **Known advisor warning:** leaked-password protection needs Supabase Pro, which this project
  doesn't have.

## PRD section 4 tests: what was run and what wasn't

**Updated 2026-12-24:** the owner has since marked 22 real contracts and T1 to T6 were run on them
(`CONTEXT.md` D23). By 2026-12-31 T7 had been read on them too, and Severe recall (T2) and T5 were
the two tests run that did not meet their targets. T8, the comparison with a chatbot, was run the same
day and is also not met. `eval/REPORT.md` has the current results. The rest of this section is the record
as of 2026-12-19.

PRD section 4 defines T1 to T10 against a test set of **twenty real contracts hand-marked by the
owner**. On 2026-12-19 the owner decided this version is finished as a portfolio piece and the
twenty-contract set will not be collected (`CONTEXT.md` D22). T2 to T10 stay in the PRD as the
plan for a public release. The owner ran a few real contracts on production on 2026-12-18 to
confirm the product works end to end. Those runs were not scored.

| Test | Status |
|---|---|
| T1 citation integrity | **Met**, enforced and tested in code |
| T2 precision and Severe recall | **Precision measured by the owner on the gold set:** every shown flag hand-labelled pass or fail in two full runs (43 of 43, then 41 of 43), plus the fix rounds (`eval/labels/`). Not repeated on 20 real contracts |
| T3 severity agreement | Not measured |
| T4 honest receipt | Clean-document half: 0 flags on the gold set. Manual miss rate: not run |
| T5 party inversion | Not run |
| T6 question box, 30 questions | Not run as specified. Spot-checked in the skeptical-reader test |
| T7 counter-offers claim nothing extra | **Owner read and labelled all 41 counter-offers in one run:** 39 passed (40 under the strict rule). Target is zero |
| T8 beats a chatbot baseline | Not run |
| T9 five members of the public follow it | Not run |
| T10 scanned documents: word accuracy | Refusal and opt-in recognition work. Accuracy not measured |

The PRD also says the landing page makes no accuracy claim until these tests have been run, and it
makes none.

## Not built on purpose

Payments, billing and sharing documents between users are excluded (CLAUDE.md). A lawyer review of
the privacy terms is optional while the site is password-gated and needed before it goes public
(PRD section 9).
