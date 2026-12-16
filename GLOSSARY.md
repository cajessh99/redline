# Glossary

Terms as Redline uses them. Terms here describe the domain, not the implementation.

## Reader
Anyone using Redline to check a contract they have not signed yet: a freelancer, an employee, a
renter, a small-business owner, someone joining a gym or accepting terms of service (CONTEXT.md
D16). Every default is written for all of them; none is tuned for one above the others. A reader
may or may not have an account.
Avoid: "primary reader" (retired 2026-12-16); "customer" (nobody pays in this version); "user"
in product copy.

## Visitor
Someone at the landing page who is not signed in. A visitor can run a check without an account
(CONTEXT.md D19) and signs up only to save documents or red lines.
Avoid: "lead" or "prospect".

## Landing page
The public page at the root URL, shown to visitors. It says what Redline does and leads to a
check. A signed-in reader never sees it.

## Client contract
An agreement a client has asked a freelancer to sign. One of the accepted document types.

## Accepted document type
A kind of document Redline will analyse: a client contract, a vendor or supplier contract, an
employment offer or non-compete, a lease, a membership or subscription agreement, or terms of
service (CONTEXT.md D12, D17). Every accepted type is checked only against the red lines switched
on for the check.

## Take-it-or-leave-it document
A document the reader can sign or walk away from but cannot negotiate: a gym membership, a
subscription agreement, terms of service. Accepted like any other type, and still given
counter-offers, which the reader can use to ask or to decide to walk away (QUESTIONS.md Q11).

## Red line
A term the reader will not accept in a contract. Only a clause that matches a red line switched on
for the check is flagged. There is no other source of flags.

## Product red lines
The eleven red lines Redline ships (PRD.md section 5). They are the product's own opinion of what
is dangerous, worded for any reader, and the reader can edit, delete or switch any of them. All
eleven start switched on for a check once the gate in CONTEXT.md D18 holds; until then only the
first five do.
Avoid: "default" and "offered" as a split the reader sees. The code still marks the first five
`default` and the other six `offered`; that is history, not a difference in treatment.

## Flag
A clause in the uploaded document that matches a red line, shown with its severity tier and the
exact sentence it came from. A flag without its source sentence does not exist.

## Severity tier
How much a flagged clause could cost the reader, measured by what they cannot get back. Three
values, no numbers:
- **Severe**: takes something unrecoverable (ownership of prior work, unlimited liability, the
  right to work for others, payment for delivered work).
- **Moderate**: a bounded cost in money or time.
- **Minor**: friction the reader can live with.
Avoid: "risk score", "unusual" (a claim about other contracts, which Redline does not make).

## Party
One of the named sides in a document: Client and Contractor, Landlord and Tenant, Employer and
Employee. The reader picks which party they are before analysis, and every flag, counter-offer,
and answer is from that party's side. Redline never infers the reader's party.

## Receipt
The result for a document in which few or no red lines matched: one line per red line showing
the flag, or the sentence that addresses the topic, or "Redline found no sentence about this"
(CONTEXT.md D13). A receipt is not a declaration that the document is safe.
Avoid: "clean", "no issues", "safe".

## Source sentence
The exact sentence in the stored document text that a flag came from. It must match the stored
text exactly, and the reader sees it beside the flag.
