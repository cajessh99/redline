"use client";

import { useState } from "react";
import FlaggedPage from "./flagged-page";
import { flags, receipt } from "./sample";

// "Try it": one panel that holds the sample contract with its tabs and the ranked answer for every
// redline. Both views stay in the page (so they print, and read without script); the one not shown
// is faded out in the same space, and the switch cross-fades between them.

const VIEWS = [
  {
    key: "contract",
    label: "The contract",
    text: "Choose a tab at the edge of the page to pull out its flag: what the clause does, the sentence it came from, and wording you could ask for instead.",
  },
  {
    key: "answer",
    label: "Every redline gets an answer",
    text: "Flags come first, Severe before Moderate before Minor. A redline with no match still gets a line of its own, showing the sentence that covers it or \u201credline found no sentence about this.\u201d",
  },
];

export default function TrySample() {
  const [view, setView] = useState("contract");

  return (
    <div className="try" data-view={view}>
      <div className="try-text">
        <div className="try-switch" role="tablist" aria-label="Sample result">
          {VIEWS.map((v) => (
            <button
              key={v.key}
              type="button"
              role="tab"
              id={`try-tab-${v.key}`}
              aria-selected={view === v.key}
              aria-controls={`try-view-${v.key}`}
              className="try-switch-button"
              onClick={() => setView(v.key)}
            >
              {v.label}
            </button>
          ))}
        </div>
        <div className="try-captions">
          {VIEWS.map((v) => (
            <p key={v.key} className="try-caption" aria-hidden={view !== v.key}>
              {v.text}
            </p>
          ))}
        </div>
        {view === "contract" ? (
          <button type="button" className="action action-secondary try-next" onClick={() => setView("answer")}>
            See every answer
          </button>
        ) : (
          <button type="button" className="action action-secondary try-next" onClick={() => setView("contract")}>
            Back to the contract
          </button>
        )}
      </div>

      <div className="try-stage">
        <div
          id="try-view-contract"
          role="tabpanel"
          aria-labelledby="try-tab-contract"
          className="try-view desk"
          inert={view !== "contract" ? true : undefined}
        >
          <FlaggedPage />
        </div>
        <div
          id="try-view-answer"
          role="tabpanel"
          aria-labelledby="try-tab-answer"
          className="try-view"
          inert={view !== "answer" ? true : undefined}
        >
          <ol className="result" aria-label="Result for the sample contract">
            {flags.map((f) => (
              <li key={f.key} className="result-row" data-tier={f.tier.toLowerCase()}>
                <span className="stamp">{f.tier}</span>
                <span className="result-line">{f.redLine}</span>
                <q className="result-source">{f.source}</q>
              </li>
            ))}
            {receipt.map((r) => (
              <li key={r} className="result-row result-receipt">
                <span className="stamp stamp-plain">No flag</span>
                <span className="result-line">{r}</span>
                <span className="result-source">redline found no sentence about this.</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}
