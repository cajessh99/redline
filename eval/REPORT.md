# Redline eval report

Redline reads a contract you haven't signed yet and flags the clauses that could hurt you. This report
says how often it is right. The short answer, as of 2026-12-31:

- **What it shows can be trusted.** On 22 real contracts I agreed with 70 of the 72 flags the live
  version showed, and all 72 quoted the contract word for word.
- **It misses too much.** It found 20 of the 29 sentences I had marked Severe. My target was 70%, and
  this is 69.0%.
- **A general chatbot found more.** Asked to quote its sources, it surfaced all 29.

Every number here comes from a file in this repository. [REPORT-DETAILS.md](REPORT-DETAILS.md) has
every run, label set and change behind it.

## What Redline does

You upload a contract and say which party you are. Redline checks the text against a list of red lines
and shows a flag for each match: a severity (Severe, Moderate or Minor), what the clause does in plain
English, the exact sentence it came from, and a drafted counter-offer. Code compares every quoted
sentence with the contract before you see it, and a flag whose quote isn't there is never shown.

It promises to flag eleven kinds of clause (`PRD.md` section 5), all switched on by default:

1. Assignment of IP created before or outside the agreement
2. Uncapped indemnity or unlimited liability
3. Non-competes and non-solicits
4. Payment that depends on the other party's discretion, or on a third party paying first
5. Termination without notice, or without pay for work done
6. Auto-renewal
7. Arbitration or a class-action waiver
8. Changes to the terms without your consent
9. Late fees and penalties
10. Fee escalators
11. A cap on what the other party has to pay you

## What I measured, and on what

**The gold set** is nine made-up documents that came with the course, with their right answers already
written down. Six hide 40 planted clauses: a gym membership, a software subscription, an offer letter, a
storage rental, a phone plan and an internship. Three should come back with no flags: a community garden
licence, a library volunteer agreement and a swimming lesson registration.

The 40 clauses cover seven types, and all seven are in scope: arbitration, changes to terms,
non-competes, auto-renewal, liability caps, indemnity, and fees. Red lines 1, 4 and 5 have no planted
clauses, so the gold set says nothing about whether Redline finds them.

**The real contracts** are 22 public ones: leases, client contracts, employment agreements, vendor
contracts and terms of service. I read each one and marked 79 sentences by hand before Redline saw them.
Five contracts have nothing to flag.

Every run used the model `z-ai/glm-5.3-flash`.

## Results on the gold set

I ran the live version on 2026-12-31 (`2026-12-31T20-08-40Z`), with all eleven red lines on. The two runs
of 2026-12-17 are from an earlier version, before the changes made for real contracts.

| | 2026-12-17, run 1 | 2026-12-17, run 2 | 2026-12-31, live |
|---|---|---|---|
| Recall: planted clauses found | 40 of 40 | 40 of 40 | **40 of 40** |
| Groundedness: quotes the model gave that are really in the document | 47 of 47 | 43 of 43 | **90 of 90** |
| Clean documents: flags on the three with nothing to find | 0 | 0 | **0** |
| Character split: found, of sentences with curly quotes, odd spaces and similar | 10 of 10 | 10 of 10 | **10 of 10** |
| Character split: found, of plain sentences | 30 of 30 | 30 of 30 | **30 of 30** |

The live version reads each document twice, which is why it returned about twice as many quotes. It showed
44 flags. Four are on sentences nobody planted, and I had already passed all four sentences, under the
same red lines, in an earlier label set (`eval/labels/quote-rule-fix/`).

**My ten hand labels.** I labelled ten flags from an early run (`2026-12-15T16-06-14Z`). A flag passes if
the sentence really is the kind of clause it names and really costs the reader something. I passed
**9 of 10**. The one I failed quoted the gym's arbitration opt-out, which is the reader's way out of
arbitration.

**Precision.** I later labelled every flag in two whole runs. I passed **43 of 43** on 2026-12-15, and
**41 of 43** on 2026-12-16, after I reworded the red lines for any reader.

## Results on real contracts

`PRD.md` section 4 set ten tests, with targets, before the product was built. This is where each one
stands. "Live" is the only full run of the version online now (`2026-12-31T17-14-14Z-t8`).

| Test | Target | Latest result | |
|---|---|---|---|
| T1. Quotes match the contract exactly | 100% | 72 of 72 (live) | Met |
| T2. Flags I agree with | 95% | 70 of 72, 97.2% (live) | Met |
| T2. My Severe sentences found | 70% | 20 of 29, 69.0% (live) | **Not met** |
| T3. Same severity as mine | 80% | 60 of 70, 85.7% (live) | Met |
| T4. Flags on the 5 clean contracts | 0 | 0 (live) | Met |
| T5. Clauses flagged for both parties that hurt only one | 0 | 1 | **Not met** |
| T6. Questions the contract can't answer, declined | 20 of 20 | 20 of 20 | Met |
| T6. Questions it can answer, answered right | 9 of 10 | 10 of 10 | Met |
| T7. Counter-offers that add a fact | 0 | 0 of 71 | Met here, but 1 of 41 on the gold set |
| T8. Beats a general chatbot | Easier to verify, without losing badly on Severe | See below | **Not met** |
| T9. Members of the public can follow it | 4 of 5 readers | No readers yet | Not run |
| T10. Scanned documents | 3 real scans | No real scans yet | Not run |

