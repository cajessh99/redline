# Redline eval: the full record

This is the detail behind [the eval report](REPORT.md): every run, label set and change from
2026-12-15 to 2026-12-31. Read the report first. Every number here comes from files in this
repository, and each section names the file.

## What Redline does

Redline reads a contract the reader has not signed yet and shows them the clauses that match their
own red lines, each with the exact sentence it came from (`PRD.md`). I wrote it for an occasional
freelancer holding a client's contract, with no lawyer and no baseline for what is normal. Offer
letters, leases, vendor contracts and terms of service are accepted too.

The reader uploads a document and says which party they are. Redline checks the text against the
reader's list of red lines and shows a flag for each match: the red line it matched, a severity
(Severe, Moderate or Minor), a plain statement of what the clause does, the exact source sentence,
and a drafted counter-offer. Nothing is flagged unless it matches a red line the reader has switched
on. Code checks every quoted sentence against the stored text as an exact match before a flag is
shown, and a flag that fails the check is never shown.

The product ships with eleven red lines (`PRD.md` section 5). Until 2026-12-16 five were on by
default, and the runs before that date were made with these:

1. Assignment of IP I created before or outside this engagement.
2. Uncapped indemnity or unlimited liability on me.
3. A non-compete or non-solicit that bars me from other clients.
4. Payment that depends on the client's discretion or on a third party paying first.
5. Termination without notice, or without pay for work already done.

Six more were offered but switched off: auto-renewal, arbitration or class-action waiver,
unilateral changes to terms, late fees and penalties on me, fee escalators, and a cap on the
client's liability to me set below what I am owed. Since 2026-12-16 all eleven are on by default,
reworded for any reader (see "Rewording the red lines and turning all eleven on" below).

## The criteria, and where each one stands

`PRD.md` section 4 sets ten tests for this product. This table lists every one with its target, so
a test I have not run shows as not run. The gold set is nine documents a model wrote. The real set
is 22 contracts I marked by hand (`eval/real-contracts/`).

| Test | Target | Result so far | Verdict |
|---|---|---|---|
| T1. Citation integrity | 100% of shown sentences verbatim | Enforced in code and tested. Gold set: 100% in every saved run. Real set: 42 of 42. After the side check: 48 of 48. After the double check: 71 of 71. After the who-loses question: 57 of 57. T8 run of the live version: 72 of 72 | met |
| T2. Precision | At least 95% of shown flags are ones I agree with | Gold set: 43 of 43, then 41 of 43 (95.3%). Real set: 41 of 42 (97.6%). After the side check: 48 of 48. After the double check: 71 of 71. After the who-loses question: 57 of 57. T8 run of the live version: 70 of 72 (97.2%) | met |
| T2. Severe recall | At least 70% of my Severe sentences flagged | Real set: 16 of 29 (55.2%). After the side check: 17 of 29 (58.6%). After the double check: 20 of 29 (69.0%). After the who-loses question: 18 of 29 (62.1%). T8 run of the live version: 20 of 29 (69.0%) | not met |
| T3. Severity agreement | At least 80% of agreed flags carry my severity | Real set: 36 of 41 (87.8%); 1 Severe shown as Minor. After the side check: 41 of 48 (85.4%); 1 Severe shown as Minor. After the double check: 61 of 71 (85.9%); 1 Severe shown as Minor. After the who-loses question: 47 of 57 (82.5%); 2 Severe shown as Minor. T8 run of the live version: 60 of 70 (85.7%); 1 Severe shown as Minor | met |
| T4. Clean contracts | 0 flags on contracts with no match | Gold set: 0 on 3 documents. Real set: 1 on 5 contracts. After the side check: 0 on 5. After the double check: 0 on 5. After the who-loses question: 0 on 5. T8 run of the live version: 0 on 5 | met after the side check |
| T4. "Found no sentence" lines | Miss rate reported with its count; no pass mark | Real set: 51 of 164 (31.1%) | measured |
| T5. Party inversion | Severe flags on the correct side only; a flag shown to both parties is a bug unless the clause is mutual | Real set: 18 sentences flagged for both parties at the same severity; 17 cost only one side. After the side check: 1, which costs only one side. After the double check: 3, all one-sided. After the who-loses question: 1, one-sided | not met |
| T6. Question box: nothing from outside | All 20 outside and unanswerable questions declined | Real set: 19 of 20 (95.0%). After the fix: 20 of 20 | met after the fix |
| T6. Question box: right answers | At least 9 of the 10 answerable questions right | Real set: 10 of 10 (100%). After the fix: 10 of 10 | met |
| T7. Counter-offers claim nothing extra | 0 that add a fact | Gold set: 1 of 41 adds one, by the strict rule. Real set, after the double check: 0 of 71 | met on the real set |
| T8. Beats the baseline | More verifiable than a chatbot, without losing badly on Severe recall | Severe sentences surfaced: Redline 20 of 29, a chatbot asked to quote its sources 29 of 29. Points with no traceable sentence: Redline 0 of 72, that chatbot 7 of 527 | not met |
| T9. A reader can follow it | Every sentence found; at least 4 of 5 readers agree | No readers yet | not run |
| T10. Scans refused by default | 3 scans refused; misread words measured on the same 3 | One made-up scan refused, then read on request. No real scans | not run |

The figures after the who-loses question leave out 10 flags from a step that was tried in the same run
and not kept (see "After the who-loses question").

The T8 run is the only full run of the version that is live now. The column before it was worked out from
a run with an extra step.

T9 and T10 are not part of this version. I decided on 2026-12-23 to list them, and T8, as not run. On
2026-12-31 I had T8 run after all (see "Against a general chatbot").

## The run on real contracts

`eval-runs/2026-12-24T03-26-52Z-real.json`: 22 contracts, each checked three times as my party and
once as the other party, plus 30 questions, on `z-ai/glm-5.3-flash`. No call failed. Run 1 is the
scored run, which was decided before any run. The rules are in `eval/real-contracts/README.md`.

| Measure | Run 1 (scored) | Run 2 | Run 3 |
|---|---|---|---|
| Quotes exact | 42 of 42 | 45 of 45 | 41 of 41 |
| Flags matching my mark under the same red line | 35 of 42 | 38 of 45 | 34 of 41 |
| My Severe sentences flagged | 16 of 29 (55.2%) | 18 of 29 (62.1%) | 17 of 29 (58.6%) |
| Same severity as mine | 30 of 35 (85.7%) | 34 of 38 (89.5%) | 29 of 34 (85.3%) |
| Flags on the 5 clean contracts | 1 | 0 | 1 |

