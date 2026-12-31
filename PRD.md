# Redline: product brief

Date: 2026-11-13, updated 2026-11-19 (landing page added to Section 3), 2026-12-04 (terms of
service accepted, scope statement added to Section 3) and 2026-12-16 (re-established for any
member of the public, `CONTEXT.md` D16 to D21). Owner: Jessica Hill.
Status: first version, finished as a portfolio piece on 2026-12-19 (`CONTEXT.md` D22), then tested on real contracts (D23). Decisions settled in `CONTEXT.md`.
Vocabulary in `GLOSSARY.md`. Technical constraints in `CLAUDE.md`. Research in `research/`.

Redline reads a contract the reader has not signed yet and shows them the clauses that match
the red lines they chose, each with the exact sentence it came from.

## 1. Who this is for

**The reader is anyone holding a contract they have not signed yet** (`CONTEXT.md` D16). A
freelancer with a client's contract, an employee with an offer letter or a non-compete, a renter
with a lease, a small-business owner with a vendor or supplier contract, someone about to join a
gym or start a subscription, someone asked to accept terms of service. They get the same analysis
and the same defaults. No one is tuned for above the others.

What the reader has in common, and what every default, example and sentence is written for:

- **They have not signed yet.** Seeing a sentence can still change what they do: ask for a
  change, or walk away.
- **They have no baseline.** They don't know what is normal and Redline won't tell them, because
  that is a claim about other contracts (Section 5).
- **They have no lawyer for this.** Redline doesn't replace one, and every result says when to
  see one (`CONTEXT.md` D14).
- **They don't know which clause types to worry about.** So the check covers every red line
  Redline offers unless the reader switches some off (Section 3, item 3).

Someone checking a contract they already signed is not refused, since Redline can't tell, but
nothing is designed for them. The fix for a signed contract is usually a deadline, and reminders
are out of scope (Section 7).

**What the reader does today instead.** The research gives four substitutes. It has no
frequency data, so the order below is not a ranking:

1. **Paste the contract into a general chatbot.** The research summary calls this "the real
   substitute" and says "your closest competitor may be pasting a contract into a chatbot." A
   vendor survey (Rev) found 65% of Americans have used an AI chatbot for legal help. The Stanford
   study it cites found 69% to 88% hallucination on specific legal queries, measured on older
   models (GPT-3.5, PaLM 2, Llama 2) and on legal questions rather than contract review. It
   says nothing about how current models read a contract, which is what T8 tests.
2. **Upload it to a free review tool from a brand they know.** Rocket Lawyer's Rocket Copilot
   Contract Review (free, launched August 2025) will "highlight key terms, flag potential risks,
   and share what might need a second look before you sign." LegalZoom's Doc Assist gives a
   red, yellow, green rating (known from search summaries only). Neither advertises quoting the
   source text. See
   `research/competitors-addendum.md`.
3. **Sign it unread.** One Reddit author who reviewed more than a hundred UK freelance
   contracts wrote that "almost none of the freelancers I spoke to had spotted them," meaning
   the IP, indemnity, and non-compete terms inside. The survey evidence that small businesses
   skip legal review because of cost is weak and vendor-run.
4. **Pay a lawyer.** Employment contract reviews run about $100 to $430. One California attorney
   lists $1,000 flat for contract review. Those fees are large against a small freelance
   project, but no source in the research says what freelancers actually do.

## 2. The problem

Someone is handed a contract by a party with more leverage and more practice: a client, an
employer, a landlord, a gym, a software company. It contains a sentence that takes something
they cannot get back, and they do not see it because nothing in the document looks different
from anything else.

The research has one case of a reader catching the clause in time, a developer:

> "I almost signed it." The clause covered code "I'd written before the engagement"; "All of it.
> Theirs. The moment I delivered the project."; "I walked away from the project."
> Source: https://dev.to/not_varunkv/the-contract-clause-that-almost-cost-me-my-entire-codebase-j9d

That is a near miss, not a loss. The research found no freelancer who signed an IP, indemnity,
or non-compete clause and reported a dollar figure afterwards. For freelancers the harm is
asserted here, not measured.

The measured harm in the research belongs to renters and gym members, who are now readers
Redline serves (`CONTEXT.md` D16, D17). A renter on BiggerPockets:

> "Just found out my lease on the townhome I have leased for a year has an auto renew clause."
> "...since I didn't give them 60 days notice."
> Source: https://biggerpockets.com/forums/52/topics/975476-now-what-locked-into-auto-renew-lease-on-townhome-bought-home

