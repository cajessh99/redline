# Redline

Web app: anyone holding a contract they have not signed yet (a client contract, vendor or
supplier contract, employment offer or non-compete, lease, membership or subscription, or terms of
service) uploads it and gets a plain English summary of the clauses that match its eleven red lines.
Every type is checked only against those red lines (CONTEXT.md D12, D16, D17, D22).

## Capabilities (the complete scope)
- Clauses that could hurt the user, ranked by severity, each showing its exact source sentence
- A drafted counter-offer for each flagged clause
- A question box that answers only from the uploaded document
- A fixed list of eleven red lines that every check uses; the reader does not choose, switch off,
  edit or add red lines (CONTEXT.md D22)
- A saved library of past documents
- A landing page that says what Redline does and leads to a check, which needs no account
  (CONTEXT.md D19)

## Settled decisions (do not reinterpret)
- Next.js, with Supabase for auth and database, deployed on Vercel.
- The uploaded file is parsed in the browser. Only extracted text is stored, never the file.
- The product calls its model through OpenRouter.
- Every risk flag cites the exact sentence it came from. A flag whose source cannot be shown is a bug.

## Scope
- Build the capabilities above and stop. If something looks like the obvious next step and is
  not listed, ask first.
- Excluded on purpose: payments, billing, sharing a document between users. This version exists
  to prove the analysis can be trusted.
- Scanned documents are refused first, with a clear message, because a citation is worthless when
  the text it points at was misread. Text recognition runs only when the reader asks for it, in the
  browser, with a warning and a tick that they compared the text with their pages (CONTEXT.md D15).
  Never make recognition the default, and never send a scan off the reader's computer.

## Trust rules
- State only what the document says. Where the text does not support a claim, the product
  does not make it. This applies to summaries, counter-offers, and question answers.
- Check each cited sentence against the stored text in code, as an exact match, before showing a
  flag. A flag that fails the check is dropped or regenerated, never shown without its source.
- The question box answers "the document does not say" rather than drawing on outside knowledge.

## Credentials
- Keep credentials in .env.local, which is gitignored. Never commit a secret. The GitHub repo is
  public, so a key is exposed the moment it is pushed and has to be rotated.
- Before every commit, check the staged files for keys, tokens, and .env contents.
- Never put a key in client-side code. The OpenRouter key stays server-side only.

## Dependencies
- Ask before adding any dependency, including dev dependencies.

## Working while the user is away
- Do not stop to wait on a question. Write it to QUESTIONS.md with the options and your
  recommended default, then continue with other in-scope work that does not depend on the answer.
- Never resolve a question by widening scope or picking an excluded feature as the default.
- If a requirement here conflicts with what the code or a document needs, follow this file and
  record the conflict in QUESTIONS.md.
- Leave the repo working at every commit. Do not leave half-built features behind a broken build.

## Pointers
- research/summary.md holds the user research. Read it before deciding what the product should do.
- PRD.md is the brief. Read it before building. CONTEXT.md records why each decision in it was made.

## Agent skills
- Issue tracker: local markdown under `.scratch/`. See `docs/agents/issue-tracker.md`.
- Triage labels: the five default roles. See `docs/agents/triage-labels.md`.
- Domain docs: single-context (`GLOSSARY.md` and `docs/adr/` at root). See `docs/agents/domain.md`.

## Grilling
- When grilling (`/mattpocock-skills:grilling`), ask every question as selectable options with
  your recommendation marked. Never make the user type free text to answer.

## Copy
- All copy a user reads in this product, meaning the landing page, UI labels, error messages and
  empty states, has to be run through the humanizer skill before it is committed. Copy that reads
  as though a model wrote it is a defect, not a matter of taste.