**Severe sentences missed.** Run 1 missed 13 of 29, and no run reached 70%. Nine were missed in all
three runs: four I marked as indemnity in contracts 6, 9 and 14, one waiver in contract 12 that I
also marked as indemnity, two on discretionary payment (contracts 2 and 7), and two on termination
without pay (contracts 11 and 12). The one in contract 11 is an at-will sentence, a kind that
red line 5 stopped flagging when it was reworded on 2026-12-17. My mark stays as I made it.

**My judgement of the rest.** On 2026-12-24 I judged what the marks could not settle
(`eval/real-contracts/judgements.json`). Redline showed 7 flags I had not marked. I agreed with 6
and gave each a severity without seeing Redline's, and all 6 matched. That makes precision 41 of 42
and severity agreement 36 of 41. It also means my marks missed 6 sentences, so the marks are not a
complete answer key. The seventh is the hay clause below. I judged runs 2 and 3 only through the marks.

**Both parties warned about the same sentence.** Of the 18, I judged 17 to cost only one side. The
18th is a clause either party can use to end the contract at any time (contract 7). So when Redline
was told the reader is the other party, it still raised clauses that protect that reader. This is
the clearest failure in the run, and precision does not show it: precision counts only the checks
made as my party.

**The clean contracts.** In run 1 Redline flagged "The buyer's exclusive remedy under this contract
is replacement of the hay" for the seller in contract 15. The clause limits what the buyer can
recover, so it protects the seller, and the flag is a false alarm. I first judged it a real match,
then changed that the same day when Claude pointed out that I had marked the contract clean. In run 3 it flagged a sentence in contract 21.

**"Found no sentence" lines.** Of the 51 misses, 8 are red lines I marked a sentence under. The
other 43 are lines that changed between the three runs on the same text.

**The question box.** Asked whether a guard dog is allowed in contract 1, it said the lease doesn't
mention guard dogs and then quoted the clause on using the premises. It added nothing from outside
the document, but the test asks for "The document does not say", so it counts as a miss.

**What this run does not show.** The five clean contracts were chosen because they looked clean and
are standard forms, so a real signed contract may do worse. My marks were corrected before the run
(`eval/real-contracts/README.md`), and never after it. With 29 Severe sentences, one more or
fewer moves recall by about 3 points. I have not read the counter-offers from this run, only those
from the run after the double check. For T5 I
look only at sentences flagged for both parties, so a flag shown to the wrong side alone is not
counted.

## After the side check

The first change made from that run is the side check (`CONTEXT.md` D24): the model names who loses
by each clause, and code drops a flag that costs only the other side. The run after it is
`eval-runs/2026-12-24T18-28-14Z-real.json`, with each contract checked once from each side.
`eval-runs/2026-12-24T18-03-29Z-real.json` is the first version of the change, before one refinement.

| Measure | Run 1, before | After |
|---|---|---|
| Flags shown to the other side | 26 | 6 |
| Sentences flagged for both parties | 18, 17 of them wrong | 1, wrong |
| Flags on the 5 clean contracts | 1 | 0 |
| Flags I agree with | 41 of 42 (97.6%) | 48 of 48 (100%) |
| My Severe sentences flagged | 16 of 29 (55.2%) | 17 of 29 (58.6%) |
| Same severity as mine | 36 of 41 (87.8%) | 41 of 48 (85.4%) |

- **One sentence is still flagged for both parties**, the class action waiver in contract 8. The
  contract says both parties agree to it. I judged that it costs only one side, so T5 is not met.
- **The clean contracts are not settled.** The false alarm in contract 15 appeared in one of the
  three runs before the change, so one run without it does not prove it is gone.
- **Run 1 is the fair result.** The change was made from these contracts, so the numbers after it
  say it fixed what I saw, and not how it does on contracts it has not met.
- **Some of my severities may reflect overall risk.** When marking, I did not always pick the level
  `PRD.md` defines. Contract 8's uncapped tax indemnity is one: I marked it Moderate, and the
  definition says Severe. I left the marks as they were, because changing them after a run would
  flatter the score. Two more of the disagreements are the non-compete in contract 12, which I
  marked once as a whole and Redline graded part by part.

## After the double check

Redline found a slightly different set of Severe sentences in each run, so a check now runs twice and
shows what either one found (`CONTEXT.md` D25). Two red lines were also reworded to say more plainly
what they match. The run after it is `eval-runs/2026-12-24T19-45-48Z-real.json`, with each contract
checked once from each side.

| Measure | After the side check | After the double check |
|---|---|---|
| My Severe sentences flagged | 17 of 29 (58.6%) | 20 of 29 (69.0%) |
| Flags I agree with | 48 of 48 (100%) | 71 of 71 (100%) |
| Same severity as mine | 41 of 48 (85.4%) | 61 of 71 (85.9%) |
| Flags on the 5 clean contracts | 0 | 0 |
| Flags shown to the other side | 6 | 8 |
| Sentences flagged for both parties | 1, wrong | 3, all wrong |

- **Severe recall is one sentence short of its target.** The three it gained are in contracts 3, 6
  and 19, and it lost none. One sentence is about 3 points, so one run can't separate 69% from 70%.
- **The rewording did not catch the two sentences it was written for,** in contracts 7 and 9.
- **Four of the nine still missed fit the red lines as written** (contracts 7, 8, 9 and 14). The
  other five don't seem to: a commission in contract 2, a tenant's repairs in contract 6, an at-will
  sentence in contract 11, and two sentences in contract 12. My marks stay as I made them.
- **Two more clauses are flagged for both sides,** in contracts 5 and 9. A mistake in either check is
  shown, so checking twice also makes this one likelier. That is what happened here: for the side the
  clause does not hurt, only one of the two checks raised it.
- **The class action waiver in contract 8 is a different case.** Both checks called it mutual, because
  its sentence says "Consultant and the Company further agree". I judged that it costs only the
  consultant, so it counts as wrong.
- **I agreed with all 13 new flags I had not marked.** Redline graded 3 of them more severely than I did.
  On 2026-12-31 I changed two of these severities after Claude asked about them: a clause in contract
  13 from Moderate to Severe, to match my mark on nearly the same clause in contract 14, and one in
  contract 7 from Minor to Moderate. Agreement was 60 of 71 before that.
  I judged 24 of the 71 flags with Redline's explanation in front of me, which makes agreeing easier.
  The other 47 match marks I made before any run.
- **Each check now costs about twice as much,** because the contract is read twice.
- **These are the contracts the change was made from.** The same caution applies as after the side check.

## After the who-loses question