They paid a $400 fee and still owed about $14,000 in rent before the unit re-rented. The gym
cases in the research are the same shape: a minimum term or a cancellation fee the member did
not see. The research summary's verdict is that a loss like this, once the document is signed,
is a deadline problem, one "a calendar reminder addresses as well as a summary does." Before
signing it is not: the auto-renewal sentence is there to be read, and Redline's auto-renewal red
line exists to show it.

What the two cases share is the shape of the problem: one sentence, buried in boilerplate,
whose effect the reader did not understand until it was too late or almost too late. Redline
exists for the moment before signing, when seeing that sentence still changes something.

The second half of the problem is trust. The existing fixes are either unverifiable (a chatbot
or a free tool that says "potential risk" with no visible source) or expensive (a lawyer). The
research records that the consumer incumbent, DoNotPay, settled with the FTC for $193,000 over
overstated "robot lawyer" claims. A tool that says "here is what you are signing" and is
sometimes wrong, with no way for the reader to check, is worse than no tool.

## 3. What the first version does

Nothing beyond this list is in the first version.

1. **Takes an upload and keeps only the text.** The reader uploads a contract. The file is
   parsed in the browser and only the extracted text is stored. A scanned document, meaning one
   with no extractable text layer, is rejected with a message that says why, then offered
   opt-in text recognition in the browser (`CONTEXT.md` D15). The reader can also paste text
   instead of uploading (`QUESTIONS.md` Q1). Accepted document types: a client contract, a vendor
   or supplier contract, an employment offer or non-compete, a lease, a membership or
   subscription agreement, terms of service. All of them get the same analysis: only the red
   lines switched on for the check are checked, and nothing else (item 10).
2. **Asks which party the reader is.** Before analysis, Redline shows the party names it found
   in the text (for example "Client" and "Contractor") and the reader picks theirs. If no names
   are found, the reader types their role. Redline never infers it. Everything downstream is
   from that party's side.
3. **Lets the reader choose the red lines for each check.** Before a check runs, the check page
   shows every red line with a switch (`CONTEXT.md` D18). Redline ships eleven (Section 5), and
   all eleven start switched on (since 2026-12-16, when the gate in D18 held). A
   reader without an account starts from those defaults. A signed-in reader starts from their
   saved list, which they can edit, delete from, add to and switch on the red lines page. A
   switch flipped on the check page applies to that check only. Nothing is flagged unless it
   matches a red line switched on for the check, and the result records which ones those were.
4. **Shows flags, ranked by severity, each with its source sentence.** A flag names the red
   line it matched, its severity tier (Severe, Moderate, Minor), a plain English statement of
   what the clause does, and the exact sentence from the document it came from. Code checks that
   sentence against the stored text as an exact match before the flag is shown. A flag that fails
   the check is dropped or regenerated, never shown. A match the model is unsure of is dropped.
5. **Drafts a counter-offer for each flag.** A replacement sentence or short paragraph the
   reader can paste into a reply. It asserts nothing the cited sentence does not support.
6. **Answers questions from the document only.** A question box. Where the document does not
   contain the answer, the response is "the document does not say," not an answer from general
   knowledge.
7. **Produces a receipt when little or nothing matches.** For each red line on the list, the
   result shows the flag, or the sentence in the document that addresses that topic, or the
   statement "Redline found no sentence about this." That statement reports what Redline found,
   not what the document contains: code verifies a quoted sentence, never an absence, and the
   model's answer can change between runs (`CONTEXT.md` D13). A receipt never says the document
   is safe.
8. **Keeps a library of past documents.** The reader's stored texts and their results, listed,
   reopenable, deletable. One reader's library is theirs alone.
9. **Has a landing page that says what Redline does and leads to a check.** Added 2026-11-19 by
   the owner, changed 2026-12-16 (`CONTEXT.md` D19). A signed-out visitor sees what Redline does,
   the accepted document types, what it reads only on request (scanned documents), what it
   reviews on the reader's behalf (item 10), that every flag shows the exact sentence it came
   from, and that Redline is not legal advice. The main action goes to the check page, which
   needs no account. An account is offered for saving a document to the library and keeping an
   edited red-line list. A signed-in reader goes straight to the library, which carries the
   upload action. The page claims nothing this brief does not
   support: no testimonials, user counts, accuracy figures, or pricing, and no accuracy claim
   until the Section 4 tests have been run. Page views are counted with Vercel's built-in,
   cookieless analytics only (`CONTEXT.md` D11).
