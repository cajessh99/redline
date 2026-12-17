// The notice a reader sees when the text doesn't read like a contract (lib/intake/contract-signals.ts),
// on the check page before the check runs and above the result after it. Run through the humanizer
// skill; checked for banned words in tests.

export const NOT_A_CONTRACT_COPY = {
  heading: "This doesn't look like a contract",
  /** Before the check runs. The reader can still go ahead. */
  preview:
    "Redline couldn't find the usual parts of a contract, such as named parties, promises each side makes, payment terms or how it ends. Check that you picked the right file. You can still run the check if this is the document you meant.",
  /** Above the result. */
  result:
    "Redline couldn't find the usual parts of a contract in this document, so your red lines had little to match. Read any \u201cno flag\u201d below with that in mind.",
} as const;
