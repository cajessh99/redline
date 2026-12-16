"use client";

// The red lines a check uses, chosen on the check page before it runs (CONTEXT.md D18). A
// reader without an account starts from the product red lines switched on by default; a
// signed-in reader starts from their saved list. A choice here applies to this check only.

import Link from "next/link";

/** A red line the reader can switch on for this check. */
export type PickableRedLine = { id: string; title: string; enabled: boolean };

export const PICKER_COPY = {
  legend: "Red lines to check",
  hint: "Redline checks this contract only against the red lines switched on here. Switch off any you don't need.",
  savedListHint: "Changes here apply to this check only.",
  savedListLink: "Edit your saved list",
  count: (on: number, total: number) => `${on} of ${total} switched on`,
  allOn: "Switch all on",
  noneChosen: "Switch on at least one red line. Redline has nothing to check the contract against without one.",
  unavailable:
    "Redline couldn't load your red lines to show them here. A check uses the ones switched on in your saved list.",
} as const;

/** The ids switched on, in list order. */
export function chosenIds(redLines: readonly PickableRedLine[], chosen: ReadonlySet<string>): string[] {
  return redLines.filter((r) => chosen.has(r.id)).map((r) => r.id);
}

/** The ids a picker starts with: the red lines switched on in the list it was given. */
export function initialChoice(redLines: readonly PickableRedLine[]): Set<string> {
  return new Set(redLines.filter((r) => r.enabled).map((r) => r.id));
}

type Props = {
  idBase: string;
  redLines: readonly PickableRedLine[];
  chosen: ReadonlySet<string>;
  onChange: (next: Set<string>) => void;
  signedIn: boolean;
  problem: boolean;
  disabled: boolean;
};

export function RedLinePicker({ idBase, redLines, chosen, onChange, signedIn, problem, disabled }: Props) {
  const on = chosenIds(redLines, chosen).length;
  const hintId = `${idBase}-hint`;
  const errorId = `${idBase}-error`;

  function toggle(id: string, value: boolean) {
    const next = new Set(chosen);
    if (value) next.add(id);
    else next.delete(id);
    onChange(next);
  }

  return (
    <fieldset
      className="field red-line-picker"
      aria-describedby={problem ? `${hintId} ${errorId}` : hintId}
      aria-invalid={problem ? true : undefined}
    >
      <legend>{PICKER_COPY.legend}</legend>
      <p id={hintId} className="field-hint">
        {PICKER_COPY.hint}
        {signedIn ? (
          <>
            {" "}
            {PICKER_COPY.savedListHint} <Link href="/red-lines">{PICKER_COPY.savedListLink}</Link>
          </>
        ) : null}
      </p>
      <p className="picker-count" aria-live="polite">
        {PICKER_COPY.count(on, redLines.length)}
        {on < redLines.length ? (
          <>
            {" "}
            <button
              type="button"
              className="quiet-button"
              disabled={disabled}
              onClick={() => onChange(new Set(redLines.map((r) => r.id)))}
            >
              {PICKER_COPY.allOn}
            </button>
          </>
        ) : null}
      </p>
      <ul className="picker-list">
        {redLines.map((redLine, i) => {
          const inputId = i === 0 ? idBase : `${idBase}-${i}`;
          return (
            <li key={redLine.id}>
              <label htmlFor={inputId} className="picker-item">
                <input
                  id={inputId}
                  type="checkbox"
                  name="red-line"
                  value={redLine.id}
                  checked={chosen.has(redLine.id)}
                  disabled={disabled}
                  onChange={(e) => toggle(redLine.id, e.target.checked)}
                />{" "}
                {redLine.title}
              </label>
            </li>
          );
        })}
      </ul>
      {problem ? (
        <p id={errorId} className="field-error">
          {PICKER_COPY.noneChosen}
        </p>
      ) : null}
    </fieldset>
  );
}