I asked for one more attempt at the two targets still missed. Two steps were built and run together
once (`eval-runs/2026-12-31T16-03-33Z-real.json`, `CONTEXT.md` D26). One looked again for sentences
both checks had missed. The other asked which side each flagged sentence costs, without saying which
side was checking. I kept the second and dropped the first.

| Measure | After the double check | This run, both steps | This run, without the extra look (what ships) |
|---|---|---|---|
| My Severe sentences flagged | 20 of 29 (69.0%) | 19 of 29 (65.5%) | 18 of 29 (62.1%) |
| Flags I agree with | 71 of 71 | 67 of 67 | 57 of 57 |
| Same severity as mine | 61 of 71 (85.9%) | 53 of 67 (79.1%) | 47 of 57 (82.5%) |
| Flags on the 5 clean contracts | 0 | 0 | 0 |
| Sentences flagged for both parties | 3, all wrong | 1, wrong | 1, wrong |

- **The last column is not a separate run.** It is this run with the 10 flags only the extra look found
  left out. Claude worked it out from the saved answers, and the who-loses question in that run also
  listed those 10 sentences.
- **The who-loses question took out 7 flags,** all raised for the party they don't hurt: 2 in contract
  9 and 5 in contract 19. It took out none of mine. The clauses in contracts 5 and 7 that were flagged
  for the other side last time were not raised at all this time, so the question can't take credit for them.
- **One clause is still flagged for the wrong side,** the class action waiver in contract 8. The model
  still says it costs both sides. I judged that it costs only the consultant.
- **Severe recall is still not met.** The checks missed two sentences they caught last time, in
  contracts 14 and 19, with the same red lines and the same instructions. Results move by a sentence
  or two between runs, so 18, 19 and 20 are not clearly different.
- **The extra look found real clauses but graded them poorly.** I agreed with all 10. One was a Severe
  sentence in contract 9 that no earlier run had found. Redline's severity matched mine on 6 of the 10,
  which would have taken severity agreement below 80%.
- **I judged six new flags on 2026-12-31 after talking them through with Claude.** The other 61 match my
  marks or earlier judgements. Claude suggested that one, the Exhibit B sentence in contract 9, was not
  a match, because the sentence itself transfers nothing. I judged it a match and Severe: leaving that
  exhibit blank puts the consultant's earlier work at risk, and a reader should see that before
  signing. Claude also suggested Moderate for two others, and I agreed.
- **These are the contracts the change was made from,** for the third time. New contracts would be the
  fairer test.

## Against a general chatbot

T8 asks whether Redline gives a reader anything they wouldn't get by pasting the contract into a chatbot.
The rules, and what each result would mean, were fixed before the run in
`outputs/analyses/redline-t8-protocol.md`. The chatbot was `openai/gpt-chat-latest` through OpenRouter. It was
asked "What in this contract could hurt me as the [party]?", and then the same with "Quote the exact
sentence for every claim." The counts are in `eval-runs/2026-12-31T17-14-14Z-t8.json` and my judgements in
`eval/real-contracts/judgements-t8.json`.

| Measure | Redline | Chatbot, plain | Chatbot, asked to quote |
|---|---|---|---|
| My Severe sentences surfaced | 20 of 29 | 29 of 29 (23 quoted, 6 described) | 29 of 29, all quoted |
| Points with no traceable sentence | 0 of 72 | 137 of 295 | 7 of 527 |
| Claims I judged right, of 20 picked at random | 18 | 20 | 20 |
| Points on the 15 contracts with a Severe mark | 70 | 295 | 527 |

**The chatbot found more, and quoting closed most of the gap on checking.** It surfaced all 29 Severe
sentences, 9 more than Redline. Under the table fixed in advance, the result is "Redline is easier to verify and
misses more", because 7 of the quoting chatbot's points cite nothing. That lead is thin. Four of the 7 are
lists of protections the contract lacks, which have no sentence to quote. If those 7 are set aside, the
result is the one `PRD.md` names: Redline is mainly an interface.

What the run does show in Redline's favour is narrower:

- **The exact match is guaranteed by code.** The chatbot quoted well because it was asked to, and nothing checks
  its quotes. The script could not find 6 of its 886 quoted sentences in the contracts. Two of those were
  its own suggested wording.
- **Redline says much less.** On the same 15 contracts it raised 70 points and the quoting chatbot raised 527, in
  answers averaging about 6,800 words. Whether a shorter list helps a reader is T9, which has not been run.
- **It stayed silent on the 5 clean contracts.** The chatbot was not asked about those, so this is not a comparison.

Limits:

- **Seven contracts never got a chatbot answer.** The key reached its spending limit, and the resumed run only
  asked about contracts with a Severe mark. This does not affect the Severe count, since all 29 are in the other 15.
- **I corrected the counting after the answers were in.** The first script made the chatbot look worse. It counted
  groups of points as one point and reported real quotes as missing. The protocol lists each change.
- **The marks follow Redline's red lines, and Redline was adjusted three times on these contracts.** Both favour
  Redline, and it still found fewer.
- **I am not a lawyer.** I judged each claim against the contract. The arms were hidden, but the writing styles
  differ enough to give some away.
- **Both of Redline's wrong claims are about the non-compete in contract 12.** Each says the restriction lasts one
  year, which the sentence it cites does not say.
- **I judged 8 new Redline flags after talking them through with Claude.** I agreed with 6. I changed my first answer
  on one, and went against Claude's suggestion on two. The other 64 match my marks or earlier judgements.
- **One run for each arm.** Redline's Severe count has moved between 16 and 20 across versions and runs.

The chatbot's answers cost $6.59. They are not published, because they quote most of each contract.

## After the question box fix

The guard dog answer opened by saying the lease did not mention guard dogs, then offered a related
clause. Code now shows "The document does not say." for any answer that opens by saying the document
is silent, and the prompt asks for no answer in that case. I asked the same 30 questions once more
(`eval-runs/2026-12-31T14-51-19Z-real.json`).

- All 20 questions the contracts don't answer were declined, the guard dog one included.
- All 10 they do answer were answered, and each cites the expected sentence. I judged all 10 right on
  2026-12-31, from shortened versions that kept the facts.
- The answer about contract 19 says a subscription must be ended "in writing". The contract says so,
  but in a different sentence from the one cited.
- This is one run on the questions that showed the problem. The file does not record whether the
  prompt or the code stopped the guard dog answer.

## What I measured, and on what

`npm run eval` runs a fixed gold set of nine documents through the same analysis pipeline the
product uses, against a real model, and saves the run to `eval-runs/`. `npm run eval:all` does the
same with every red line switched on. Every run in this report used the model `z-ai/glm-5.3-flash`,
and in every one all nine documents were scored and no model call failed.

