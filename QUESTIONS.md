# Open questions

Questions recorded instead of decided, per CLAUDE.md. Each has options and a recommended default.

## Q1. Should a reader be able to paste text instead of uploading a file? (2026-11-19) — Resolved

**Resolved 2026-12-16: B, paste stays** beside upload. PRD section 3, item 1 now says so. The text below is the original question.

Raised by the app shell brief, which asked for "paste or upload". The spec (stories 1 to 6) has
file upload only: PDF, Word, or plain text, parsed in the browser.

- **A. Upload only, as specced (recommended default).** No change. A reader with text in an email
  saves it as a .txt file first.
- **B. Add paste as a second intake.** A new spec story and ticket. Pasted text skips the parser,
  so the extracted-text preview (story 4) and the stored-text rule still apply, but the scanned
  check does not.

Until answered, the app shell brief assumes A.

**Update 2026-11-20 (autonomous build run).** The run instructions said "the app must start and
analyse a pasted document". The run read that as option B and added paste beside upload
(BUILD-REPORT.md B2). Confirm, or say so and paste comes out.

## Q2. Dependencies added without per-package approval (2026-11-20) — Resolved

**Resolved 2026-12-16: A, keep the list.** The text below is the original question.

CLAUDE.md says to ask before adding any dependency. The autonomous build could not build sign-in,
tests, a typecheck, or PDF and Word intake without packages, and the owner told it to decide
rather than ask. The list and the reason for each is in BUILD-REPORT.md B1.

- **A. Keep the list (recommended default).** Each package is the smallest well-known option for
  its job.
- **B. Remove a package.** Name it. Each one has a single job, so removing one means removing or
  rewriting that feature.

## Q3. Where does "Check a contract" on the landing page go? (2026-11-20) — Resolved

**Resolved 2026-12-16: B, straight to the check page** (CONTEXT.md D19). An account is asked for
only to save. The text below is the original question.

The PRD says the landing page leads to sign-up. The run instructions say only the library and red
lines need an account, so a visitor can analyse a document without signing up.

- **A. Sign-up stays the one action, and sign-up offers "check one without an account" (recommended
  default).** Keeps the landing page as designed. When Supabase is not configured, the sign-up page
  says accounts are not open and points to the no-account check.
- **B. Send the action straight to the check page** and ask for an account only when the reader
  wants to save.

## Q4. The receipt's "does not mention this" rests on the model alone (2026-11-20) — Resolved

**Resolved 2026-12-05 by D13:** the owner chose to downgrade the claim, not add a keyword pass.
The line now reads "Redline found no sentence about this." The text below is the original question.

The spec already says this (Further Notes). Raised again because nothing in code can verify an
absence, and T4 has zero tolerance. Options: **A. Ship as specced and test by hand in T4
(recommended default)**; B. Also run a code keyword search per red line and refuse to print "does
not mention" when a likely sentence exists. B adds a second rulebook the reader cannot see, which
D4 rejects.

## Q5. The model id is a value only you can confirm (2026-11-20) — Resolved

**Resolved 2026-12-16: keep `z-ai/glm-5.3-flash`**, pinned to Fireworks. Every eval figure so far
comes from it. The text below is the original question.

`OPENROUTER_MODEL` is read from `.env.local` and never written into code. Ticket 03 asks for a
proposed default and alternatives. The run used whatever the env file holds, pinned to the
Fireworks provider with no fallbacks. **Recommended default: keep that model if the smoke run in
BUILD-REPORT.md looks right.** Alternatives: any model Fireworks serves on OpenRouter that supports
structured output (`require_parameters: true` refuses the call otherwise).

## Q6. The six offered red lines have no "what matches" wording (2026-11-20) — Resolved

**Resolved 2026-12-16: A, for all eleven** (CONTEXT.md D20). Each red line has a "Matches when"
sentence in PRD section 5, worded for any reader, and that is what the model receives. The text below is the original question.

PRD section 5 gives each offered red line a name, a tier, and the reasoning behind it, but not a
sentence that says what a clause has to say to match. The build copied the PRD word for word, so
some descriptions sent to the model are reasoning ("No research data.", the FTC complaint count).
They are off by default, so this only matters once a reader switches one on.

- **A. Write a one-sentence "matches when" line for each of the six (recommended default)**, in
  the style of the five defaults, and keep the PRD reasoning out of the prompt.
- **B. Leave as is** and let readers edit the wording (ticket 09).

## Q7. Scanned-PDF threshold (2026-11-20) — Resolved

**Resolved 2026-12-16: A, keep 200** until a real typed PDF is refused. The OCR-text-layer gap
below stays open and unbuilt. The text below is the original question.

`SCANNED_MIN_CHARS_PER_PAGE` in `lib/intake/pdf.ts` is **200**. Redline refuses a PDF as scanned
when its text layer averages fewer than 200 non-whitespace characters per page, or has none at all.
A typed contract page holds roughly 2,000 to 4,000 characters, and averaging across pages absorbs a
short cover or signature page. A scan or phone photo has no text layer, or only what a scanner
stamps on (page numbers, a footer, Bates numbers), and that stays far below 200.

