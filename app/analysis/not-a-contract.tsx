import { NOT_A_CONTRACT_COPY } from "../../lib/copy/not-a-contract.ts";

/**
 * Tells the reader the text doesn't read like a contract (lib/intake/contract-signals.ts). A note,
 * not a refusal: Redline still checks the text, because the scan is a pattern count and an odd
 * contract can fall short of it.
 */
export function NotAContract({ when }: { when: "preview" | "result" }) {
  return (
    <div className="not-a-contract" role="note">
      <p className="not-a-contract-heading">{NOT_A_CONTRACT_COPY.heading}</p>
      <p>{NOT_A_CONTRACT_COPY[when]}</p>
    </div>
  );
}