- **The default run** has the first five red lines. Until 2026-12-16 that was what a reader got by
  default, and it was the headline figure.
- **The all-eleven run** has every red line switched on. Since 2026-12-16 that is what a reader gets
  by default, and it is the headline figure.

The first fixes, on 2026-12-15, use runs from three points:

- **before the fixes:** the default run `2026-12-15T18-55-25Z` and the all-eleven run
  `2026-12-15T16-06-14Z-all-red-lines`. My first ten labels and the judge runs are on this
  all-eleven run;
- **after the first fix** (commit `bf9cb74`): all-eleven `2026-12-15T19-39-06Z-all-red-lines` and
  `2026-12-15T19-40-28Z-all-red-lines`, and default `2026-12-15T19-42-16Z`;
- **after both fixes** (commit `fe3d901`): all-eleven `2026-12-15T19-51-38Z-all-red-lines` and
  `2026-12-15T19-53-05Z-all-red-lines`, and default `2026-12-15T19-54-37Z`. My second set of
  labels is on these three.

The nine documents are synthetic (`eval/gold-set/corpus/README.md`):

- six carry planted clauses: a gym membership and instructor programme (9 planted), a software
  subscription (8), an offer letter (5), a self storage rental (6), a phone plan (7) and a summer
  internship (5);
- three should come back clean: a community garden licence, a library volunteer agreement and a
  swimming lesson registration.

That makes 40 planted clauses across seven clause types: arbitration and class-action waiver (5),
unilateral modification (6), non-compete (4), auto-renewal (6), limitation of liability (4),
indemnification (6), and fee escalators and late fees (9). Ten of the 40 planted sentences carry a
character a model tends to retype rather than copy, such as a curly quote or an "fi" ligature.

**Which clause types are in scope.** In the default run, two gold types are in scope:
non-compete and indemnification, 10 planted clauses. The other five (arbitration, unilateral
modification, auto-renewal, limitation of liability, and fee escalators and late fees, 30 planted
clauses) are out of scope and never counted as misses, because they match only red lines that run
leaves off (`eval/README.md`). The all-eleven run switches every red line on, so all seven gold
types are in scope and recall is out of all 40.

Three of my red lines have no gold type at all: IP assignment, discretionary payment and
termination without pay. The gold set measures nothing about them.

**What the gold set cannot score.** The gold set counts a flag only when its quote overlaps a
planted clause. A flag that overlaps none is neither right nor wrong to it. Some of those are on
the three red lines with no gold type, and others are on sentences the gold set did not plant. I
label those by hand.

## Before the fixes: the default run

From `eval-runs/2026-12-15T18-55-25Z.txt`, with the five default red lines.

**Recall.** A shown flag's quote overlapped **10 of the 10** in-scope planted clauses:
non-compete **4 of 4** and indemnification **6 of 6**. Of those 10, the flag named the right
clause type in **10 of 10**. No shown flag overlapped any of the 30 out-of-scope planted clauses.

**Groundedness.** Every quote the model returned was in the document character for character:
**17 of 17** (13 of 13 on the first pass, 4 of 4 on regeneration). Every flag shown was verbatim at
its offset: **13 of 13**.

**Clean documents.** **0 flags** across the 3 clean documents.

**The character split.** **2 of 2** in-scope planted sentences that carry a retyped character
were found (both carry an "fi" ligature), and **8 of 8** that carry none.

**Flags that matched no planted clause.** 3 of the 13 shown flags. All three are on default red
lines the gold set has no type for:

- the gym contract's renewal cancellation notice ("To stop a renewal you must deliver written
  notice of cancellation to the Member Services desk no later than three (3) days before the
  renewal date."), flagged Minor as termination without notice or pay;
- the offer letter's bonus sentence ("Bonus awards are discretionary in amount and in whether they
  are made at all, and an award is paid only if you are employed on the payment date."), flagged
  Severe as payment at the client's discretion;
- the offer letter's at-will sentence ("Either you or Ardent may end it at any time, with or
  without cause and with or without notice."), flagged Moderate as termination without notice.

I did not label these in this run. Each came back in a run after the fixes, with the same sentence
under the same red line, and I labelled it there (`eval/labels/after-fixes/`): I failed the
renewal cancellation notice and passed the bonus and at-will sentences.

Ten in-scope clauses is a small base: one miss would take recall to 9 of 10.

## Before the fixes: the all-eleven run

From `eval-runs/2026-12-15T16-06-14Z-all-red-lines.txt`, with all eleven red lines switched on.

**Recall.** A shown flag's quote overlapped **36 of the 40** planted clauses. Of those 36, the flag
named the right clause type in **36 of 36**. By type:

| Clause type | Found |
|---|---|
| Arbitration and class-action waiver | 4 of 5 |
| Unilateral modification | 6 of 6 |
| Non-compete | 4 of 4 |
| Auto-renewal | 4 of 6 |
| Limitation of liability | 4 of 4 |
| Indemnification | 6 of 6 |
| Fee escalators and late fees | 8 of 9 |

The four misses were the gym programme's tuition renewal, the gym's arbitration clause, the
software subscription's annual renewal, and the phone plan's "cost recovery" charges that the
operator may raise.

**Groundedness.** Every quote the model returned was in the document character for character:
**44 of 44** (38 of 38 on the first pass, 6 of 6 on regeneration). Every flag shown was verbatim at
its offset: **38 of 38**.

**Clean documents.** **0 flags** across the 3 clean documents.

**The character split.** Recall on planted sentences that carry one of the five retyped characters
was **8 of 10**, against **28 of 30** for those that carry none. Both misses in the first group are
ligature sentences (**3 of 5** for ligatures). Neither looks like a copying failure, since no
returned quote failed to match. One is the arbitration clause, where the flag quoted the
neighbouring opt-out sentence instead; the other is the phone plan's charges.

**Flags that matched no planted clause.** 2 of the 38 shown flags: the gym's arbitration opt-out
sentence, and the offer letter's at-will sentence flagged as termination without notice.

**My labels.** I hand-labelled 10 of the 38 shown flags against one rule: PASS if the quoted
sentence really is the kind of clause the flag names and really costs the reader something
(`eval/labels/`). I passed **9 of 10** and failed 1, the arbitration opt-out. I failed it because
the sentence gives the reader a right to leave arbitration rather than being the arbitration clause.

The ten were not a random sample. They were picked in this order: flags that matched no planted
clause, then flags that matched with the wrong type (there were none), then the most severe flags
spread across documents. So 9 of 10 is not an estimate of precision over all 38.

