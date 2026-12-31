// The eleven product red lines, worded exactly as PRD.md section 5 words them (CONTEXT.md D20).
// Ids are fixed (BUILD-REPORT.md B7) and shared by code, fixtures, the SQL seed and tests.
//
// For every item: the title is the bold heading without its number and closing full stop, the
// description is the "Matches when:" sentence (what the model receives as "What matches"), and
// each tier is the PRD's "Severe when...", "Moderate when..." or "Minor when..." sentence. Only the
// tiers the PRD states are present. The PRD's "Why" reasoning is never copied here.
//
// "default" and "offered" are the first five and the other six. Since the gate in CONTEXT.md D18
// held on 2026-12-16, all eleven are enabled by default.

export const TIERS = ["Severe", "Moderate", "Minor"] as const;
export type Tier = (typeof TIERS)[number];

export type RedLineKind = "default" | "offered" | "reader";

/**
 * A red line as analysis sees it. Product items and a reader's own stored, edited red lines
 * (ticket 08) both satisfy this shape. A reader-authored red line has kind "reader" and any id.
 */
export type RedLine = {
  id: string;
  kind: RedLineKind;
  title: string;
  /** What a clause has to do to match. */
  description: string;
  /** Each stated tier, described in this red line's terms. */
  tiers: Partial<Record<Tier, string>>;
};

export const DEFAULT_RED_LINE_IDS = [
  "ip-assignment",
  "uncapped-indemnity",
  "non-compete",
  "discretionary-payment",
  "termination-without-pay",
] as const;

export const OFFERED_RED_LINE_IDS = [
  "auto-renewal",
  "arbitration",
  "unilateral-changes",
  "late-fees",
  "fee-escalators",
  "client-liability-cap",
] as const;

export type ProductRedLineId =
  | (typeof DEFAULT_RED_LINE_IDS)[number]
  | (typeof OFFERED_RED_LINE_IDS)[number];

export type ProductRedLine = RedLine & {
  id: ProductRedLineId;
  kind: "default" | "offered";
  enabledByDefault: boolean;
};

