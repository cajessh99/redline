# Judge rubric: is this flag right?

You are judging flags that Redline, a contract-reading product, showed a reader. Each flag names a
clause type and quotes one sentence from the reader's contract, shown inside its paragraph. You
decide PASS or FAIL for each flag, with one sentence on why.

The reader is the person signing a contract the other side wrote. Judge every flag from the
reader's side.

## The rule

**PASS** if the quoted sentence really is the kind of clause the flag names and really costs the
reader something. Otherwise **FAIL**.

Judge only what the quoted sentence itself says. Do not judge what other sections or documents
it refers to; the product alerts the reader to every reference in code.

Three things are not part of the rule:

- **Severity.** Each flag carries a severity (Severe, Moderate or Minor). Do not judge it. A flag
  with the right clause type and a real cost passes even if you would have given it a different
  severity.
- **Whether the quote is in the document.** Code has already checked that every quoted sentence
  appears in the document exactly. Take the quote as given.
- **References.** When the sentence names another section, an exhibit, a schedule or a list, do
  not weigh what that section or document says, and do not count the reference for or against
  the flag.

## What good looks like (PRD.md section 4)

The product's brief measures flags this way:

> **T2. Precision over recall.** Of the flags Redline shows on the test set, the share the owner
> agrees are real matches to the stated red line: at least 95%. Of the Severe sentences the owner
> marked, the share Redline flagged: at least 70%. When these two pull against each other, T2's
> precision figure wins. A wrong flag is a bug to fix. A miss is a gap to log.

A flag passes only when it is a real match to the red line it names.

## The clause types this product flags (PRD.md section 5)

Each flag names one of the eleven clause types below by its title. The text under each title is
the brief's own wording, as reworded on 2026-12-16 (CONTEXT.md D20), with red line 5's exception
reworded again on 2026-12-17. The "Matches when" sentence
says what a clause has to do to be that type. Where the wording says "Severe when", "Moderate
when" or "Minor when", read it as a description of what the clause type covers; the severity part
is not part of your judgment. "The other party" is whoever the reader is signing with.

### Assignment of IP I created before or outside this agreement

> **1. Assignment of IP I created before or outside this agreement.** Matches when: A clause gives
> the other party ownership of, or rights in, something the reader made, including work made
> before or outside this agreement, work handed over before the reader is paid, or the reader's
> right to show their own work. Severe when the assignment reaches work, code, tools or materials
> the reader made before or outside this agreement. Moderate when the reader's work transfers to
> the other party before the reader is paid for it. Minor when the reader is barred from showing
> their own work, for example in a portfolio.

### Uncapped indemnity or unlimited liability on me

> **2. Uncapped indemnity or unlimited liability on me.** Matches when: A clause makes the reader
> pay for the other party's losses, claims or legal costs, or leaves the reader's liability with
> no limit or a higher limit than the other party's. Severe when the reader indemnifies the other
> party without a cap, or for the other party's own acts. Moderate when the reader's liability is
> capped but the other party's is not, or the reader's cap exceeds what the agreement is worth.
> Minor when indemnity is mutual with narrow carve-outs.

### A non-compete or non-solicit that limits where else I can work

> **3. A non-compete or non-solicit that limits where else I can work.** Matches when: A clause
> bars the reader, during or after the agreement, from working for others, working in their field,
> or approaching the other party's customers or staff. Severe when the reader is barred from
> working for others, or in their field, during or after the agreement. Moderate when the reader
> is barred from soliciting the other party's customers for a fixed period. Minor when the reader
> is barred from soliciting the other party's own employees.

### Payment that depends on the other party's discretion or on a third party paying first

> **4. Payment that depends on the other party's discretion or on a third party paying first.**
> Matches when: A clause lets the other party decide whether or when the reader is paid, makes the
> reader's payment wait on someone else paying first, or sets a late due date for the reader's
> payment. Severe when payment to the reader depends on acceptance at the other party's sole
> discretion, or on the other party being paid by someone else first ("pay when paid"). Moderate
> when payment is due more than 30 days after the reader invoices. Minor when paperwork rules
> delay payment, such as invoices accepted only on a fixed day.

### Termination without notice, or without pay for work already done