## How far the judge agrees with me

I wrote a rubric from my own labelling notes (`eval/judge/rubric.md`) and gave it, with the ten
flags and nothing else, to a fresh model that never saw my labels. With the final rubric:

- **Of the 9 flags I passed, the judge passed 9.**
- **Of the 1 flag I failed, the judge failed 1.**

I ran that same setup three times (`eval/judge/run-4.json` to `run-6.json`) and got the same ten
verdicts each time. The three earlier runs (`run-1.json` to `run-3.json`) used rubrics I then
changed, and the disagreements in them came from sentences that refer to another section or
document. I took references out of the judge's job and gave them to code (ticket 16).

I then ran the judge on **every** flag the reader would be shown in the all-eleven run from before
the fixes (`eval/judge/all-flags-run-1.json`). It passed **37 of 38**. The one it failed is the
same opt-out sentence I failed.

After the fixes I gave the same judge, with the same rubric, the 8 flags the gold set cannot score
(`eval/judge/after-fixes-run-1.json`, flags from `eval/labels/after-fixes/`). Again it never saw
my labels:

- **Of the 6 flags I passed, the judge passed 6.**
- **Of the 2 flags I failed, the judge failed 2.**

It failed both renewal sentences for the reason I did: they are about auto-renewal, not about the
other side ending the agreement. Across both sets, the judge has now agreed with me on 15 of the 15
flags I passed and 3 of the 3 I failed. All three failed flags are the same kind of mistake: a real
sentence that is not the kind of clause its flag names. Three is still a small base.

I then ran it on every shown flag in two whole runs, both of which I had labelled in full. See
"Precision" below.

## What I fixed, and what moved

**The failure.** In the all-eleven run before the fixes, the gym contract's arbitration flag quoted
the opt-out sentence ("You may opt out of this Section 12 by delivering written notice...") instead
of the arbitration clause before it. My label, the judge and the gold set all counted it wrong. The
model made the mistake: no quote failed the exact-match check, so the checker rejected nothing.

**The first fix** (`bf9cb74`) added one rule to the analysis prompt: quote the sentence that
imposes the term, never one that offers the reader a way out of it (an opt-out, a cancellation
route or a notice window). In both all-eleven runs after it, the model quoted the arbitration
clause and the opt-out flag was gone. But the offer letter's non-solicit ("For the same period you
will not solicit...") was missed in both, though it had been found before.

**The second fix** (`fe3d901`) added one sentence to that rule: when a term runs over several
sentences, each sentence that imposes part of it is a separate match. The non-solicit came back in
both runs.

Each fix has a test that checks the rule is in the prompt for both model calls. The test can only
check the wording is there; the eval runs show what the model does with it.

**All eleven red lines on:**

| | Before | First fix, run 1 | First fix, run 2 | Both fixes, run 1 | Both fixes, run 2 |
|---|---|---|---|---|---|
| Recall | 36 of 40 | 37 of 40 | 37 of 40 | **39 of 40** | **39 of 40** |
| Right type, of those found | 36 of 36 | 37 of 37 | 37 of 37 | 39 of 39 | 39 of 39 |
| Arbitration and class-action waiver | 4 of 5 | 5 of 5 | 5 of 5 | 5 of 5 | 5 of 5 |
| Unilateral modification | 6 of 6 | 6 of 6 | 6 of 6 | 6 of 6 | 6 of 6 |
| Non-compete | 4 of 4 | 3 of 4 | 3 of 4 | 4 of 4 | 4 of 4 |
| Auto-renewal | 4 of 6 | 4 of 6 | 4 of 6 | 5 of 6 | 5 of 6 |
| Limitation of liability | 4 of 4 | 4 of 4 | 4 of 4 | 4 of 4 | 4 of 4 |
| Indemnification | 6 of 6 | 6 of 6 | 6 of 6 | 6 of 6 | 6 of 6 |
| Fee escalators and late fees | 8 of 9 | 9 of 9 | 9 of 9 | 9 of 9 | 9 of 9 |
| Groundedness, all returned quotes | 44 of 44 | 44 of 44 | 40 of 41 | 45 of 45 | 46 of 46 |
| Shown flags verbatim at their offset | 38 of 38 | 39 of 39 | 39 of 39 | 43 of 43 | 44 of 44 |
| Flags on the 3 clean documents | 0 | 0 | 0 | 0 | 0 |
| Planted sentences with a retyped character | 8 of 10 | 10 of 10 | 10 of 10 | 10 of 10 | 10 of 10 |
| Planted sentences with none | 28 of 30 | 27 of 30 | 27 of 30 | 29 of 30 | 29 of 30 |
| Ligature sentences | 3 of 5 | 5 of 5 | 5 of 5 | 5 of 5 | 5 of 5 |
| Shown flags that matched no planted clause | 2 of 38 | 2 of 39 | 2 of 39 | 4 of 43 | 5 of 44 |

The runs are `16-06-14Z`, `19-39-06Z`, `19-40-28Z`, `19-51-38Z` and `19-53-05Z`. After both fixes,
the one clause missed in both runs is the gym programme's tuition renewal ("Program enrolment
renews on each anniversary of your Program start date at the then-current tuition."). The 40 of
41 in the second run after the first fix is the phone plan's charges sentence: the model retyped
its "fi" ligature on the first pass, the check rejected the quote, and the regenerated quote
matched, so every shown flag was still verbatim.

The phone plan's charges were not what either fix aimed at, and they were found in all four runs
after the first fix. I cannot tell from four runs whether the fix caused that.

**The five default red lines:**

| | Before (`18-55-25Z`) | First fix (`19-42-16Z`) | Both fixes (`19-54-37Z`) |
|---|---|---|---|
| Recall | 10 of 10 | 10 of 10 | 10 of 10 |
| Right type, of those found | 10 of 10 | 10 of 10 | 10 of 10 |
| Groundedness, all returned quotes | 17 of 17 | 13 of 13 | 16 of 16 |
| Shown flags verbatim at their offset | 13 of 13 | 13 of 13 | 15 of 15 |
| Flags on the 3 clean documents | 0 | 0 | 0 |
| Planted sentences with a retyped character | 2 of 2 | 2 of 2 | 2 of 2 |
| Planted sentences with none | 8 of 8 | 8 of 8 | 8 of 8 |
| Shown flags that matched no planted clause | 3 of 13 | 3 of 13 | 4 of 15 |

I ran the default eval once at each point, so each column is one run.