- **A. Keep 200 until real uploads show a false refusal (recommended default).**
- **B. Lower it** (for example to 100) if a real typed PDF gets refused, such as a one-page letter
  with a short body.
- **C. Judge each page on its own** and refuse when most pages fall below the line. That catches a
  scan with one typed cover page, which the average lets through.

Known gap: a scan that the scanner software already ran OCR on carries a hidden text layer of
OCR output, so it passes this check, and its text may be misread. Detecting that (an image
covering the page under invisible text) is possible with pdf.js but was not built, because the
ticket asked only for the character threshold. Decide whether to add it.

## Q8. PRD tier wording on the red lines page uses "may" (2026-11-20) — Resolved

**Resolved 2026-12-16: B, reworded** to "is barred from" as part of the neutral rewrite
(CONTEXT.md D20). The text below is the original question.

Ticket 08 shows each red line's tier descriptions word for word from PRD section 5, and several of
them use "may" ("Severe when the reader may not work for other clients..."). PRODUCT.md bans "may"
in all copy. Here it means "is not permitted to", not doubt, and it is the PRD's own wording, so
the build shows it unchanged. Redline's own labels on that page use no banned word.

- **A. Keep the PRD wording as is (recommended default).** It is a permission, not a hedge, and the
  spec asks for it word for word.