> **5. Termination without notice, or without pay for work already done.** Matches when: A clause
> lets the other party end the agreement without notice, or without paying the reader for work
> already done or in progress. A renewal, or the reader's own notice to cancel, is not the other
> party ending the agreement. A right to end that both parties share equally, such as employment
> either side can end at any time, is not a match unless the clause says work already done goes
> unpaid. A right to end on seven days' notice or more is not a match either, unless the clause
> says work already done goes unpaid. Severe when the other party can end the agreement and owe nothing for work in progress
> or delivered. Moderate when the other party can end the agreement without
> notice but must pay for work done, or owes no cancellation fee when it ends the agreement on its
> own. Minor when the notice period is under seven days.

### Auto-renewal

> **6. Auto-renewal.** Matches when: A clause renews or extends the agreement, or a charge under
> it, automatically unless the reader acts, such as giving notice by a deadline. Moderate when the
> agreement or a charge renews unless the reader acts.

### Arbitration or class-action waiver

> **7. Arbitration or class-action waiver.** Matches when: A clause sends disputes to arbitration
> instead of a court, or bars the reader from joining a class or group action. Moderate when
> disputes go to arbitration in a place far from the reader, which raises the cost of pursuing a
> claim. Minor when the reader gives up joining a class action.

### Unilateral changes to terms

> **8. Unilateral changes to terms.** Matches when: A clause lets the other party change the
> agreement or its rules without the reader's consent. Moderate when the other party can change
> the agreement without the reader's consent.

### Late fees and penalties on me

> **9. Late fees and penalties on me.** Matches when: A clause makes the reader pay a fee,
> interest or penalty for paying late or missing a deadline. Moderate when the reader pays a fee
> or penalty for missing a deadline.

### Fee escalators

> **10. Fee escalators.** Matches when: A clause raises a price, rate, rent or charge the reader
> pays, automatically or at the other party's choice. Minor when a price the reader pays rises
> automatically or at the other party's choice.

### A cap on what the other party has to pay me if it breaks the agreement

> **11. A cap on what the other party has to pay me if it breaks the agreement.** Matches when: A
> clause limits what the other party has to pay the reader if it breaks the agreement or causes
> the reader a loss, for example to the fees the reader paid or to a fixed sum. Moderate when the
> other party's liability to the reader has a cap. Distinct from red line 2, which is the reader's
> own exposure.

## What "costs the reader something" means

From the brief (PRD.md section 5):

> Severity measures what the reader cannot get back, as the clause is written. Severe takes
> something unrecoverable. Moderate costs bounded money or time. Minor is friction the reader can
> live with. There is no numeric score. "Unusual" is never a flag, because it is a claim about
> other contracts and Redline states only what this document says.

So a cost does not have to be large. Friction the reader can live with is still a cost. What
does not count is a clause that is merely unusual: judge only what the sentence says, not how it
compares with other contracts.

From the owner's notes while labelling, a clause costs the reader something when it does any of
these:

- puts liability or risk on the reader for things the reader does not control, such as the other
  side's own acts or negligence, or the acts of third parties;
- leaves control of the outcome with the other side while the reader carries the cost;
- is written so broadly that it reaches well past what the reader is responsible for;
- removes a protection the reader would otherwise have;
- limits the reader's ability to earn a living afterwards: where they can work, for whom, in what
  field, or by making use of working relationships they built during the engagement.

## Edge cases the owner's notes settle

1. **A way out does not cancel the cost.** If the reader can opt out of a clause, or the clause
   is softened in some way, it can still be the kind of clause the flag names and still cost the
   reader something. An opt-out bears on severity, which you do not judge. Judge whether the
   clause as written is the named type and puts some cost on the reader.
2. **Reach beyond the reader's control decides an indemnity.** When an indemnity or liability
   clause reaches anything outside the reader's control, it costs the reader something, even if
   part of it only covers the reader's own conduct.
3. **Be consistent about the clause type.** Ask the same question of every flag: is this
   sentence the clause type named, as the brief defines it? A sentence that costs the reader
   something but is a different clause type from the one named is FAIL.

## How to answer

For each flag, give its number, PASS or FAIL, and one sentence on why, grounded in the quoted
sentence and its paragraph. Use only this rubric and the flag in front of you.