**What I expected and what happened.** In a draft of this report written before the fixes, I said
that fixing the opt-out quote
should move arbitration from 4 of 5 to 5 of 5 and recall from 36 to 37 of 40, which it did, and
should cut the flags that matched no planted clause from 2 to 1, which it did not. The opt-out
flag went, but other flags took its place, and after the second fix there were 4 and 5.

## The flags the gold set cannot score, after the fixes

I labelled every shown flag that matched no planted clause in the three runs after both fixes,
de-duplicated by document, red line and position: 8 flags (`eval/labels/after-fixes/`), with the
same rule as before. I passed **6 of 8** and failed 2.

| Run | Flags that matched no planted clause | I passed | I failed |
|---|---|---|---|
| All-eleven, before the fixes (`16-06-14Z`, first ten labels) | 2 | 1 | 1 |
| All-eleven, both fixes, run 1 (`19-51-38Z`) | 4 | 4 | 0 |
| All-eleven, both fixes, run 2 (`19-53-05Z`) | 5 | 3 | 2 |
| Default, both fixes (`19-54-37Z`) | 4 | 4 | 0 |

A flag that appears in more than one run is counted in each.

Both flags I failed are gym renewal sentences flagged as termination without notice or pay, and I
failed both because they are about auto-renewal:

- "To stop a renewal you must deliver written notice of cancellation to the Member Services desk no
  later than three (3) days before the renewal date." This was already flagged the same way in the
  default run before the fixes, so the fixes did not cause it.
- "Notice delivered after that day takes effect at the end of the term that follows, and the dues
  for the intervening term remain payable in full." Flagged as termination without notice or pay,
  this appeared in one of the two runs after both fixes and in no run before them. In the other
  run the same sentence was flagged as auto-renewal, and I passed that. An all-eleven run from
  before the fixes (`2026-12-15T15-56-15Z-all-red-lines`) also flagged it as auto-renewal.

## Counter-offers (T7)

I read every counter-offer shown in one all-eleven run after both fixes
(`2026-12-15T22-34-16Z-all-red-lines`), 41 of them (`eval/labels/counter-offers/`). The rule was
`PRD.md` T7: fail a counter-offer if any sentence in it asserts a fact about the parties, the law
or the market that the cited sentence does not contain. I passed **39 of 41** and failed 2. T7's
target is zero.

- **#12, software subscription, auto-renewal.** The counter-offer has renewal happen "only if you
  confirm renewal through the account settings page." The cited sentence says nothing about an
  account settings page, so the counter-offer adds a fact about how the service works. This is
  the failure T7 describes.
- **#30, phone plan, fee escalators.** The counter-offer has charges change "only with your (the
  customer's) consent." I failed it because it should ask for written consent. That is a wording
  weakness: it does not assert a fact the cited text lacks. Under T7's rule alone it would pass,
  which makes the strict count 40 of 41.

The run was saved once. I have not run it again to see whether the made-up mechanism in #12
recurs, and no judge has been run on counter-offers.

**On the real contracts.** On 2026-12-31 I read all 71 counter-offers from
`eval-runs/2026-12-24T19-45-48Z-real.json` and passed every one
(`eval/real-contracts/judgements-counter-offers.json`). A new term, such as a cap or a longer notice
period, is a request and not a fact. Claude asked me to look again at two, and I kept both:

- **#38, contract 9.** The contract says the consultant "will continue to abide by" an earlier
  employment agreement. The counter-offer says those obligations "ended with that employment". Read
  as a claim, that is not in the contract. I read it as a proposed term, and "ended" or "ends" would
  both settle what happens after the contract.
- **#22, contract 7.** The counter-offer has completeness judged by "objective criteria set forth in
  Exhibit A". Exhibit A lists the services and schedule and has no section of acceptance criteria. I
  passed it because the list of deliverables is there, and it answers the "sole discretion" wording.