export const PRODUCT_RED_LINES: readonly ProductRedLine[] = [
  {
    id: "ip-assignment",
    kind: "default",
    enabledByDefault: true,
    title: "Assignment of IP I created before or outside this agreement",
    description:
      "A clause gives the other party ownership of, or rights in, something the reader made, including work made before or outside this agreement, work handed over before the reader is paid, or the reader's right to show their own work.",
    tiers: {
      Severe:
        "Severe when the assignment reaches work, code, tools or materials the reader made before or outside this agreement.",
      Moderate:
        "Moderate when the reader's work transfers to the other party before the reader is paid for it.",
      Minor:
        "Minor when the reader is barred from showing their own work, for example in a portfolio.",
    },
  },
  {
    id: "uncapped-indemnity",
    kind: "default",
    enabledByDefault: true,
    title: "Uncapped indemnity or unlimited liability on me",
    description:
      "A clause makes the reader pay for the other party's losses, claims or legal costs, makes the reader responsible for injuries or for someone else breaking the agreement, or leaves the reader's liability with no limit or a higher limit than the other party's.",
    tiers: {
      Severe:
        "Severe when the reader indemnifies the other party without a cap, or for the other party's own acts.",
      Moderate:
        "Moderate when the reader's liability is capped but the other party's is not, or the reader's cap exceeds what the agreement is worth.",
      Minor:
        "Minor when indemnity is mutual with narrow carve-outs.",
    },
  },
  {
    id: "non-compete",
    kind: "default",
    enabledByDefault: true,
    title: "A non-compete or non-solicit that limits where else I can work",
    description:
      "A clause bars the reader, during or after the agreement, from working for others, working in their field, or approaching the other party's customers or staff.",
    tiers: {
      Severe:
        "Severe when the reader is barred from working for others, or in their field, during or after the agreement.",
      Moderate:
        "Moderate when the reader is barred from soliciting the other party's customers for a fixed period.",
      Minor:
        "Minor when the reader is barred from soliciting the other party's own employees.",
    },
  },
  {
    id: "discretionary-payment",
    kind: "default",
    enabledByDefault: true,
    title: "Payment that depends on the other party's discretion or on a third party paying first",
    description:
      "A clause lets the other party decide whether or when the reader is paid, or whether the reader's work is good enough to accept, makes the reader's payment wait on someone else paying first, or sets a late due date for the reader's payment.",
    tiers: {
      Severe:
        "Severe when payment to the reader depends on acceptance at the other party's sole discretion, or on the other party being paid by someone else first (\"pay when paid\").",
      Moderate:
        "Moderate when payment is due more than 30 days after the reader invoices.",
      Minor:
        "Minor when paperwork rules delay payment, such as invoices accepted only on a fixed day.",
    },
  },
  {
    id: "termination-without-pay",
    kind: "default",
    enabledByDefault: true,
    title: "Termination without notice, or without pay for work already done",
    description:
      "A clause lets the other party end the agreement without notice, or without paying the reader for work already done or in progress. A renewal, or the reader's own notice to cancel, is not the other party ending the agreement. A right to end that both parties share equally, such as employment either side can end at any time, is not a match unless the clause says work already done goes unpaid. A right to end on seven days' notice or more is not a match either, unless the clause says work already done goes unpaid.",
    tiers: {
      Severe:
        "Severe when the other party can end the agreement and owe nothing for work in progress or delivered.",
      Moderate:
        "Moderate when the other party can end the agreement without notice but must pay for work done, or owes no cancellation fee when it ends the agreement on its own.",
      Minor:
        "Minor when the notice period is under seven days.",
    },
  },
  {
    id: "auto-renewal",
    kind: "offered",
    enabledByDefault: true,
    title: "Auto-renewal",
    description:
      "A clause renews or extends the agreement, or a charge under it, automatically unless the reader acts, such as giving notice by a deadline.",
    tiers: {
      Moderate:
        "Moderate when the agreement or a charge renews unless the reader acts.",
    },
  },
  {
    id: "arbitration",
    kind: "offered",
    enabledByDefault: true,
    title: "Arbitration or class-action waiver",
    description:
      "A clause sends disputes to arbitration instead of a court, or bars the reader from joining a class or group action.",
    tiers: {
      Moderate:
        "Moderate when disputes go to arbitration in a place far from the reader, which raises the cost of pursuing a claim.",
      Minor:
        "Minor when the reader gives up joining a class action.",
    },
  },
  {
    id: "unilateral-changes",
    kind: "offered",
    enabledByDefault: true,
    title: "Unilateral changes to terms",
    description:
      "A clause lets the other party change the agreement or its rules without the reader's consent.",
    tiers: {
      Moderate:
        "Moderate when the other party can change the agreement without the reader's consent.",
    },
  },
  {
    id: "late-fees",
    kind: "offered",
    enabledByDefault: true,
    title: "Late fees and penalties on me",
    description:
      "A clause makes the reader pay a fee, interest or penalty for paying late or missing a deadline.",
    tiers: {
      Moderate:
        "Moderate when the reader pays a fee or penalty for missing a deadline.",
    },
  },
  {
    id: "fee-escalators",
    kind: "offered",
    enabledByDefault: true,
    title: "Fee escalators",
    description:
      "A clause raises a price, rate, rent or charge the reader pays, automatically or at the other party's choice.",
    tiers: {
      Minor:
        "Minor when a price the reader pays rises automatically or at the other party's choice.",
    },
  },
  {
    id: "client-liability-cap",
    kind: "offered",
    enabledByDefault: true,
    title: "A cap on what the other party has to pay me if it breaks the agreement",
    description:
      "A clause limits what the other party has to pay the reader if it breaks the agreement or causes the reader a loss, for example to the fees the reader paid or to a fixed sum.",
    tiers: {
      Moderate:
        "Moderate when the other party's liability to the reader has a cap.",
    },
  },
];

/**
 * The first five product red lines, the only defaults before CONTEXT.md D18. The fixture contracts
 * and the five-red-line eval run are built against these.
 */
export function firstFiveRedLines(): ProductRedLine[] {
  return PRODUCT_RED_LINES.filter((redLine) => redLine.kind === "default");
}

/** The red lines switched on for a new reader, and for a check made without an account. */
export function defaultEnabledRedLines(): ProductRedLine[] {
  return PRODUCT_RED_LINES.filter((redLine) => redLine.enabledByDefault);
}