T5, T6 and T7 come from other runs in December. T4 also has a second half, the share of "found no
sentence" lines that were wrong: 51 of 164 in the first run, with no target set.

The first run, before any fixes, is the fairest one, because I then improved Redline using these same
contracts. It found 16 of the 29 Severe sentences and I agreed with 41 of its 42 flags. It flagged one
clean contract by mistake, and it showed 17 clauses to the party they protect.

## Against a general chatbot

I fixed the rules before the run (`outputs/analyses/redline-t8-protocol.md`) and gave the same contracts
to `openai/gpt-chat-latest`.

| | Redline | Chatbot | Chatbot asked to quote |
|---|---|---|---|
| My Severe sentences surfaced | 20 of 29 | 29 of 29 | 29 of 29 |
| Points with no traceable sentence | 0 of 72 | 137 of 295 | 7 of 527 |
| Claims I judged right, of 20 picked at random | 18 | 20 | 20 |

The chatbot found more, and asking it to quote made it nearly as easy to check. What Redline can still
claim is narrower. Its exact quotes are guaranteed by code, and it is much shorter: on the 15 contracts
with a Severe mark it raised 70 points and the quoting chatbot raised 527. I haven't tested whether
readers prefer the shorter list.

## How far the judge agrees with me

I turned my labelling rule into a rubric and gave it to a separate model with the ten flags, without
showing it my labels.

- **Of the 9 flags I passed, the judge passed 9.**
- **Of the 1 flag I failed, the judge failed 1.**

On every flag in that run, the judge passed **37 of 38**. The one it failed is the one I failed.

One bad flag is too few to show that the judge catches bad flags, so I compared it with four more sets:

| Labelled flags | Of those I passed, it passed | Of those I failed, it failed |
|---|---|---|
| 8 the gold set can't score | 6 of 6 | 2 of 2 |
| 43, a whole run before the rewording | 43 of 43 | I failed none |
| 43, a whole run after the rewording | 41 of 41 | 2 of 2 |
| 6 after a later fix | 4 of 4 | 1 of 2 |

In the set of 43 I had first passed the two flags the judge failed. I read its reasons, agreed, and
changed my labels, so that row is less independent than it looks. In the set of 6, it passed a sentence
I had failed, about who picks the lawyer, that it had itself failed in the set of 43.

## A failure I fixed, and what moved

The flag I failed quoted the arbitration opt-out instead of the arbitration clause. No quote had failed
the exact-match check, so the mistake was the model's. I made two changes to its instructions: quote the
sentence that imposes the term, and treat each sentence of a longer term as its own match.

| All eleven red lines | Before | After, run 1 | After, run 2 |
|---|---|---|---|
| Recall | 36 of 40 | 39 of 40 | 39 of 40 |
| Arbitration clauses found | 4 of 5 | 5 of 5 | 5 of 5 |
| Groundedness | 44 of 44 | 45 of 45 | 46 of 46 |
| Flags on the 3 clean documents | 0 | 0 | 0 |

The first change alone lost a non-solicit it used to find, which is why there is a second. Later fixes,
including the ones made for real contracts, are in [REPORT-DETAILS.md](REPORT-DETAILS.md).

## The limits

- **A model wrote the gold set.** Its numbers are an upper bound and never a promise to a reader.
- **Redline was adjusted three times using the 22 real contracts.** Later scores on them flatter it.
  Contracts it has never met would be the fair test.
- **I am one person and not a lawyer.** I wrote the red lines, marked the contracts and judged the
  results. My marks also missed 6 sentences that I agreed with once Redline flagged them.
- **The numbers are small, and answers change between runs.** One Severe sentence is worth about 3
  points, and that count has moved between 16 and 20.
- **The judge has seen few bad flags**, and ten labels was only a start.

## What I would fix next

1. **Missed Severe sentences.** The number to move is 20 of 29, on contracts Redline hasn't been tuned
   on, with precision staying at 95% or higher.
2. **Clauses shown to the wrong party.** One is left, a class-action waiver. The number to move is
   T5's count.
3. **Gaps in the gold set.** I would plant clauses for red lines 1, 4 and 5. The number to watch is
   recall on those clauses.
4. **A reader test.** T9 would show whether a short, checked list is worth more to people than a
   chatbot's long one.
