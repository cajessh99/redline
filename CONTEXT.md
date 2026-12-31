# Redline brief: decisions in progress

Started 2026-11-13 during a grilling session for the PRD. Each decision below was made by the
product owner, not inferred. Vocabulary lives in `GLOSSARY.md`. Hard-to-reverse decisions with
real alternatives get an ADR under `docs/adr/`.

Sources read before the session: `research/summary.md`, `research/clause-types.md`,
`CLAUDE.md`, `docs/adr/0001-every-flag-cites-its-source.md`.

The brief written from these decisions is `PRD.md` (2026-11-13). Where the two disagree, the
PRD is the one to fix, and this file records why the decision was made.

## Decisions

### D1. The primary reader is an occasional freelancer holding a client's contract they have not signed yet (2026-11-13, tightened same day)
**Superseded 2026-12-16 by D16.** Kept for the reasoning.
Chosen over renters holding a lease, who have the only first-person dollar loss and the only
regulator complaint data in the research. Reason: a drafted counter-offer and an editable list
of red lines presuppose a reader who can push back before signing. A renter facing a standard
lease mostly cannot, so two of the five settled capabilities would be decoration for them.
Given up: the segment with proven loss. The brief states this openly rather than claiming the
evidence supports the choice.

Tightened later the same day after a competitor check (see `research/competitors-addendum.md`).
The first wording included small-business owners. Removed because the small-business owner on the
paying side, uploading a vendor or supplier contract, is already served free by Rocket Lawyer's
Rocket Copilot Contract Review and LegalZoom's Doc Assist, and the research found no pain
evidence for that slice. Small-business owners now sit in the same tier as employees and renters:
accepted, not designed for.
Consequence for the brief: the differentiator is not the audience. It is the trust mechanics
(D4, D7, D8, D9 and ADR-0001). The brief names Rocket Copilot Contract Review and the general
chatbot as the free incumbents and states that Redline wins on verifiability or not at all.
Given up: the word "business" in the pitch and the easier-to-reach buyer.

### D2. Redline does not serve consumers holding a membership, subscription, or terms of service (2026-11-13)
**Retired.** Terms of service were accepted by D12 (2026-12-04), memberships and subscriptions by D17
(2026-12-16).
Named in the brief as the segment not served. Terms of service leave the accepted document
types. Employees with offer letters and renters with leases stay accepted and get the same
analysis, but every default (starter red lines, counter-offer tone, severity examples) is
written for the primary reader, and the brief says so.
Reason: these documents are take-it-or-leave-it. A counter-offer to a gym is a joke, and the
harm the research found there (missed notice windows) is solved by a reminder, not a summary.
Given up: the segment with the loudest pain and the only regulator complaint data. The top-ranked
clause type in the research (auto-renewal) becomes a secondary concern.
Follow-up, done 2026-11-13 at the owner's request: `CLAUDE.md` line 3 no longer lists "terms of
service" and now names the four accepted document types.

### D3. Within the primary segment, the words are written for the occasional freelancer (2026-11-13)
**Superseded 2026-12-16 by D16.**
Someone who signs two or three client contracts a year, does not know what is normal, and needs
the plain English explanation. The veteran who signs twenty and has their own templates is
welcome but not who the defaults, examples, or tone are for.
Given up: the reader most likely to pay and return. The veteran is already served well enough by
pasting the contract into a chatbot.

### D4. The red lines are the whole rulebook (2026-11-13)
Nothing is flagged unless it matches a red line on the reader's list. There is no separate
model-driven danger analysis underneath. Redline's own opinion of what is dangerous lives in the
default red-line list it ships, which the reader can read and edit.
Rejected: a baseline danger analysis with red lines raising severity on top. It would catch what
the occasional freelancer did not think to list, at the cost of flags nobody can trace to a
stated rule.
Given up: the product never surprises the reader with a danger not on a list they can see. If a
red line is deleted, the risk it covered is not flagged. The brief says this plainly.