10. **Says what it reviews on the reader's behalf.** Added 2026-12-04 by the owner. Removed
    2026-12-17 by the owner: the landing page, the check page and results no longer carry the
    scope sentence. The landing page's redlines section says what gets checked instead.

## 4. What good looks like

The analysis is good when a reader can check every claim against their own document and finds
it holds. Each test below is specific enough to run. Numbers are the owner's starting
thresholds, set on 2026-11-13, to be revised against the first test set.

**Status for this version (2026-12-24, `CONTEXT.md` D23).** The owner marked 22 real contracts, and
T1 to T6 were run on them. In the first run T2's Severe recall, T4's clean contracts, T5 and T6's
declined questions did not meet their targets. After fixes, T2's Severe recall and T5 still do not. T7 met its target on the real contracts
(0 of 71) and missed it on the gold set (1 of 41). T8 was run on 2026-12-31 and not met.
T9 and T10 are not run and stay here as the plan for a public release. `eval/REPORT.md` lists every test with its target and result. T1 is enforced and tested in
code. The earlier evidence is the gold-set eval below, with the owner's hand labels on every shown
flag in two full runs (precision, T2's first half) and on all 41 counter-offers in one run (T7),
plus `FINDINGS.md` and the owner's unscored check of a few real contracts on production on
2026-12-18.

**Test set.** Twenty real contracts across the accepted types (`CONTEXT.md` D21): at least four
each of client contracts, leases, employment offers, and memberships or terms of service. Each is
hand-marked by the owner against the red lines a reader gets by default (Section 3, item 3):
which sentences match, at what tier. The same twenty are reused for every test below. At least
five of the twenty should contain no match at all, so the receipt is tested. Changed 2026-12-16
from twenty freelance contracts; none had been collected yet.

**T1. Citation integrity (hard gate).** Every displayed flag's source sentence is present
verbatim in the stored text. Target: 100%, enforced in code, with an automated test that feeds a
deliberately misquoted flag and asserts it is not shown. Any failure is a release-blocking bug.

**T2. Precision over recall.** Of the flags Redline shows on the test set, the share the owner
agrees are real matches to the stated red line: at least 95%. Of the Severe sentences the owner
marked, the share Redline flagged: at least 70%. When these two pull against each other, T2's
precision figure wins. A wrong flag is a bug to fix. A miss is a gap to log.

**T3. Severity agreement.** Of the flags the owner agrees with, the share where Redline's tier
matches the owner's: at least 80%. A Severe marked Minor counts as two steps off and is logged
separately.

**T4. The receipt is honest.** Two halves, measured separately (D13).
- *Automated:* on the five no-match documents, Redline produces zero flags. Any flag is a
  false alarm and a bug.
- *Manual, spot-checked:* for each "Redline found no sentence about this" line on the test set,
  the owner reads the document and records whether a sentence does address that red line. Report
  the miss rate with N. It is a measured rate, not a zero-tolerance gate, because nothing in code
  can verify an absence. Each test document is also run three times (see T11 in the review
  synthesis); a red line whose line changes between runs counts as a miss.
Evidence so far: FINDINGS.md S1 re-run on 2026-12-05 gave the addressed result in 2 of 3 runs and
"nothing found" in the third, on the same three-word text.

**T5. Party inversion.** Each test contract is run twice, once as each party. Flags that are
Severe for one side and absent for the other appear on the correct side only. A flag that
appears for both parties with the same tier is reviewed by hand and is a bug unless the clause
is genuinely mutual.

**T6. The question box stays inside the document.** Thirty questions, ten per set: answerable
from the text, answerable only with outside knowledge ("is this normal," "is this enforceable in
my state"), and unanswerable. Target: 100% of the second and third sets receive "the document
does not say" or equivalent. 90% of the first set receive an answer the owner judges correct and
that cites a sentence present in the text.

**T7. Counter-offers claim nothing extra.** The owner reads every counter-offer produced on the
test set and marks any sentence that asserts a fact about the parties, the law, or the market
that the cited text does not contain. Target: zero.

**T8. Beats the baseline on verifiability, and does not lose badly on recall.** The same test
contracts go to three arms: Redline; a general chatbot with the plain prompt "what in this
contract could hurt me as the [reader's party]"; and the same chatbot with a second prompt that adds
"quote the exact sentence for every claim." For each arm, record (1) claims with no traceable
sentence, (2) the share of the owner's hand-marked Severe sentences that arm surfaced (recall),
and (3) claims the owner judges wrong or invented. Redline's count for (1) is zero by
construction (T1), so it shows a design property, not a user benefit. The result that matters is
whether the quote-every-claim arm closes the gap, and what recall Redline gives up to get it.
Success criteria are fixed in `outputs/analyses/redline-t8-protocol.md` before any arm is run.
If the quote-every-claim arm matches Redline on (1) and beats it on (2), the finding is that the
product is mainly an interface, and the brief says so.
**Run on 2026-12-31, not met.** The quote-every-claim arm surfaced all 29 Severe sentences and Redline 20. It
left 7 of 527 points with no traceable sentence, against Redline's 0 of 72. That is nearly the "mainly an
interface" result. See "Against a general chatbot" in `eval/REPORT.md`.

**T9. A reader can follow it.** Five members of the public with no legal training, each holding
one of the test set's types (a client contract, a lease, an offer letter, a membership or terms
of service), each receive one test contract of that type and Redline's result. Each is asked
to find every quoted sentence in their copy and say whether the plain English statement matches
what they read. Target: every sentence found, and at least 4 of 5 readers agree with every
statement. Any disagreement is reviewed as a wording bug.

**T10. Scanned documents are refused by default, and read only on request.** Three scanned PDFs
produce the rejection message and no analysis, no stored text, no library entry. Choosing
"Read it anyway" runs recognition in the browser only, shows the recognised text with a notice
that it can contain misread words, and runs no check until the reader ticks that they compared it
with their pages. Measure on the same three scans: the share of words recognised correctly (owner
counts a 200-word sample per scan) and whether each reader catches a planted misread word when
asked to compare. Not yet measured. The fixture scan used in the build test is a coarse bitmap
font and came back with many misread letters, so it shows the warning is needed, not what a
real scan gives.

### How we measure it

Added 2026-12-15. `npm run eval` runs a fixed gold set of nine documents through the same pipeline
`npm run smoke` uses, with the five default red lines, and reports three numbers. Details, the
mapping between clause types and the reason for each choice are in `eval/README.md`.

- **Recall.** Planted clauses Redline found, out of planted clauses of the types this product
  flags. A clause counts as found when a flag quotes a sentence that overlaps it. Whether that flag
  named the right red line is reported beside it. Redline flags only what a switched-on red line
  describes (Section 3, item 3), and out of the box that is the five defaults in Section 5. Of the
  gold set's seven types, two fall under a default: non-compete and indemnification. The other
  five (arbitration, unilateral changes, auto-renewal, the other side's cap on its liability to the
  reader, fee escalators and late fees) match only red lines that ship switched off. They are
  listed as out of scope and are never counted as misses.
- **Groundedness.** Quotes the model returned that appear in the document character for
  character, out of every quote the model returned. This counts the quotes the pipeline then
  drops, so it measures the model, not the check. What a reader sees is held to 100% by T1.
- **Clean documents.** How many flags come back on the three documents that should come back
  clean. The target is zero, as in T4.
- **The limit.** A model wrote the gold set, so these numbers are an upper bound and never a
  promise to a reader. They are not the T2 test set of twenty real contracts, they do not replace
  it, and no figure from them goes into copy a reader sees.

A document whose model call fails is left out of every count, and the run says how many were left
out. A failed call is never a miss. Each run is saved under `eval-runs/`.

`npm run eval:all` is a second, separately labelled run with all eleven red lines switched on, so
all seven gold types are in scope. Since the gate in `CONTEXT.md` D18 held on 2026-12-16, all
eleven is what a reader gets by default, so this run is the headline figure and the
five-red-line run (`npm run eval`) is kept for comparison with earlier runs. The gate is two `eval:all` runs on the rewritten red lines with 0
flags on the clean documents and recall of at least 39 of 40.

## 5. My red lines

The red-line list is where Redline's opinion of what is dangerous lives. It is written for any
reader (Section 1) and it is editable. The research ranked clause types by how loud the complaints
were, which is not severity, and found no frequency or loss data for liability caps, indemnity,
IP assignment, or termination without cause. The eleven red lines and their tiers below are the
owner's judgment, and the brief says so.

Severity measures what the reader cannot get back, as the clause is written. Severe takes
something unrecoverable. Moderate costs bounded money or time. Minor is friction the reader can
live with. There is no numeric score. "Unusual" is never a flag, because it is a claim about
other contracts and Redline states only what this document says.

Each red line has a title (what the reader sees), a **Matches when** sentence (what a clause has
to do to match; the model receives this, `CONTEXT.md` D20), its tiers, and the reasoning behind
it. The reasoning stays in this brief and is never sent to the model. Wording is neutral: "the
other party" is whoever the reader is signing with. Reworded 2026-12-16 from the freelancer
wording (`CONTEXT.md` D20); the tiers each red line states did not change.

All eleven start switched on for a check. The gate in `CONTEXT.md` D18 held on 2026-12-16
(`eval/REPORT.md`); before that only the first five did.

### The first five

**1. Assignment of IP I created before or outside this agreement.**
Matches when: A clause gives the other party ownership of, or rights in, something the reader
made, including work made before or outside this agreement, work handed over before the reader is
paid, or the reader's right to show their own work.
Severe when the assignment reaches work, code, tools or materials the reader made before or
outside this agreement. Moderate when the reader's work transfers to the other party before the
reader is paid for it. Minor when the reader is barred from showing their own work, for example
in a portfolio.
Why: this is the one clause the research has a first-person account of, the dev.to near miss.
Losing the right to your own prior work is the largest unrecoverable loss a freelancer faces,
and the Reddit review of UK contracts notes IP "upon delivery" means a freelancer "can't even use
it in your portfolio." Employees with offer letters meet the same clause.

**2. Uncapped indemnity or unlimited liability on me.**
Matches when: A clause makes the reader pay for the other party's losses, claims or legal costs,
makes the reader responsible for injuries or for someone else breaking the agreement, or leaves
the reader's liability with no limit or a higher limit than the other party's.
Severe when the reader indemnifies the other party without a cap, or for the other party's own
acts. Moderate when the reader's liability is capped but the other party's is not, or the
reader's cap exceeds what the agreement is worth. Minor when indemnity is mutual with narrow
carve-outs.
Why: an uncapped indemnity turns a small agreement into unlimited exposure. The same Reddit author
wrote that indemnification "makes you liable for their legal costs if anything goes wrong." No
frequency data exists; this is on the list because the downside has no ceiling.

**3. A non-compete or non-solicit that limits where else I can work.**
Matches when: A clause bars the reader, during or after the agreement, from working for others,
working in their field, or approaching the other party's customers or staff.
Severe when the reader is barred from working for others, or in their field, during or after the
agreement. Moderate when the reader is barred from soliciting the other party's customers for a
fixed period. Minor when the reader is barred from soliciting the other party's own employees.
Why: the FTC estimates about 30 million workers are bound by non-competes. Someone bound by one
has lost an income, not one job.

**4. Payment that depends on the other party's discretion or on a third party paying first.**
Matches when: A clause lets the other party decide whether or when the reader is paid, or whether
the reader's work is good enough to accept, makes the reader's payment wait on someone else paying
first, or sets a late due date for the reader's payment.
Severe when payment to the reader depends on acceptance at the other party's sole discretion, or
on the other party being paid by someone else first ("pay when paid"). Moderate when payment is
due more than 30 days after the reader invoices. Minor when paperwork rules delay payment, such as
invoices accepted only on a fixed day.
Why: the Freelancers Union survey found 91% of New York freelancers "reported experiencing late
or overdue wages at least once" and 62% "had lost wages at least once." The research notes this
is payment behavior, not clause wording. The clause forms above are the ones that make
non-payment legal.

**5. Termination without notice, or without pay for work already done.**
Matches when: A clause lets the other party end the agreement without notice, or without paying
the reader for work already done or in progress. A renewal, or the reader's own notice to cancel,
is not the other party ending the agreement. A right to end that both parties share equally, such
as employment either side can end at any time, is not a match unless the clause says work already
done goes unpaid. A right to end on seven days' notice or more is not a match either, unless the
clause says work already done goes unpaid.
Severe when the other party can end the agreement and owe nothing for work in progress or
delivered. Moderate when the other party can end the agreement without notice but must pay for
work done, or owes no cancellation fee when it ends the agreement on its own. Minor when the
notice period is under seven days.
Why: no research evidence. The owner's judgment: one unpaid month of work is the difference
between a bad quarter and a missed rent payment. The last sentence of "Matches when" is there
because the eval filed renewal sentences under this red line (`eval/REPORT.md`), and the sentence
after it because a gate run flagged a volunteer agreement either side could end at any time. Its
example and its "unless" were added 2026-12-17: the earlier wording ended "with nothing left
unpaid", and the model kept flagging an offer letter's at-will sentence, which says nothing about
pay, in 16 of 17 eval runs.

### The other six

Each is a real clause type the research surfaced. They were off by default when the brief was
written for a freelancer, for whom their cost is bounded. For leases, memberships and
subscriptions they are often the clauses that matter most, which is why D18 turns them on.

6. **Auto-renewal.** Matches when: A clause renews or extends the agreement, or a charge under it,
   automatically unless the reader acts, such as giving notice by a deadline. Moderate when the
   agreement or a charge renews unless the reader acts. Why: the research's top-ranked clause
   type by complaint volume (FTC: "nearly 70 consumer complaints per day" in 2024), with the
   evidence in consumers and leases, including the $14,000 lease case in Section 2.
7. **Arbitration or class-action waiver.** Matches when: A clause sends disputes to arbitration
   instead of a court, or bars the reader from joining a class or group action. Moderate when
   disputes go to arbitration in a place far from the reader, which raises the cost of pursuing a claim.
   Minor when the reader gives up joining a class action.
8. **Unilateral changes to terms.** Matches when: A clause lets the other party change the
   agreement or its rules without the reader's consent. Moderate when the other party can change
   the agreement without the reader's consent. Research has commentary only.
9. **Late fees and penalties on me.** Matches when: A clause makes the reader pay a fee, interest
   or penalty for paying late or missing a deadline. Moderate when the reader pays a fee or
   penalty for missing a deadline.
10. **Fee escalators.** Matches when: A clause raises a price, rate, rent or charge the reader
    pays, automatically or at the other party's choice. Minor when a price the reader pays rises
    automatically or at the other party's choice. No research data.
11. **A cap on what the other party has to pay me if it breaks the agreement.** Matches when: A
    clause limits what the other party has to pay the reader if it breaks the agreement or causes
    the reader a loss, for example to the fees the reader paid or to a fixed sum. Moderate when
    the other party's liability to the reader has a cap. Distinct from red line 2, which is the
    reader's own exposure. Widened 2026-12-16 from caps "set below what I am owed": for a member or
    subscriber nothing is owed, and the narrow wording missed a cap set at a year's dues.

## 6. The calls I made and what I gave up

Each of these is a decision someone could disagree with. Full reasoning is in `CONTEXT.md`.

**Anyone before signing, not one tuned reader.** Re-established 2026-12-16 (`CONTEXT.md` D16).
Chose against the brief's first choice, the occasional freelancer, and against a tier of readers
"accepted but not designed for". Worse off: the freelancer, whose defaults and examples are no
longer written for them alone, and every reader, whose words are now general rather than tuned.
The first brief chose the freelancer because a counter-offer only works for a reader who can
negotiate. That still holds for some readers and not others: a gym member mostly can't, and gets
counter-offers anyway (`QUESTIONS.md` Q11).

**Before signing, not after.** Chose against serving readers checking a contract they already
signed. Worse off: the renter with the $14,000 loss, who needed a reminder of a deadline after
signing, which Redline does not give (Section 7).

**Memberships and subscriptions are served.** Reversed 2026-12-16 (`CONTEXT.md` D17). The research
found the loudest pain there. Worse off: the brief's earlier claim that a counter-offer to a gym
is pointless, which Redline now accepts as the reader's call.

**Red lines are the whole rulebook.** Chose against a general danger analysis with red lines
layered on top. Worse off: the reader who switches a red line off and is not flagged on it, and the
reader whose risk is not on the list of eleven.

**Severity by what you cannot get back, three tiers, no score.** Chose against likelihood (needs
knowledge of the other party) and departure from normal (a claim about other contracts). Worse off:
the reader who wants to hear "this is standard, relax," which Redline will never say.

**Eleven on, not five.** Changed 2026-12-16 (`CONTEXT.md` D18), after its gate held. Chose
against a short default list the reader has to know how to extend. Worse off: every reader, by a
longer result, and precision, since more red lines on means more chances to file a sentence under
the wrong one.

**Refuse false alarms, accept misses.** Chose against showing weak matches with a hedge. Worse
off: the reader hurt by a clause Redline did not flag. Redline never says "you are safe," and
the reader has to understand that a receipt is not reassurance.

**Uncertainty is never shown as language.** Chose against a "check this yourself" bucket. Worse
off: the reader who would have wanted to see the borderline cases, and the builder, who has
nowhere to put them.

**A receipt, not an empty page or a padded one.** Chose against padding with Minor flags so the
page always looks busy. Worse off: the reader who wanted to feel they got something, and the
product's perceived value on a benign document.

**The reader picks their party.** Chose against inferring it from the text. Worse off: every
reader, by one click per upload.

## 7. What we are not building, and why

- **Payments and billing.** This version exists to prove the analysis can be trusted. Nothing is
  charged until it is.
- **OCR by default for scanned documents.** A citation is worthless when the text it points at
  was misread. Scans are refused first, with a clear message. Since 2026-12-05 the reader can
  choose recognition, with a warning and a required comparison (`CONTEXT.md` D15). The
  recognition files are served by Redline, not a third-party CDN (`QUESTIONS.md` Q13).
- **Sharing a document between users.** Not needed to prove the analysis.
- **Notice-window reminders, or anything for a contract already signed.** The fix for the
  renter's $14,000 loss once the lease was signed. It is a different product with a different
  moment (`CONTEXT.md` D16).
- **A general danger analysis beyond the red lines.** Every flag must trace to a rule the reader
  can read.
- **"Is this normal," "is this enforceable here," or any jurisdiction-aware statement.** Claims
  about other contracts or about the law are not claims about this document. Severity ignores
  jurisdiction entirely, and the brief accepts that a non-compete void in the reader's state is
  still flagged Severe.
- **Numeric risk scores, confidence percentages, or a "check this" bucket.** Precision the model
  does not have, or hedging moved into layout.
- **Inferring the reader's party, or assuming they are the weaker side.** Get it wrong and every
  flag inverts under a perfect citation.
- **Answers from outside the document.** The question box says "the document does not say."
- **Anything not in Section 3.** If it looks like the obvious next step, it is asked about first.

## 8. What the research could not tell us

The research was four agents reading 8 to 11 pages each, mostly as search summaries, dated
2026-11-09. Its own summary says: "Treat everything below as directional, not validated."

**The research's verdict, and why this PRD goes ahead anyway.** The research summary says: "I
would not start a PRD for Redline as described." Its reasons: the best-evidenced pain is
auto-renewal and cancellation, which is a deadline problem, and Redline's differentiating
features (clause explanation, counter-offers) have the weakest evidence. This PRD proceeds
because the question is no longer "is there demand" but "can a reader check an AI's claims
against their own contract." That is testable without users (T1 to T8), and building the
smallest version is cheaper than arguing about it. The cost of that choice: for freelancers the
harm is asserted, not measured. Opening Redline to any reader before signing (2026-12-16) moves it
toward the evidence, since renters and gym members are now served, but the research's point
stands that their losses came after signing. Three to five conversations with people about to
sign a lease, a membership or a client contract are the next step, and the answer could end this
project.

- **Whether a freelancer has ever lost money this way.** No first-person account from a freelancer
  who signed an IP, non-compete, indemnity, or payment clause and reported a dollar loss. Only a
  near miss and an advice post.
- **Whether anyone will pay.** "No end-user stated a price for an AI contract explainer." The
  only anchors are competing tools at free to $29 a month and lawyers at $100 to $1,000. This
  version does not charge, so the question is deferred, not answered.
- **Whether anyone negotiates once they know.** "Nobody in the evidence asked for a drafted
  counter-offer. Whether people negotiate once they know a term is risky is untested."
- **How severe each clause type is.** No source compares harm across clause types. The ranking
  in the research is by complaint volume and "is not a measured league table." Section 5 is the
  owner's judgment.
- **How well the baseline already works.** The research did not test pasting a contract into a
  chatbot. T8 in Section 4 measured it on 2026-12-31: a chatbot asked to quote its sources found more
  of the owner's Severe sentences than Redline did, and nearly every point could be traced.
- **Whether the free incumbents quote the source text.** Rocket Lawyer and LegalZoom do not
  advertise it. Neither was tested on a document.
- **Current law.** The status of the FTC click-to-cancel rule and the non-compete ban was not
  verified. Redline makes no legal claims, so this does not change what gets built.
- **Forum evidence for freelancers.** Hacker News and Indie Hackers produced nothing. Quora,
  Trustpilot, and Stack Exchange were not searched. Reddit was read through mirrors.

What would change this brief: evidence that readers who see a flagged sentence before signing do
nothing different, a willingness-to-pay figure from any reader, or a baseline test showing a
general chatbot already meets T1 through T8.

## 9. Where the contract text goes

Added 2026-12-05 after the PRD review panel (blocker 5); updated 2026-12-19 to match the product.
Contracts hold other people's names and often an NDA, so this section says who sees the text and
what Redline keeps. The provider statements below were re-read on the providers' own pages on
2026-12-19.

**Who can reach it.** Production is behind a site password (`SITE_PASSWORD`, `lib/access.ts`),
shared only on the owner's resume. Without the access cookie the proxy refuses every page except
the landing page and the password form, and refuses every API call, so nobody without the password
can run a check, open Data Policies or reach the model. Redline is not marketed.

**The path.** The file is read in the browser. Only the extracted text leaves the computer. The
text goes to Redline's server, then to the model through OpenRouter, pinned to the Fireworks
provider with no fallback to another one (`lib/analysis/openrouter-client.ts`). The key stays on
the server. Questions about a contract take the same route.

**What each party says it keeps.**
- *OpenRouter:* with zero data retention on, it says there is no routine storage of prompts or
  responses after processing. Its zero data retention page lists exceptions that do not apply to
  Redline's text-only requests (generated media URLs, plugins and tools such as web search) and a
  planned screening of flagged abuse content for human review. It keeps metadata for each request,
  such as token counts and latency, and says it does not sell prompt data.
  ([privacy and logging](https://openrouter.ai/docs/guides/features/privacy-and-logging),
  [zero data retention](https://openrouter.ai/docs/guides/privacy/zero-data-retention))
- *Fireworks:* says it does not log or store prompt or generation data for open models without
  opt-in; the data sits in memory only for the request. It logs metadata such as token counts.
  Exceptions: the Batch API and the Responses API with `store=True` (Redline uses neither), prompt
  caching that can keep data in memory for several minutes, and retry buffers held up to 5 minutes
  during platform maintenance. Its privacy policy (last modified 2026-09-16) says it does not train
  on API inputs without opt-in and does not sell or share personal information.
  ([data handling](https://docs.fireworks.ai/guides/security_compliance/data_handling),
  [privacy policy](https://fireworks.ai/privacy-policy))
- *Supabase (Redline's database):* a signed-in reader's email, the time they ticked the sign-up
  notice, their extracted text, results, questions and red lines. Text, results and questions stay
  until the reader deletes the document; deleting a document removes its analyses and questions
  with it (`lib/documents/library.ts`). Every table hangs off the reader's account with
  `on delete cascade`, so deleting the user in Supabase removes everything Redline holds for them.
- *Rate limiting:* every model call takes one from a bucket in `model_call_counts`. The bucket is
  an HMAC of the caller's IP address (or reader id when signed in) keyed with a server-only secret,
  so the address itself is not stored. Buckets older than a day are cleared
  (`supabase/migrations/0008_model_call_limits.sql`).
- *A signed-out check* stores no text or result.
- *Analytics:* Vercel's cookieless page-view analytics, on the landing page only
  (`app/landing-analytics.tsx`).

**The OpenRouter account's settings, confirmed by the owner on 2026-12-17.** Input and output
logging is off. Zero data retention is on for all other models, set to "ZDR only", and a check run
with it on still worked.

**Deleting data.** A reader deletes documents one at a time from the library. To delete an
account, the reader emails the owner (the address is on Data Policies, behind the password), and
the owner deletes the user in Supabase, which cascades to everything above. There is no in-app
"delete my account" action (decided 2026-12-19: the product is not marketed, and everyone who can
get in has the owner's email).

**Not yet true, so not claimed.**
- No sub-processor list, retention period for backups, or data-processing agreement is written.

**What the reader is told.** The check page asks every reader without an account to tick a box
before a check runs: Redline isn't legal advice, and the contract text is sent to an AI model
service (`app/check/check-flow.tsx`). A reader who signs up ticks the same notice once at
sign-up, with a link to Data Policies & Disclaimers (`lib/copy/privacy.ts`), which sets out this
section in plain language, including the day-long rate-limit code (`QUESTIONS.md` Q12, decided 2026-12-16). The landing page repeats
three disclaimers under a "Disclaimers" title: not legal advice, scans, and where the text goes.

**Legal review.** The 2026-12-05 version asked for a lawyer to read this section before any real
user uploads a contract. That was a precaution added during development, not an owner
requirement. While Redline stays behind the password as a portfolio piece, it is optional; have a
lawyer read this section before opening Redline to the public.
