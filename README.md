# Redline

[![Play the one-minute Redline walkthrough](docs/walkthrough/poster.jpg)](docs/walkthrough/redline-walkthrough.mp4)

[Watch the one-minute walkthrough](docs/walkthrough/redline-walkthrough.mp4), narrated by an AI voice.

Redline reads a contract you haven't signed yet and flags the clauses that could hurt you. Each flag shows
the exact sentence it came from, how severe it is, what it means in plain English, and a counter-offer you
could send back.

It takes client and vendor contracts, employment offers and non-competes, leases, memberships and
subscriptions, and terms of service.

I built it as a portfolio project, to find out whether this kind of analysis can be trusted. The live site
is at https://redline-seven-beta.vercel.app. The app behind the landing page needs a password, because
every check costs money to run.

## Does it work?

Partly. I marked 22 real contracts by hand and compared Redline with my marks.

| | Result | Target | |
|---|---|---|---|
| Quotes that match the contract exactly | 72 of 72 | 100% | Met |
| Flags I agree with | 70 of 72 | 95% | Met |
| Severe clauses found | 20 of 29 | 70% | Not met |

A general chatbot asked to quote its sources found all 29. **[Read the eval report](eval/REPORT.md)** for
what was measured, how, and what I would fix next.

## How it works

1. Your file is read in your browser. Only the extracted text is sent on, never the file.
2. A model checks the text twice against eleven red lines, such as uncapped indemnity or auto-renewal. You
   choose which ones to check.
3. Code compares every quoted sentence with the contract. A flag whose quote isn't there is never shown.
4. A last question asks which side each clause costs, and flags that cost only the other side are dropped.

There is also a question box that answers only from the document, and a library of past contracts if you
have an account.

It is built with Next.js, Supabase and Vercel, and calls its model through OpenRouter.

## Run it yourself

You need Node 22.18 or later.

```
npm install
npm run dev        # the app, at http://localhost:3000
npm test           # the test suite, no keys needed
npm run typecheck
```

Put these in `.env.local`, which is gitignored. Never commit a value.

| Name | Needed for |
|---|---|
| `OPENROUTER_API_KEY` | Checking a contract. Server side only. |
| `OPENROUTER_MODEL` | Checking a contract. The evals used `z-ai/glm-5.3-flash`. |
| `NEXT_PUBLIC_SUPABASE_URL` | Accounts, the library and rate limits |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Accounts, the library and rate limits |
| `RATE_LIMIT_SECRET` | Optional. Keys the rate limit counts. |
| `SITE_PASSWORD` | Optional. Locks everything except the landing page. |

The database schema is in `supabase/migrations/`.

## Run the evals

These call the real model, so they need the two OpenRouter settings and cost a few cents.

```
npm run eval:all   # nine sample documents, all eleven red lines
npm run label      # the page I used to label flags by hand
```

Each run is saved in `eval-runs/`. [eval/README.md](eval/README.md) explains how the scoring works.

## Where things are

| Path | What it is |
|---|---|
| [eval/REPORT.md](eval/REPORT.md) | The eval report |
| [PRD.md](PRD.md) | The brief: who it's for, the red lines, and the tests it has to pass |
| [CONTEXT.md](CONTEXT.md) | Every decision, with what was given up |
| [research/summary.md](research/summary.md) | The user research |
| [docs/SECURITY_REVIEW.md](docs/SECURITY_REVIEW.md) | The security review |
| [docs/REDLINE-STATUS.md](docs/REDLINE-STATUS.md) | What was built and tested, up to 2026-12-19 |
| [docs/BUILD-REPORT.md](docs/BUILD-REPORT.md) | The choices made during the first build |
| [docs/FINDINGS.md](docs/FINDINGS.md) | What a skeptical-reader test found |
| `eval/` | The gold set, hand labels, judge and scoring |
| `lib/analysis/` | The analysis itself |

## Copyright

© 2026 Jessica Hill. All rights reserved. You're welcome to read the code as part of my portfolio, but please
don't reuse it. The sample documents in `eval/gold-set/` came with a course and belong to their authors.