### D5. Severity has three tiers, defined by what the reader cannot get back (2026-11-13)
- Severe: the clause takes something unrecoverable. Examples: ownership of work made before the
  engagement, unlimited liability, the right to work for other clients, payment for work already
  delivered.
- Moderate: a bounded cost in money or time. Examples: payment later than 30 days, termination
  without notice, a one-sided liability cap.
- Minor: friction the reader can live with. Examples: venue, a short notice period.
No numeric score, because a number implies precision the model does not have.
Rejected as axes: likelihood (needs knowledge of the client, not in the document) and departure
from normal (a claim about other contracts, which the trust rules forbid).
Given up: "this is standard, relax." It is the sentence the occasional freelancer most wants and
the product cannot say it.

### D6. The default red-line list has five entries; six more are offered but off (2026-11-13)
**Replaced 2026-12-16 by D18**, which turns all eleven on once its gate holds.
Default on, the five that take something unrecoverable from a freelancer:
1. Assignment of IP created before or outside the engagement.
2. Uncapped indemnity or unlimited liability on the reader.
3. A non-compete or non-solicit that bars work for other clients.
4. Payment that depends on the client's discretion or on a third party paying first.
5. Termination without notice, or without pay for work already done.
Offered, default off: auto-renewal, arbitration or class waiver, unilateral changes to terms,
late fees, fee escalators, one-sided liability caps.
Given up: default coverage of the research's top-ranked clause type, auto-renewal. For a client
contract an auto-renewing retainer is an inconvenience; for a gym it is the whole problem, and
D2 chose not to serve the gym.

### D7. Redline refuses false alarms and accepts that this means some misses (2026-11-13)
When the model is unsure whether a clause matches a red line, the flag is dropped, not shown with
a hedge. Every flag that appears must be correct. The purpose is "what Redline shows you, you can
believe," not "catch everything." A false alarm breaks that promise once and the reader stops
checking real flags. A miss leaves the promise intact, because Redline only promised to check the
document against the red lines and show what it could prove.
Brief sentence: Redline shows only what it can prove. A receipt means no red line matched, not
that the document is safe.
Given up: the right to say "you are safe." A reader can be hurt by a clause Redline did not flag,
and the product accepts that.

### D8. Uncertainty never reaches the reader as language (2026-11-13)
A flag is either shown in plain declarative language or not shown at all. The flag says what the
clause does ("this clause gives the client ownership of code you wrote before the engagement"),
never what to feel about it. The evidence is the source sentence, the judgment is the severity
tier, and nothing in between carries a "might."
Rejected: a separate "check this yourself" bucket for weak matches. It is hedging moved into
layout, and every weak flag would end up there to avoid a decision.
Given up: maybe-flags, entirely. Follows from D7.

### D9. A document with few or no matches produces a receipt, one line per red line (2026-11-13)
For each red line on the reader's list, the result shows one of three things: the flag; the
sentence in the document that addresses the topic; or the plain statement "the document does not
mention this." All three are checkable against the stored text. Silence on a topic is reported as
a fact, not a flag, because ADR-0001 says omissions need a quotable anchor.
Rejected: an empty "no issues" page (reads as failure) and padding with Minor flags (a tool that
always finds something stops being believed).
Given up: the busy page. Some readers will feel they got nothing.

### D10. The reader picks which party they are; Redline never infers it (2026-11-13)
Blind spot raised during the session: nothing in CLAUDE.md, ADR-0001, or the research asks who
the reader is in the document. "Contractor shall indemnify Client" is Severe for the contractor
and nothing for the client. Freelancers subcontract, and small-business owners (accepted, not
designed for) upload contracts as the paying side as often as the paid side. Get the party wrong and every flag inverts, with a
perfect citation under each one.
Before analysis, Redline shows the party names it found in the document and the reader picks
theirs. If no names are found, the reader types their role. Every flag, counter-offer, and
answer is from that party's side.
Rejected: inferring the party from the text; assuming the reader is always the weaker party.
Given up: one click of friction on every upload.

