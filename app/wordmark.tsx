import Link from "next/link";

const LETTERS = "redline".split("");

/**
 * The redline wordmark: lowercase, one word. Its letters rise in, then a red line strikes
 * through them (globals.css, "Night theme"). Reduced motion shows it already struck.
 */
export function Wordmark() {
  return (
    <Link href="/" className="wordmark" aria-label="redline home page">
      <span aria-hidden="true">
        {LETTERS.map((letter, i) => (
          <span key={i} className="wordmark-letter" style={{ animationDelay: `${i * 0.06}s` }}>
            {letter}
          </span>
        ))}
      </span>
      <span className="wordmark-strike" aria-hidden="true" />
    </Link>
  );
}
