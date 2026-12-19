import { Fragment, type ReactNode } from "react";

// "redline" where it names the product is set in the wordmark's serif with a thin red underline,
// so it reads as a name, not a word (owner, 2026-12-17). Where "redline" means one of the checks
// ("a redline", "this redline", "redlines") it stays plain text. A possessive with no such word in
// front ("redline's server") is the product, so it is styled too.
const NAME = /(?<!\b(?:[Aa]|[Tt]his|[Nn]o|[Oo]ne|[Ee]ach|[Ee]very|[Yy]our|[Tt]hat) )\bredline\b(?!s\b| reviews\b| targets\b)/g;

/** Returns the text with every product-name "redline" wrapped in the brand style. */
export function brand(text: string): ReactNode {
  const parts: ReactNode[] = [];
  let last = 0;
  for (const match of text.matchAll(NAME)) {
    const at = match.index ?? 0;
    if (at > last) parts.push(text.slice(last, at));
    parts.push(
      <span className="brand-name" key={at}>
        redline
      </span>,
    );
    last = at + match[0].length;
  }
  if (parts.length === 0) return text;
  if (last < text.length) parts.push(text.slice(last));
  return <Fragment>{parts}</Fragment>;
}

/** The product name on its own, for use inside JSX text. */
export function Brand() {
  return <span className="brand-name">redline</span>;
}