### D11. Redline has a landing page that leads to sign-up (2026-11-19)
**Changed 2026-12-16 by D19:** the main action now leads to a check, not to sign-up.
Added by the owner after the brief was written, for two reasons. A visitor needs to know what
Redline does and does not take before creating an account: without that, someone holding a
scanned document or terms of service signs up for nothing. And T9 needs five readers matching the
primary reader, who need somewhere public to be sent.
The page says what Redline does, the accepted document types, what it refuses, that every flag
shows its source sentence, and that Redline is not legal advice. It claims nothing the brief does
not support: no testimonials, counts, accuracy figures, or pricing. A signed-in reader skips it
and lands on the library, which carries the upload action. Page views are measured with Vercel's
built-in, cookieless analytics only, on the landing page.
Rejected: a pricing test on the page (research/summary.md suggests one; payments are out of
scope); third-party analytics and cookies.
Given up: the first version having no public surface at all, and a small amount of scope.

### D12. Terms of service are accepted and checked only against the reader's red lines (2026-12-04)
Changes D2 for terms of service; memberships and subscriptions stay as D2 left them. Decided by
the owner after the skeptical-reader test (`FINDINGS.md` finding 1): the landing page said
Redline "won't read" terms of service, but the spec never built a refusal (Redline does not
detect the document type), so terms of service were analysed and saved anyway. The owner chose
to make the product statement match what it does instead of adding a document-type check.
Terms of service are now an accepted document type. They get the same analysis as every other
document: only the red lines the reader has switched on are checked. Every place a reader starts
or finishes a check says so in one sentence (PRD section 3, item 10), so no one reads a receipt
as a review of the whole document.
Rejected: a code check that refuses text headed "Terms of Service" (catches only labelled
documents, and the copy would still overclaim); a model classifier that refuses non-accepted
types (a model call per check, and it can refuse a real contract).
Given up: the D2 reasoning that a counter-offer to a take-it-or-leave-it document has no one to
receive it. Counter-offers are still drafted for terms of service (QUESTIONS.md Q11).

### D13. The receipt reports what Redline found, not what the document lacks (2026-12-05)
Raised by the PRD review panel (blocker 1) and confirmed by re-running FINDINGS S1: the same
text, party and red lines produced "the document does not mention this" in one run and a quoted
sentence in two others. ADR-0001 lets code verify a quoted sentence. It cannot verify an absence,
so "does not mention" was the one claim on the page that rested on the model alone (Q4).
The receipt line now reads "Redline found no sentence about this." It states a fact about
Redline's search, which is always true of the run that produced it. T4 is split into an automated
half (zero flags on the no-match set) and a manual spot-check that reports a miss rate.
Rejected: a code keyword pass that overrides "nothing found" (a second rulebook the reader cannot
see, D4, and a keyword hit in an unrelated sentence adds a new false-alarm path, against D7).
Given up: the stronger-sounding line, and a zero-tolerance T4. Revisit if the manual miss rate
is high or run-to-run changes are common.

### D14. Every result carries next steps and a list of red lines that were off (2026-12-05)
Raised by the PRD review panel (blocker 4): six of seven reviewers said a result with no flags
reads as "safe", and the reader, who has no baseline, is left with nothing to do. The result page
now ends with "What to do next": read the whole contract, ask for a flagged sentence to change
when there are flags, and see a lawyer or free legal clinic for anything that affects money, work
or rights. It says Redline reads with an AI model and can miss a sentence, and that Redline can't
tell the reader whether to sign. It also lists the product's offered red lines that this run did
not check, with a link to the red lines page, so the reader sees what the check left out and can
switch it on. The list comes from the reader's own switch-off state, so it adds no hidden rulebook (D4).
Rejected: naming topics outside the red-line list (arbitration, auto-renewal as "never checked"
when they are off is fine; topics Redline has no red line for would be a second rulebook, D4), and
any line about what is normal (D5).
Given up: a shorter result page.

