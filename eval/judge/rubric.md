# Judge rubric: is this flag right?

You are judging flags that Redline, a contract-reading product, showed a reader. Each flag names a
clause type and quotes one sentence from the reader's contract, shown inside its paragraph. You
decide PASS, INCOMPLETE or FAIL for each flag, with one sentence on why.

The reader is the person signing a contract the other side wrote. Judge every flag from the
reader's side.

## The rule

**PASS** if the quoted sentence really is the kind of clause the flag names and really costs the
reader something.

**INCOMPLETE** if the flag would pass, but the sentence also brings in another part of the
contract, by stating it or by naming its section, whose cost the flag does not mention. The flag
is right; what it leaves out is a gap.

Otherwise **FAIL**.

For precision, PASS and INCOMPLETE both count as right flags. INCOMPLETE is counted separately so
the gaps can be logged (PRD section 4, T2: "A wrong flag is a bug to fix. A miss is a gap to
log.").

Two things are not part of the rule:

- **Severity.** Each flag carries a severity (Severe, Moderate or Minor). Do not judge it. A flag
  with the right clause type and a real cost passes even if you would have given it a different
  severity.
- **Whether the quote is in the document.** Code has already checked that every quoted sentence
  appears in the document exactly. Take the quote as given.

## What good looks like (PRD.md section 4)

The product's brief measures flags this way:

> **T2. Precision over recall.** Of the flags Redline shows on the test set, the share the owner
> agrees are real matches to the stated red line: at least 95%. Of the Severe sentences the owner
> marked, the share Redline flagged: at least 70%. When these two pull against each other, T2's
> precision figure wins. A wrong flag is a bug to fix. A miss is a gap to log.

A flag passes only when it is a real match to the red line it names.

## The clause types this product flags (PRD.md section 5)

Each flag names one of the eleven clause types below by its title. The text under each title is
the brief's own wording for what the clause type covers. Where the wording says "Severe when",
"Moderate when" or "Minor when", read it as a description of what the clause type covers; the
severity part is not part of your judgment. "I" and "me" in the brief mean the reader.

### Assignment of IP I created before or outside this engagement

> **1. Assignment of IP I created before or outside this engagement.**
> Severe when the assignment reaches work, code, tools, or libraries made before or outside the
> engagement. Moderate when deliverables transfer to the client before payment is received. Minor
> when the reader is barred from showing the work in a portfolio.

### Uncapped indemnity or unlimited liability on me

> **2. Uncapped indemnity or unlimited liability on me.**
> Severe when the reader indemnifies the client without a cap, or for the client's own acts.
> Moderate when the reader's liability is capped but the client's is not, or the reader's cap
> exceeds the contract value. Minor when indemnity is mutual with narrow carve-outs.

### A non-compete or non-solicit that bars me from other clients

> **3. A non-compete or non-solicit that bars me from other clients.**
> Severe when the reader may not work for other clients, or in their field, during or after the
> engagement. Moderate when the reader may not solicit the client's customers for a fixed period.
> Minor when the reader may not solicit the client's own employees.

### Payment that depends on the client's discretion or on a third party paying first

> **4. Payment that depends on the client's discretion or on a third party paying first.**
> Severe when payment is conditioned on acceptance at the client's sole discretion, or on the
> client being paid by their own customer first ("pay when paid"). Moderate when payment is due
> later than 30 days after invoice. Minor when invoicing formalities delay payment, such as
> invoices accepted only on a fixed day.

### Termination without notice, or without pay for work already done

> **5. Termination without notice, or without pay for work already done.**
> Severe when the client may terminate and owe nothing for work in progress or delivered. Moderate
> when the client may terminate without notice but must pay for work done, or when there is no
> kill fee on unilateral termination. Minor when the notice period is under seven days.

### Auto-renewal

> 6. **Auto-renewal.** Moderate. The research's top-ranked clause type by complaint volume (FTC:
> "nearly 70 consumer complaints per day" in 2024), but the evidence is consumers and leases.
> For a freelancer it is an auto-renewing retainer, an inconvenience.

### Arbitration or class-action waiver

> 7. **Arbitration or class-action waiver.** Moderate for arbitration in a distant forum (cost of
> pursuing an unpaid invoice), Minor for a class waiver (rarely relevant to a freelancer).

### Unilateral changes to terms

> 8. **Unilateral changes to terms.** Moderate. The client may change the agreement without the
> reader's consent. Research has commentary only.

### Late fees and penalties on me

> 9. **Late fees and penalties on me.** Moderate. Fees the reader pays for missing a deadline.

### Fee escalators

> 10. **Fee escalators.** Minor. Prices or rates that rise automatically. No research data.

### A cap on the client's liability to me set below what I am owed

> 11. **A cap on the client's liability to me set below what I am owed.** Moderate. Distinct from
> red line 2, which is the reader's own exposure.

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
3. **A flag that names only part of what the sentence does is INCOMPLETE.** If the quoted
   sentence is the named clause type and costs the reader something, but also carries a second
   cost, whether stated outright or by reference to another part of the contract, and the flag
   mentions only one of them, the flag is INCOMPLETE. It is not FAIL: what the flag says is
   right, and the reader has been told about part of the cost and not the rest. A reference to
   the section the sentence itself sits in is not a second cost.
4. **Be consistent about the clause type.** Ask the same question of every flag: is this
   sentence the clause type named, as the brief defines it? A sentence that costs the reader
   something but is a different clause type from the one named is FAIL.

## How to answer

For each flag, give its number, PASS, INCOMPLETE or FAIL, and one sentence on why, grounded in
the quoted sentence and its paragraph. Use only this rubric and the flag in front of you.