- **B. Reword those tier sentences in PRD section 5** (for example "is barred from working for
  other clients"), then update `lib/red-lines/defaults.ts`. Readers whose lists were already
  seeded keep the old wording until "restore defaults" (ticket 09).

## Q9. An answer can say more than the one sentence it cites (2026-11-20) — Resolved

**Resolved 2026-12-16: A, one citation per answer.** Count how often it happens when reading T6
and T7 results. The text below is the original question.

In the final smoke run, the question "What happens if a dispute goes to court in Germany?" got an
answer that cited the venue sentence verbatim, and the answer also said the agreement is governed
by that state's laws. That is true of the document, but it comes from a different sentence. The
citation check proves the cited sentence exists. It can't prove the answer stays inside that
sentence. The same gap applies to flag statements and counter-offers (T7).

- **A. Keep one citation per answer and measure it in T6 and T7 (recommended default).** Nothing
  changes in code. The owner's review of the test set counts how often it happens.
- **B. Allow several citations per answer**, each verified, so an answer drawing on two sentences
  shows both. A schema and UI change.
- **C. Tighten the prompt** to answer only from the cited sentence. Cheap, but it relies on the
  model following instructions, which the trust rules try not to depend on.

## Q10. Claude Code setup cleanup (2026-12-04) — Resolved

**Resolved 2026-12-04: the owner chose "clean up everything" and auto mode as the default.**

A `/doctor` health check of the Claude Code setup used for this build. It scanned the last 50
sessions across all projects (2026-11-03 to 2026-12-04). The install, settings files, agent
definitions and hooks were all healthy, and Claude Code was on the latest version (2.1.336).
Background auto-updates are off by the owner's choice, so run `claude update` now and then. The
findings were about extensions that load into every session.

- **A. Clean up everything (recommended default, chosen).**
  - Claude in Chrome off by default (`claudeInChromeDefaultEnabled: false` in `~/.claude.json`).
    /usage put it at 18% of usage, and its instructions load into every session (about 1.1k est.
    tokens) whether or not a browser is needed. Start with `claude --chrome` for browser checks
    such as the intake tests on `/check`.
  - The `no-ai-slop` skill turned off (`skillOverrides` in `~/.claude/settings.json`). It had never
    been used, and the humanizer skill, which CLAUDE.md requires for copy, does the same job.
  - The `skill-creator@claude-plugins-official` plugin turned off (`enabledPlugins` in
    `~/.claude/settings.json`). One use in the window, and it duplicates the built-in
    `anthropic-skills:skill-creator`.
  - The Claude Docs connector disabled for this project through `/mcp`. It loaded its full tool
    descriptions into every session (about 600 est. tokens) and wasn't called once in 31 days. This
    project keeps its documents as repo files, so it had nothing to do here. Other projects still
    have it.
  - The stale line "No application code exists yet." removed from CLAUDE.md. The app is built.
- **B. Pick some of the changes.**
- **C. Keep everything.**

**Separate permission decision, chosen:** auto mode is the default permission mode
(`permissions.defaultMode: "auto"` in `~/.claude/settings.json`, so it applies to every project).
A safety checker approves routine actions instead of asking each time. If auto mode isn't
available, Claude Code falls back to normal prompts and says so. No commands were pre-approved:
only 5 commands were blocked in 50 sessions, and none was a repeated read-only command.

**Not changed:** the built-in `claude-api` skill, which /usage put at 16% of usage, can't be
edited from here. Watch it with `/context`.

**To undo:** delete the `skillOverrides` entry and the `defaultMode` key, set the skill-creator
entry back to `true` (or use `/plugin`), set `claudeInChromeDefaultEnabled` back to `true`, and
re-enable Claude Docs through `/mcp`.

## Q12. Where signed-in readers see the privacy notice (2026-12-05) — Resolved

**Resolved 2026-12-16: A, once at sign-up**, with a link to a plain-language page built from PRD
section 9. Still open: the OpenRouter logging setting and a "delete my account" action. The text below is the original question.

**Built 2026-12-17:** the tick box on sign-up (`app/auth/sign-up-form.tsx`, refused on the server
in `app/auth/actions.ts`, time recorded on the account as `privacy_notice_ticked_at`) and the page
at `/privacy` (`lib/copy/privacy.ts`). The page says the logging setting is unconfirmed. Change
that line once the setting is off.

The no-account check asks for a ticked box (PRD section 9). Signed-in readers upload from the
library and are asked nothing. The notice also needs to say their text is stored.

- **A. Ask once at sign-up, with a link to PRD section 9 as a plain-language page (recommended
  default).** One click, keeps the upload path short.
- **B. Show the same box at every upload**, signed in or not. Consistent, adds a click each time.
- **C. Leave it** and rely on the landing page. Weakest for a product that handles contracts.

Also open: the OpenRouter logging setting and a "delete my account" action (PRD section 9).

## Q13. Where text recognition loads its files from (2026-12-05) — Resolved

**Resolved 2026-12-16: A, self-host both files** from `public/`. The owner also settled the
conflict with CLAUDE.md, which had listed OCR as excluded: D15 stands and CLAUDE.md was updated. The text below is the original question.

**Built 2026-12-17:** the worker script, the engine and the English data all load from
`public/tesseract/` (`lib/intake/ocr-assets.ts`). `tests/intake/ocr-assets.test.ts` fails if a
`tesseract.js` upgrade leaves the copies out of date. Recognition has not been run in a browser
since the change.

`tesseract.js` fetches its WebAssembly core from a public CDN (jsDelivr) and its English language
data from its default host the first time a reader chooses "Read it anyway". The contract is not
sent anywhere, but the page runs code and data from a third party, which the PDF reader avoids on
purpose (`lib/intake/pdf.ts`). Not yet checked against a Content Security Policy, since the app
sets none.

- **A. Self-host both files from `public/` (recommended default before real users).** Copy the
  core files from `tesseract.js-core` and the English data into the app and set `corePath` and
  `langPath`. Adds a few megabytes to the repo. The language file is a separate download from
  the tessdata project (or the `@tesseract.js-data/eng` package), so it needs your OK first.
- **B. Keep the defaults for the demo** and say so in PRD section 9.

Also note: the build test used the repo's scanned fixture, which is a coarse bitmap font, and
recognition got many letters wrong. Run it on two or three real phone scans before trusting the
quality (PRD T10).

## Q11. Counter-offers for terms of service (2026-12-04) — Resolved

**Resolved 2026-12-16: A, counter-offers for every type**, now including memberships and
subscriptions (CONTEXT.md D17). The text below is the original question.

Terms of service are now accepted (CONTEXT.md D12) and get the same analysis as every other
document, which includes a drafted counter-offer under each flag. PRD section 7 and D2 said a
counter-offer to a take-it-or-leave-it document has no one to receive it. Redline does not
detect the document type, so it cannot treat terms of service differently without adding a check.

- **A. Leave counter-offers as they are (recommended default, in place now).** No new check. A
  reader can still use the wording to ask, or to decide whether to walk away.
- **B. Let the reader mark a document as terms of service** at the confirm step, and hide
  counter-offers for it. A small UI and schema change.
- **C. Add a document-type check** and hide counter-offers when it says terms of service. Rejected
  in D12 for refusals; the same costs apply here.

## Q14. Do the twenty templates count as the PRD's test set? (2026-12-23) — Resolved

**Resolved 2026-12-23: yes.** The owner uses the twenty templates as the test set (`CONTEXT.md` D23).
The text below is the original question.

The owner supplied twenty contracts in one PDF for the final scoring report. This reopens
`CONTEXT.md` D22, which said the twenty would not be collected. The PDF is a library of drafting
templates: the names, amounts and periods are blank, and some sentences are advice to the drafter.
PRD section 4 asks for twenty real contracts, at least four of them leases. This set has three.
Details are in `eval/TEST-PLAN.md`.

- **A. Score the templates as they are, under their own name (recommended default).** Report a
  "template-set score", and keep saying that the test on real contracts has not been run. D22 stays
  true for real contracts.
- **B. Replace them with twenty real contracts**, then run the same plan. This is the only option
  that meets the PRD. Published terms of service, and contracts companies have filed publicly, avoid
  using anyone's private agreement.
- **C. Fill in the blanks first.** The tiers become decidable, but whoever fills them in writes the
  answers being tested, the same limit the gold set has.

Until answered, the plan assumes A. PRD section 4 and D22 are unchanged.
