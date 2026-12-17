// The reader's red lines, as they read on the page (spec stories 11 to 19). Presentational: the
// switch, form and delete state for each row, and what happens on a click, come from the caller,
// so this renders on the server in tests with no browser.

import type { ReactNode } from "react";
import { TIERS } from "../../lib/red-lines/defaults.ts";
import type { StoredRedLine } from "../../lib/red-lines/store.ts";
import { draftFrom } from "../../lib/red-lines/validation.ts";
import { EDIT_COPY } from "./edit-copy.ts";
import { CLOSED, IDLE, type ConfirmEvent, type ConfirmState, type FormEvent, type FormState } from "./edit-state.ts";
import { RedLineForm } from "./red-line-form.tsx";
import { shownEnabled, SWITCH_COPY, type SwitchEvent, type SwitchState } from "./switch-state.ts";

export const RED_LINES_COPY = {
  title: "Your red lines",
  lead: "Redline checks a contract only against the red lines you've switched on. Switch one off and it stops flagging that risk.",
  productHeading: "The eleven Redline comes with",
  productNote: "Every new account starts with all eleven switched on. Switch off any you don't want checked.",
  ownHeading: "Red lines you wrote",
  details: "What it looks for",
  matches: "What matches",
  count: (on: number, total: number) => `${on} of ${total} switched on.`,
  noneOn: "Everything is switched off, so Redline can't check a contract until you switch at least one on.",
  loadFailed: "Redline couldn't load your red lines. Reload the page to try again.",
} as const;

/**
 * Whether the description adds anything beyond the title and tier sentences. Every product red
 * line's description is its "Matches when" sentence (CONTEXT.md D20), so all eleven show it; a
 * reader's own red line can repeat its title or tier text, and then it is not shown twice.
 */
export function showsDescription(redLine: Pick<StoredRedLine, "title" | "description" | "tiers">): boolean {
  if (redLine.description === `${redLine.title}.`) return false;
  const tierTexts = Object.values(redLine.tiers).filter((text): text is string => typeof text === "string");
  return !tierTexts.every((text) => redLine.description.includes(text));
}

/** Ids inside one red line's row, so the editor can move focus to them. */
export function rowIds(rowId: string) {
  const base = `red-line-${rowId}`;
  return {
    title: base,
    edit: `${base}-edit`,
    delete: `${base}-delete`,
    form: `${base}-form`,
    deleteWarning: `${base}-delete-warning`,
  };
}

/** Editing and deleting, for a row. Left out, the row shows only its switch and details. */
export type RowEditing = {
  formOf: (redLine: StoredRedLine) => FormState;
  sendForm: (redLine: StoredRedLine, event: FormEvent) => void;
  deleteOf: (redLine: StoredRedLine) => ConfirmState;
  sendDelete: (redLine: StoredRedLine, event: ConfirmEvent) => void;
};

type RowProps = {
  redLine: StoredRedLine;
  state: SwitchState;
  send: (redLine: StoredRedLine, event: SwitchEvent) => void;
  editing?: RowEditing;
};