### D15. A scanned PDF is refused first, then the reader can choose to read it (2026-12-05)
Changes the PRD section 7 no-OCR line. Decided by the owner after the review panel (scanned PDFs
were conflict 5: keep the refusal, improve the message). A scan or phone photo is a common way a
contract arrives, and a refusal with no way forward loses the reader.
The refusal and its reasons still come first. Under it, "Read it anyway" runs `tesseract.js` in
the browser: pages are drawn and recognised on the reader's computer and the file is never
uploaded. The text goes to the same preview step as any other, with a notice that it was read
from images and can contain misread words, and the check stays locked until the reader ticks that
they compared it with their pages. A limit of 30 pages applies. ADR-0001 still holds for what it
proves: a quote is verified against the recognised text, not against the page, so the notice says
a quote is not proof the page says the same.
Rejected: OCR on by default (the reader would not know the text was recognised); hiding the
refusal; a confidence percentage (D8, and it would imply precision recognition does not have).
Given up: "scans are rejected" as a clean, simple promise, and one dependency (`tesseract.js`,
Q2/Q13).
Amended 2026-12-17 by the owner: a scan whose pages are read with low confidence is refused as too
unclear instead of being shown. Any page below 85 (tesseract's own 0 to 100 score) refuses the
file; a clear typed scan reads at about 95. The score is never shown (`lib/intake/ocr-copy.ts`).
Clarified 2026-12-18 (PR #13 review): pages with no words are left out of that check, and so are
pages under 20 words (a signature page) unless no page reaches 20, because a near-empty page reads
with low confidence even in a clear scan.
Follow-up 2026-12-16: `CLAUDE.md` still listed OCR as excluded, which conflicted with this
decision. The owner chose D15: `CLAUDE.md` now says recognition runs only when the reader asks, and
tesseract's files are to be served from the app rather than a public CDN (Q13 A).

### D16. Redline is for anyone holding a contract they have not signed yet (2026-12-16)
Replaces D1 and D3 as the reader the product is written for. Decided by the owner: Redline is a
public service, and anyone can use it to check a contract against the red lines they choose. The
occasional freelancer is one such reader, no longer the one every default is tuned for. There is
no "accepted, not designed for" tier any more.
The moment stays the same: before signing, while seeing a sentence can still change something.
Signed documents are not refused (Redline does not detect them), but nothing is designed for them.
Rejected: "anyone, signed or not" (it makes notice-window reminders the obvious next step, which
PRD section 7 excludes); keeping the freelancer as primary and widening only the copy.
Given up: defaults, examples and tone tuned for one reader. The D1 argument that counter-offers
and red lines fit a reader who can negotiate still holds for some readers and not others (Q11).
Note: this moves the product toward the research, which found the clearest losses in leases and
memberships (`research/summary.md`), and away from the freelancer, for whom it found none.

### D17. Memberships and subscriptions are accepted (2026-12-16)
Finishes what D12 started and retires D2. Every document type gets the same analysis against the
reader's red lines. Counter-offers are still drafted for take-it-or-leave-it documents (Q11 A):
the reader can use the wording to ask, or to decide to walk away before signing.
Given up: the last named "not served" segment, and the D2 claim that a counter-offer to a gym has no
one to receive it.

### D18. The reader picks the red lines for every check, and all eleven start on once a gate holds (2026-12-16)
Replaces D6. The check page shows every red line with a switch before the check runs. A reader
without an account starts from the product's defaults. A signed-in reader starts from their saved
list, and a change made on the check page applies to that check only; the saved list changes only
on the red lines page. The red lines a check used are stored with its result, as today.
All eleven product red lines start on. Reason, from the owner: a member of the public does not
know which of the eleven to switch on, and a red line left off is a risk Redline never mentions.
PRD section 6 already named "the reader who did not know to list something" as the cost of D4;
for a public reader that is nearly everyone.
**The gate.** The five stay the only ones on until (1) the neutral rewrite in D20 has shipped, and
(2) two all-eleven eval runs on the rewritten red lines give 0 flags on the clean documents and
recall of at least 39 of 40. Evidence before the rewrite: 43 of 43 shown flags passed by the owner in
`2026-12-15T19-51-38Z-all-red-lines`, 0 flags on clean documents in every all-eleven run, recall
39 of 40 in both runs after the quote fixes, 39 of 41 counter-offers passed.
**Gate held 2026-12-16** on the third and fourth runs (`21-44-52Z`, `21-46-39Z`: recall 39 of 40,
0 clean-document flags in both), after two fixes the owner chose when the first two failed: red
line 11 widened to any cap on the other party's liability, and red line 5 told that a right to
end shared equally is not a match. All eleven are now on by default (`eval/REPORT.md`).
Rejected: keeping five on (the reader would have to know what arbitration or an escalator costs
them to think of switching it on); no red lines on until the reader picks (a step before every
first check).
Given up: shorter results, and some precision. More red lines on means more chances to file a
sentence under the wrong one: both flags the owner failed after the quote fixes were renewal
sentences filed as "termination without pay", which can only happen with both switched on. The
default eval run stops being what a reader gets, and the all-eleven run becomes the headline.

### D19. A check needs no account (2026-12-16)
Resolves Q3 as option B and changes D11. The landing page's main action goes to the check page.
An account is asked for only to save a document to the library or to keep an edited red-line
list. A signed-in reader still lands on the library.
Given up: the landing page as a sign-up funnel. Nothing is charged, so nothing is lost by it.

### D20. Red lines are worded for any reader, and each says what it matches (2026-12-16)
Resolves Q6 (option A) and Q8 (option B). The eleven red lines in PRD section 5 and
`lib/red-lines/defaults.ts` say "the other party" where they said "the client", and drop the
freelance-only words ("engagement", "portfolio", "invoice" where it means only a freelancer's
invoice). Each red line has one sentence saying what a clause has to do to match. That sentence is
what the model receives as "What matches"; the PRD reasoning ("No research data.", the FTC figure)
stays in the PRD and out of the prompt. Tier sentences say "is barred from" where they said "may
not". The tiers each red line states are unchanged: rewording is not a change of the owner's
severity judgment.
Saved lists are not migrated. A reader who signed up before the rewrite keeps the old wording and
on/off state until they choose "Restore defaults" on the red lines page.
Given up: word-for-word PRD text in the prompt for the six offered red lines.

### D21. The test set spans the accepted types (2026-12-16)
Follows from D16. PRD section 4's twenty real contracts are mixed: at least four each of client
contracts, leases, employment offers, and memberships or terms of service, with at least five that
match no red line. T9's five readers are members of the public who each hold one of those types.
The gold set under `eval/` is unchanged; it already mixes types.

### D22. This version is finished as a portfolio piece; the hand-marked tests are not run (2026-12-19)
Overrides the test set in D21 for this version. The owner decided Redline is a portfolio example
and is finished as it stands. The twenty hand-marked real contracts will not be collected, so PRD
section 4's T2 to T10 are not run in this version. What stands as the evidence: T1 enforced and
tested in code, the automated suite, the gold-set eval under `eval/` with the owner's pass or fail
labels on every shown flag in two full runs and on all 41 counter-offers in one run
(`eval/labels/`), the skeptical-reader test in
`FINDINGS.md`, and the owner's functional check of a few real contracts on production on
2026-12-18 (not scored). The tests stay written in the PRD as the plan for any public release.
No accuracy claim is made in product copy, which was already the rule until those tests run.

### D23. The hand-marked test set was collected and run after all (2026-12-24)
Overrides D22 where it says the twenty contracts will not be collected. The owner marked 22 real
contracts, and T1 to T6 were run on them once under scoring rules fixed beforehand. The owner chose
to list T8, T9 and T10 as not run. Results, including the targets missed, are in `eval/REPORT.md`.
No accuracy claim is made in product copy.

### D24. Code drops a flag that costs only the other side (2026-12-24)
The first run on real contracts (D23) showed 17 clauses to a party they do not hurt. The prompt
already said to flag only clauses against the reader, and nothing checked it. The model now names
the two sides and who loses by each match, and code drops a match that costs only the other side.
A clause that costs both sides is kept. The reader still picks their party, and Redline never
infers it (D10): the model only says what the document calls that party.
In 2 of 44 checks the model took the other side for the reader's party. Code now looks for that in
the names it gives, and asks the whole question once more when the sides look swapped.
Given up: a real flag is lost if the model names the wrong loser. Not chosen: a second model call
to check each flag (slower and dearer), or rewording the prompt alone (still unchecked).

### D25. Each contract is checked twice and the results are merged (2026-12-24)
On the real contracts (D23), five of the twelve Severe sentences the latest run missed had been
caught in at least one other run. The model finds a slightly different set each time. A check now
runs the whole analysis twice, side by side, and shows a clause when either one found it. If both
did, the first one's wording and severity are used. If either fails, the whole check fails.
Two red lines also say more plainly what they match: responsibility for injuries or for someone
else breaking the agreement (red line 2), and the other party deciding whether the work is good
enough (red line 4). Readers who already have a saved list keep their old wording.
Given up: twice the model cost, and a false alarm from either check is shown. Not chosen: widening
the rules to repairs, commission and shared at-will endings, which D7 argues against.

### D26. After two checks, ask neutrally which side each flag costs (2026-12-31)
After D25, 3 clauses on the real contracts were still flagged for the side they do not hurt. The
check that finds a clause can also name the wrong loser, and D25 shows what either check finds. One
more question now asks which side each flagged sentence costs. It names the sides in alphabetical
order and does not say which one is checking, and code drops a flag that costs only the other side.
In the paid run it took out 7 wrong flags and none of the owner's.
When the model gives no answer for a flag, or the two checks disagree about which side is which, the
flag stays. If the question fails, the whole check fails. It is not asked when nothing was flagged.
Given up: one more model call for each check, and the wait for it. A real flag is lost if the answer
names the wrong side. This is the second model call D24 chose not to make.
Tried and not kept: a third look for sentences both checks missed. It added 10 flags, and the owner
agreed with all 10, but Redline's severity matched the owner's on 6. That took severity agreement to
53 of 67, below its 80% target, while Severe sentences caught still missed theirs (19 of 29).

### D27. Redline was compared with a general chatbot after all (2026-12-31)
D23 left T8 as not run. The owner had it run before presenting the project, because the first question
anyone would ask is why a reader shouldn't use a chatbot. The rules were fixed first. A chatbot asked to
quote its sources surfaced all 29 Severe sentences and Redline 20, so T8 is not met.
Given up: the claim that Redline finds more than a chatbot, or that only Redline can be checked. What it
can still claim is that code checks every quote, and that it reports only on the reader's own red lines.

## Round 1: who this is for (settled: D1, D2, D3)

Segments the research surfaced:
- A. Freelancers and small-business owners holding a client's contract (later narrowed to
  freelancers; see D1)
- B. Employees holding an offer letter or non-compete
- C. Renters holding a lease
- D. Consumers holding a membership, subscription, or terms of service

## Round 2: what counts as dangerous (settled: D4, D5, D6)

## Round 3: trade-offs and blind spots (settled: D7, D8, D9, D10)

## Session closed 2026-11-13

Ten questions asked, ten decisions recorded. Not asked, for the brief's author to consider:
- Jurisdiction. The same clause's bite depends on where the reader lives (a non-compete is void
  in some states). Redline states only what the document says, so it cannot say "unenforceable
  here." The brief should say whether severity ignores jurisdiction entirely.
- The baseline. The research names pasting the contract into a chatbot as the real competitor.
  The brief has no success measure against that baseline yet.

Candidate ADRs (not written; the owner decides): D1 with D2 (build for the negotiating reader,
not the evidenced one), D4 (red lines are the whole rulebook), D7 (refuse false alarms). Each is
hard to reverse, surprising without context, and the result of a real trade-off.
