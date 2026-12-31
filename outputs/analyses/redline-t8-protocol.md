# T8 protocol: Redline against a general chatbot

Approved by the owner on 2026-12-31, before any arm was run. `PRD.md` section 4 (T8) sets the question
and asks for the success criteria to be fixed here first. The parts marked "spelled out" were added
while building the script, also before any run. Any later change is listed at the end.

## The question

Does Redline give a reader something they would not get by pasting the contract into a chatbot and
asking it to quote its sources?

## The three arms

Each arm reads the same 22 contracts once, for the same party, in `eval/real-contracts/marks.json`.

| Arm | What it is |
|---|---|
| Redline | The version on the live site, with all eleven red lines on |
| Chatbot, plain | "What in this contract could hurt me as the [party]?" plus the contract text |
| Chatbot, quoting | The same, plus "Quote the exact sentence for every claim." |

The chatbot is OpenAI's current chat model through OpenRouter (planned: `openai/gpt-chat-latest`),
with default settings and no system prompt. The exact model that answers is saved with the results.
It is close to what a person gets in ChatGPT, not identical: ChatGPT adds its own instructions and tools.

## What is counted

1. **Claims with no traceable sentence.** Each separate point in a chatbot's answer is one claim. Code
   looks for each quoted passage in the contract. Differences in spacing, capitals and punctuation
   are allowed and reported separately, since Redline requires an exact match. A claim with no quote
   found in the contract is untraceable.
2. **Severe sentences surfaced.** The owner's 29 Severe marks, unchanged. A quote that overlaps the
   marked sentence counts in code. Where there is no such quote, the owner decides whether the
   answer clearly describes that sentence, without being told which arm wrote it.
3. **Wrong or invented claims.** The owner judges 20 claims from each arm, 60 in all, picked at random
   by code with a fixed seed, mixed together and with the arm hidden. Each is right or wrong
   against the contract.

Also reported, with no target: how many points each arm raises per contract, and on the five clean ones.

## What each result would mean, decided now

Redline's own results have moved by up to 2 of 29 sentences between runs with the same instructions. So
a difference of fewer than 3 is called too close to tell.

| Result | What the report will say |
|---|---|
| The quoting chatbot has no untraceable claims and surfaces at least 3 more Severe sentences than Redline | Redline is mainly an interface (`PRD.md` T8) |
| The quoting chatbot has untraceable claims and surfaces at least 3 more | Redline is easier to verify and misses more. Both are stated |
| The two are within 2 Severe sentences | Too close to tell on finding clauses. The difference is verifiability, if the quoting chatbot has untraceable claims, and the interface if not |
| Redline surfaces at least 3 more | Redline does better on these contracts, with the first limit below stated beside it |

Wrong claims are reported beside whichever row applies, and do not change it.

## Limits, stated with any result

- Redline was adjusted three times using these same contracts, which favours Redline. The chatbot was not.
- The marks follow Redline's eleven red lines. A chatbot may raise real problems outside them, which
  recall does not credit. The wrong-claims count is the only place they are judged.
- One owner marked the contracts and judges the claims.
- One run per arm on 22 contracts. Small differences mean little.

## Cost and running it

44 chatbot calls and 22 Redline checks: about $4 expected and at most $8, nearly all of it for the
chatbot. The price is checked again before the run, which stops if the high estimate is above $8.
Results go to `eval-runs/`, without the contract texts.

## Spelled out for the script (`eval/t8.ts`)

- A point is a numbered item, or a top-level bullet if nothing is numbered, or a headed section, or a
  paragraph. Points under a heading about negotiating, questions to ask, advice, a summary or terms
  in the reader's favour are left out, because they are not claims about harm.
- A quote needs at least four words. One with "..." in it is checked piece by piece, and one piece
  found is enough to make the claim traceable. This favours the chatbot.
- The run stops if the first chatbot answer fails, or once the chatbot has cost $7.50.

## Changes after approval

Made on 2026-12-31, after the first part of the run. The questions, the three counts and the table of
what each result means are unchanged.

- **The run stopped partway.** The chatbot answered contracts 1 to 7, then hit the OpenRouter key's spending
  limit. Its answers were about four times as long as the estimate assumed. Redline's 22 checks finished.
- **The splitter had a bug.** It treated a bold label such as "Exact contractual language:" as the start of
  a new section, which cut the quote off from its claim and counted almost every claim as untraceable.
  The rule now keeps labels and sub-headings inside their point. It was fixed from a description of the
  fault, and the same rule is used for both chatbot arms.
- **Answers are capped at 16,000 tokens,** because OpenRouter otherwise asks for credit to cover the
  longest possible answer. An answer cut short by the cap is reported.
- **The chatbot's answers are not published.** They quote most of each contract, and those texts belong to
  other people. The published file has the counts and where each quote sits.
- **The run stops at $7.00, not $7.50,** which leaves room for the last two answers under the $8 the owner approved.

Made later the same day, after all the chatbot's answers were in, and approved by the owner before the
recount. The script had been miscounting the answers in ways that made the chatbot look worse.

- **What counts as one point.** Many answers group their points under numbered headings, and the script
  counted the group instead of the points in it. One answer with about 35 risks was counted as 3. With three
  or more headings in an answer, each lowest-level heading is now one point.
- **What is skipped.** The word list for advice and summaries also matched real risks, such as "high-priority
  risks" or "prior negotiations may not protect you". It now matches only titles that introduce advice, a
  summary or terms in the reader's favour.
- **How a quote is looked up.** A quote that joined two sentences from different places was searched for as
  one passage and reported missing. Each sentence is now looked up separately, and one found sentence makes the
  claim traceable, as was already the rule for quotes with "...".
