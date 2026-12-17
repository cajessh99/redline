// The eleven redlines every check uses, as a reader sees them (CONTEXT.md D22). Read only: nobody
// switches, rewords or adds a redline. Each shows what it matches and its tiers, word for word from
// PRD.md section 5.

import { PRODUCT_RED_LINES, TIERS, type RedLine } from "../../lib/red-lines/defaults.ts";

export const REDLINES_PAGE_COPY = {
  title: "What redline checks",
  lead: "redline checks every contract against these eleven redlines. You don't need to pick any: each one is checked every time, and a clause that matches none of them isn't flagged.",
  matches: "Matches when",
  tiers: "How serious",
} as const;

export function RedlineList({ redLines = PRODUCT_RED_LINES }: { redLines?: readonly RedLine[] }) {
  return (
    <ol className="redline-list">
      {redLines.map((redLine) => (
        <li key={redLine.id} className="redline-item">
          <h2 className="redline-title">{redLine.title}</h2>
          <p className="slip-label">{REDLINES_PAGE_COPY.matches}</p>
          <p className="redline-text">{redLine.description}</p>
          <p className="slip-label">{REDLINES_PAGE_COPY.tiers}</p>
          <dl className="redline-tiers">
            {TIERS.filter((tier) => redLine.tiers[tier]).map((tier) => (
              <div key={tier} className="redline-tier" data-tier={tier.toLowerCase()}>
                <dt>
                  <span className="stamp">{tier}</span>
                </dt>
                <dd>{redLine.tiers[tier]}</dd>
              </div>
            ))}
          </dl>
        </li>
      ))}
    </ol>
  );
}