export function RedLineItem({ redLine, state, send, editing }: RowProps) {
  const on = shownEnabled(state);
  const ids = rowIds(redLine.rowId);
  const titleId = ids.title;
  const warningId = `${titleId}-warning`;
  const confirming = state.kind === "confirming_off";
  const saving = state.kind === "saving";
  const form = editing ? editing.formOf(redLine) : CLOSED;
  const del = editing ? editing.deleteOf(redLine) : IDLE;
  const busy = form.kind !== "closed" || del.kind !== "idle";

  return (
    <li className="red-line-item">
      <div className="red-line-head">
        <h3 className="red-line-title" id={titleId}>
          {redLine.title}
        </h3>
        <button
          type="button"
          role="switch"
          aria-checked={on}
          aria-labelledby={titleId}
          aria-describedby={confirming ? warningId : undefined}
          className="switch"
          disabled={saving}
          onClick={() => send(redLine, { type: "toggle" })}
        >
          <span className="switch-track" aria-hidden="true">
            <span className="switch-thumb" />
          </span>
          <span className="switch-word" aria-hidden="true">
            {saving ? SWITCH_COPY.saving : on ? SWITCH_COPY.on : SWITCH_COPY.off}
          </span>
        </button>
      </div>

      {confirming ? (
        <div className="red-line-warning">
          <p id={warningId} role="alert">
            {SWITCH_COPY.warning}
          </p>
          <div className="red-line-warning-actions">
            <button type="button" className="action action-secondary" onClick={() => send(redLine, { type: "confirm_off" })}>
              {SWITCH_COPY.confirm}
            </button>
            <button type="button" className="quiet-button" onClick={() => send(redLine, { type: "cancel_off" })}>
              {SWITCH_COPY.cancel}
            </button>
          </div>
        </div>
      ) : null}

      {state.kind === "idle" && state.error ? (
        <p className="account-error" role="alert">
          {state.error}
        </p>
      ) : null}

      {editing && form.kind !== "closed" ? (
        <RedLineForm
          idBase={ids.form}
          heading={EDIT_COPY.editHeading}
          headingLevel={3}
          state={form}
          submitLabel={EDIT_COPY.save}
          send={(event) => editing.sendForm(redLine, event)}
        />
      ) : (
      <details className="red-line-details">
        <summary>{RED_LINES_COPY.details}</summary>
        {showsDescription(redLine) ? (
          <>
            <p className="red-line-label">{RED_LINES_COPY.matches}</p>
            <p className="red-line-text">{redLine.description}</p>
          </>
        ) : null}
        <dl className="red-line-tiers">
          {TIERS.filter((tier) => redLine.tiers[tier]).map((tier) => (
            <div key={tier} className="red-line-tier">
              <dt>{tier}</dt>
              <dd>{redLine.tiers[tier]}</dd>
            </div>
          ))}
        </dl>
      </details>
      )}

      {editing && form.kind === "closed" ? (
        <div className="red-line-actions">
          <button
            type="button"
            id={ids.edit}
            className="quiet-button"
            disabled={busy}
            onClick={() =>
              editing.sendForm(redLine, {
                type: "open",
                draft: draftFrom({ title: redLine.title, description: redLine.description, tiers: redLine.tiers }),
              })
            }
          >
            {EDIT_COPY.edit}
            <span className="visually-hidden"> {redLine.title}</span>
          </button>
          <button
            type="button"
            id={ids.delete}
            className="quiet-button"
            disabled={busy}
            aria-describedby={del.kind === "confirming" ? ids.deleteWarning : undefined}
            onClick={() => editing.sendDelete(redLine, { type: "ask" })}
          >
            {del.kind === "working" ? EDIT_COPY.deleting : EDIT_COPY.delete}
            <span className="visually-hidden"> {redLine.title}</span>
          </button>
        </div>
      ) : null}

      {editing && del.kind === "confirming" ? (
        <div className="red-line-warning">
          <p id={ids.deleteWarning} role="alert" tabIndex={-1}>
            {redLine.kind === "reader" ? EDIT_COPY.deleteWarningOwn : EDIT_COPY.deleteWarningProduct}
          </p>
          <div className="red-line-warning-actions">
            <button type="button" className="action action-secondary" onClick={() => editing.sendDelete(redLine, { type: "confirm" })}>
              {EDIT_COPY.deleteConfirm}
            </button>
            <button type="button" className="quiet-button" onClick={() => editing.sendDelete(redLine, { type: "cancel" })}>
              {EDIT_COPY.deleteCancel}
            </button>
          </div>
        </div>
      ) : null}

      {editing && del.kind === "idle" && del.failed ? (
        <p className="account-error" role="alert">
          {EDIT_COPY.deleteFailed}
        </p>
      ) : null}
    </li>
  );
}

type ListProps = {
  redLines: readonly StoredRedLine[];
  stateOf: (redLine: StoredRedLine) => SwitchState;
  send: (redLine: StoredRedLine, event: SwitchEvent) => void;
  editing?: RowEditing;
  /** Rendered at the foot of the sheet: the add form and restore control. */
  footer?: ReactNode;
};

/**
 * Every red line the reader has: the eleven product red lines first, as one group (the default and
 * offered kinds are no longer treated differently, CONTEXT.md D18), then their own.
 */
export function RedLineList({ redLines, stateOf, send, editing, footer }: ListProps) {
  const groups = [
    { key: "product", kinds: ["default", "offered"], heading: RED_LINES_COPY.productHeading, note: RED_LINES_COPY.productNote },
    { key: "reader", kinds: ["reader"], heading: RED_LINES_COPY.ownHeading, note: null },
  ] as const;
  const on = redLines.filter((redLine) => shownEnabled(stateOf(redLine))).length;

  return (
    <>
      <p className="red-line-count" role="status">
        {RED_LINES_COPY.count(on, redLines.length)}
        {on === 0 && redLines.length > 0 ? ` ${RED_LINES_COPY.noneOn}` : null}
      </p>
      <div className="check-sheet red-line-sheet">
        {groups.map((group) => {
          const items = redLines.filter((redLine) => (group.kinds as readonly string[]).includes(redLine.kind));
          if (items.length === 0) return null;
          const headingId = `red-lines-${group.key}`;
          return (
            <section key={group.key} className="red-line-group" aria-labelledby={headingId}>
              <h2 id={headingId}>{group.heading}</h2>
              {group.note ? <p className="red-line-note">{group.note}</p> : null}
              <ul className="red-line-items">
                {items.map((redLine) => (
                  <RedLineItem key={redLine.rowId} redLine={redLine} state={stateOf(redLine)} send={send} editing={editing} />
                ))}
              </ul>
            </section>
          );
        })}
        {footer}
      </div>
    </>
  );
}
