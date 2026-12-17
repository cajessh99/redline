// How the landing page names the eleven redlines (owner, 2026-12-17): short, general names, so a
// reader sees at a glance what gets checked. The page speaks to the reader as "you", never "I". The analysis, the eval and the judge keep the titles in
// defaults.ts unchanged, so the model reads the same words its scores were measured with.
import type { ProductRedLineId } from "./defaults.ts";

export const LANDING_NAMES: Record<ProductRedLineId, string> = {
  "ip-assignment": "Ownership of your work",
  "uncapped-indemnity": "Unlimited liability",
  "non-compete": "Limits on where else you can work",
  "discretionary-payment": "Conditions on getting paid",
  "termination-without-pay": "How the contract can end",
  "auto-renewal": "Automatic renewal",
  arbitration: "Arbitration and class-action waivers",
  "unilateral-changes": "Changes made without your consent",
  "late-fees": "Late fees and penalties",
  "fee-escalators": "Automatic fee increases",
  "client-liability-cap": "Limits on what you can recover",
};