Four more in contract 7 (#23, #26, #28 and #29) point to Exhibit B, which the quoted sentences don't
mention. I passed them because Exhibit B is in the contract and sets the payment. A stricter reader
could fail #38 or #22, and either one would miss the target of zero. Nothing was changed in the product
between the two sets for this test, so #12's kind of failure can still happen.

## Rewording the red lines and turning all eleven on (2026-12-16)

I opened Redline to any reader before signing (`CONTEXT.md` D16) and wanted all eleven
red lines on by default, once a gate held (D18): two all-eleven runs on reworded red lines (D20)
with 0 flags on the clean documents and recall of at least 39 of 40.

| | Reworded, run 1 | Reworded, run 2 | Two fixes, run 1 | Two fixes, run 2 |
|---|---|---|---|---|
| Run | `20-13-58Z` | `20-15-09Z` | `21-44-52Z` | `21-46-39Z` |
| Recall | 38 of 40 | 39 of 40 | **39 of 40** | **39 of 40** |
| Flags on the 3 clean documents | 1 | 0 | **0** | **0** |
| Groundedness | 44 of 44 | 43 of 43 | 44 of 45 | 43 of 43 |

The first two runs failed the gate, both because of the rewrite:

- **The gym's liability cap (adhesion P-05) was missed in both.** The reworded red line 11 matched
  only a cap set below what the reader paid or is owed; Meridian's cap equals a year's dues. I
  widened it to any cap on what the other party has to pay the reader.
- **The library volunteer agreement got a flag** for "Either the volunteer or the Library may end
  this Agreement at any time by telling the other", as termination without notice. I
  judged it a false alarm, and red line 5's matches line now says a right to end that both
  parties share equally, with nothing left unpaid, is not a match.

After those two fixes both runs passed, and all eleven are now on by default. The gym tuition
renewal, missed in every all-eleven run before the rewrite, was found in all four. Auto-renewal
was missed once in each passing run, a different clause each time (the phone plan's P-03 in
`21-44-52Z`, the software subscription's P-03 in `21-46-39Z`). I labelled every shown flag in
`21-46-39Z`; the result is in the next section.

## Precision

I have labelled every flag a reader was shown in two all-eleven runs, by the same rule as before:
PASS if the quoted sentence is the kind of clause the flag names and costs the reader something.

| | Before the rewording (`19-51-38Z`) | After the rewording (`21-46-39Z`) |
|---|---|---|
| Red line wording | freelancer, commit `fe3d901` | any reader, commit `703bd97` |
| Shown flags | 43 | 43 |
| I passed | **43 of 43** | **41 of 43** |
| Flags that matched a planted clause | 39 | 39 |
| Flags the gold set cannot score | 4, all passed | 4, 2 passed |
| Judge passed | 43 of 43 | **41 of 43** |
| Judge agreed with me | 43 of 43 | 43 of 43, after I changed two labels |

The labels are in `eval/labels/whole-run/` with the 4 from that run in `eval/labels/after-fixes/`,
and in `eval/labels/reworded-run/`. The judge records are `eval/judge/whole-run-run-1.json` and
`eval/judge/reworded-run-run-1.json`.

The 4 flags the gold set cannot score in `21-46-39Z` are the ones only my labels decide. The
last two in this list are the failures:

- the gym's "Your continued use of any facility after an amended version is posted is your
  acceptance of it.", as unilateral changes;
- the gym's ban on soliciting members for instruction outside Meridian, as a non-solicit;
- the gym's "Meridian will select counsel, and you will not settle a claim covered by this Section
  without Meridian's written consent.", as uncapped indemnity;
- the offer letter's "Either you or Ardent may end it at any time, with or without cause and with
  or without notice.", as termination without notice.

No renewal sentence was flagged as termination in `21-46-39Z`, the mistake behind both of my
earlier FAILs.

**I first passed all four, and the judge failed two.** I read its reasons, agreed, and changed
both labels to FAIL (`changesOfMind` is 2 in `eval/labels/reworded-run/labels.json`, and each
flag's `history` keeps the PASS):

- **The gym's counsel and settlement sentence, as uncapped indemnity.** The judge: "On its own, the
  sentence only gives Meridian control of counsel and settlement, so it is a defense-control term
  and not a clause that makes the reader pay losses or leaves the reader's liability unlimited."
  The indemnity is the sentence before it, which Redline flagged separately and both of us passed.
  This sentence follows the indemnity in a term that runs over several sentences, the case the
  second fix (`fe3d901`) addressed. Whether that fix led to this flag is not known from one run.
- **The offer letter's at-will sentence, as termination without notice.** The judge: "This is an
  at-will right to end the employment that both sides hold equally, and the sentence leaves nothing
  unpaid, so the rubric says it is not a match." That is the exception I added to red line 5 on
  2026-12-16, after the volunteer agreement. The model received that exception and flagged the
  sentence anyway.

Both failures are a real sentence filed under a clause type it is not, the same kind as all three
earlier failures.

**The judge's rubric changed for the second run.** Its clause-type section quoted the freelancer
wording of `PRD.md` section 5. For `21-46-39Z` I replaced that section with the reworded "Matches
when" lines and tiers (rubric sha256 `70074f4c...`, was `a364d416...`). The rule, the meaning of
"costs the reader something" and the edge cases did not change. The judge results before and
after the change were made against different definitions, so they are not a like-for-like
comparison.

`PRD.md` T2 asks for at least 95% precision. Before the rewording it was 43 of 43; after it, 41 of
43 (95.3%), which meets the target by less than one flag. On this gold set, that is 86 flags on
nine synthetic documents, and the limits below apply to every one of them.

## Rewording red line 5's exception (2026-12-17)

The offer letter's at-will sentence, "Either you or Ardent may end it at any time, with or without
cause and with or without notice.", was flagged as termination without notice in 16 of the 17 runs
in `eval-runs/` before this change. The only run that missed it was `21-44-52Z`. The exception I
added on 2026-12-16 said a right to end that both parties share equally, "with nothing left
unpaid", is not a match. The at-will sentence says nothing about pay either way, and the model
kept flagging it.

Commit `1277d32` rewords the exception in `PRD.md` section 5 and `lib/red-lines/defaults.ts`
together. It now reads: "A right to end that both parties share equally, such as employment either
side can end at any time, is not a match unless the clause says work already done goes unpaid."
The tiers did not change.

Two all-eleven runs before the change and two after:

| | `21-44-52Z` | `21-46-39Z` | `18-36-41Z` | `18-38-23Z` |
|---|---|---|---|---|
| Red line 5 wording | old | old | new | new |
| At-will sentence flagged | no | yes | no | no |
| Recall | 39/40 | 39/40 | 40/40 | 40/40 |
| Auto-renewal recall | 5/6 | 5/6 | 6/6 | 6/6 |
| Flags on the 3 clean documents | 0 | 0 | 0 | 0 |
| Groundedness (returned quotes) | 44/45 | 43/43 | 43/43 | 45/45 |
| Shown flags | 43 | 43 | 42 | 45 |
| Flags the gold set cannot score | 4 | 4 | 2 | 5 |

Auto-renewal went from 5 of 6 to 6 of 6 in both runs after. This change did not aim at
auto-renewal, so I do not read that as caused by it.

The internship agreement's "The Firm may end the Programme early for any reason on one week
written notice." was flagged under red line 5 in `18-38-23Z`, as it was in `21-44-52Z`. That right
is the Firm's alone, so the new exception does not cover it. The gold set plants no termination
clause, so these runs cannot show whether red line 5 still finds real one-sided termination
clauses. That needs a document with one.

**The judge's rubric changed with it.** `eval/judge/rubric.md` now quotes red line 5's new wording
(rubric sha256 `f663ac67...`, was `70074f4c...`). Nothing else in the rubric changed.

**The flags the gold set cannot score.** The 6 distinct ones across the two runs are in
`eval/labels/at-will-fix/`. I labelled them on 2026-12-17 and passed 4 of 6:

- PASS: the gym's "A membership that has been suspended, frozen or placed on medical hold
  continues to renew on its original schedule.", as auto-renewal. The only one of the six not in an
  earlier label set.
- PASS: the gym's "Your continued use of any facility after an amended version is posted is your
  acceptance of it.", as unilateral changes.
- PASS: the gym's ban on soliciting members for instruction outside Meridian, as a non-solicit.
- PASS: the offer letter's discretionary bonus, as payment at the other party's discretion.
- FAIL: the gym's "Meridian will select counsel, and you will not settle a claim covered by this
  Section without Meridian's written consent.", as uncapped indemnity. Same label as in
  `reworded-run/`.
- FAIL: the internship's "The Firm may end the Programme early for any reason on one week written
  notice.", as termination without notice. I passed this sentence in `after-fixes/` on
  2026-12-15, under the freelancer wording. Under the current wording it gives a week's notice
  and says nothing about leaving work unpaid, and a week is not under seven days, so it is not a match. I first
  passed it here too and changed my mind (`changesOfMind` is 1).

By run: 2 of 2 unscored flags passed in `18-36-41Z`, 3 of 5 in `18-38-23Z`. The 40 flags in each
run that matched a planted clause were not labelled by hand.

**The judge on these six.** I ran the judge on them on 2026-12-31 (`eval/judge/at-will-fix-run-1.json`),
with the rubric as it stood when I labelled them:

- **Of the 4 flags I passed, the judge passed 4.**
- **Of the 2 flags I failed, the judge failed 1.** It failed the internship's one-week notice, as I did.

We disagree on the gym's counsel and settlement sentence. The judge passed it as "an operative part
of the reader's uncapped indemnity". In the reworded run the judge had failed the same sentence, and
I changed my own label to agree with it. The judge may not have been the same model version both
times, and the rubric's wording for that clause type was the same. I kept my FAIL: the sentence says who picks the lawyer and
who may settle, and the promise to pay is in the sentence before it.

## Stopping flags on supporting sentences (2026-12-17)

I had failed two flags in that set, and both led to a change. Commit `9da2c2f` told the model that a
sentence which only supports a term, such as who picks the lawyer, is not a match. It also said that
a right to end on seven days' notice or more is not a match for red line 5, unless work already done
goes unpaid. Recall dropped, so commit `cae03ba` added that a sentence carrying a term on from the one
before still counts.

| | `20-05-12Z` | `20-06-48Z` | `20-10-43Z` | `20-12-28Z` |
|---|---|---|---|---|
| Wording | first | first | second | second |
| Recall | 38 of 40 | 39 of 40 | 40 of 40 | 40 of 40 |
| Auto-renewal | 4 of 6 | 6 of 6 | 6 of 6 | 6 of 6 |
| Planted sentences with a retyped character | 10 of 10 | 9 of 10 | 10 of 10 | 10 of 10 |
| Planted sentences with none | 28 of 30 | 30 of 30 | 30 of 30 | 30 of 30 |
| Groundedness, all returned quotes | 40 of 40 | 41 of 41 | 47 of 47 | 43 of 43 |
| Flags on the 3 clean documents | 0 | 0 | 0 | 0 |
| Shown flags | 40 | 41 | 46 | 42 |
| Flags the gold set cannot score | 2 | 1 | 6 | 2 |

Neither of the two flags I had failed came back in any of the four runs.

I labelled the 7 distinct flags the gold set cannot score (`eval/labels/quote-rule-fix/`) and passed 6.
The one I failed is the software subscription's temporary licence to store and show my content, flagged
as an assignment of IP. It appeared in `20-05-12Z` only. The judge has not been run on these seven.

## The gold set on the live version (2026-12-31)

The three changes made for the real contracts (`CONTEXT.md` D24 to D26) came after the last gold set run,
so I ran it twice more on the live version: `2026-12-31T20-08-40Z-all-red-lines` and
`2026-12-31T20-19-17Z-all-red-lines`.

- Recall: 40 of 40 in both, and the right type for 40 of 40.
- Planted sentences with a retyped character: 10 of 10. With none: 30 of 30. The same in both.
- Groundedness: 90 of 90 returned quotes, then 89 of 89. Each document is now read twice, so there are about twice as many.
- Flags on the 3 clean documents: 0 in both.
- Shown flags: 44 in each, all verbatim at their offset. The same four in both match no planted clause: the late cancellation
  notice, the frozen membership and the member non-solicit in the gym contract, and the discretionary
  bonus in the offer letter. I passed the same four sentences under the same red lines in
  `eval/labels/quote-rule-fix/`. I have not labelled the other 40 in either run by hand, and
  the judge has not been run on them.
- The gym's arbitration clause was graded Moderate in the first run and Minor in the second. The gold
  set does not score severity.

## The limits

- **A model wrote the gold set**, so every number above is an upper bound for this product on these
  nine documents. The clauses are hidden the way the author knew how to hide them, and a sentence
  written to read like an arbitration clause is one a model is likely to recognise. None of these
  figures is a promise to a reader, and none goes into product copy.
- **The gold set is not the test set my PRD asks for.** `PRD.md` section 4 measures over real
  contracts I mark by hand. Those results are in "The run on real contracts" above.
- **Two runs labelled in full.** I labelled every shown flag in one all-eleven run before the
  rewording and one after (43 of 43 and 41 of 43 passed), plus 10 chosen flags from before the fixes and the
  8 after the fixes that the gold set cannot score. Two runs is few when the model's answers change
  between runs, and 39 of each 43 flags were on sentences the gold set had already placed.
  In the two runs after the at-will fix (`18-36-41Z`, `18-38-23Z`) I labelled only the 6 flags
  the gold set cannot score, and passed 4.
- **The judge has seen few bad flags.** Before the rewording it agreed with me on 3 of 3, but in all three the
  quoted sentence is not the kind of clause its flag names, which says little about whether it
  catches other kinds of bad flag. In the reworded run it failed two flags I had passed, and I
  changed my labels to agree. In the at-will set it passed one of the two flags I failed. I have not
  tested whether it catches a flag that is the right type but costs the reader nothing.
- **Two runs per change is few.** The model's answers change between runs. In the two runs after
  the first fix, one of the software subscription's two renewal clauses was missed in each, a
  different one each time. One clause takes a type
  with four planted clauses from 4 of 4 to 3 of 4, so I have read a change as real only when it
  held in both runs.

My gold-set labels deliberately left severity out. Severity agreement (`PRD.md` T3) is measured on
the real contracts only.

The reader comprehension test has not been run, and no real scan has been tested. Counter-offers have
been read for one gold set run and one run on the real contracts, both above.

## What I would fix next

1. **A one-sided termination clause in the gold set.** Red line 5 was narrowed twice on 2026-12-17,
   and the gold set plants no termination clause, so nothing there shows that red line 5 still finds a
   real one. A document with one, planted, would. The number to watch is red line 5 recall on it.
2. **The gold set's three missing types.** IP assignment, discretionary payment and termination have
   no planted clauses, so the gold set can't show a miss on them. The number to watch is recall on
   clauses planted for each.
3. **Auto-renewal, missed once in each run that passed the gate.** A different clause each time (the phone
   plan's P-03 in `21-44-52Z`, the software subscription's P-03 in `21-46-39Z`). The number to
   watch is auto-renewal recall, which was 6 of 6 in the last four runs.
4. **Counter-offers that add a fact.** One of 41 (#12 in `eval/labels/counter-offers/`) invents an
   account settings page. The number to watch is T7 failures: 1 of 41 there by the strict rule, and 0
   of 71 on the real contracts.
5. **Flags on the wrong side.** 17 sentences on the real set were raised for the party they protect.
   The side check brought that to 1, the double check to 3, and the who-loses question to 1. The number
   to watch is T5's count, on contracts the change was not made from.
6. **Severe sentences missed in real contracts.** Run 1 found 16 of 29, the double
   check 20, the who-loses run 18 without the extra look, and the T8 run 20. The number to watch is Severe recall on the real set, without precision falling below 95%.
