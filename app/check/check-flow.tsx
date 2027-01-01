"use client";

import Link from "next/link";
import { Brand, brand } from "../brand";
import { useId, useRef, useState, type FormEvent } from "react";
import { RUN_ERROR_MESSAGES, type SavedState } from "../../lib/analysis/run.ts";
import { looksLikeContract } from "../../lib/intake/contract-signals.ts";
import { findPartyCandidates } from "../../lib/intake/parties.ts";
import { CONTRACT_FILE_ACCEPT } from "../../lib/intake/formats.ts";
import { OCR_COPY, OCR_FAILURE_MESSAGES } from "../../lib/intake/ocr-copy.ts";
import { INTAKE_REFUSAL_MESSAGES, normalisePastedText } from "../../lib/intake/text-file.ts";
import { checkTitle, MAX_TITLE_CHARS, suggestTitle } from "../../lib/intake/title.ts";
import { CheckError } from "../analysis/check-error.tsx";
import { NotAContract } from "../analysis/not-a-contract.tsx";
import { QuestionBox } from "../analysis/question-box.tsx";
import { ReadingDesk } from "../analysis/reading-desk.tsx";
import { ChangeParty } from "./change-party.tsx";
import { chosenParty, NO_PARTY, partyFocusId, PartyPicker, partyProblem, type PartyChoice, type PartyProblem } from "./party-picker.tsx";
import { postCheck, type CheckResult } from "./post-check.ts";
import { chosenIds, initialChoice, PICKER_COPY, RedLinePicker, type PickableRedLine } from "./red-line-picker.tsx";

type Stage =
  | {
      kind: "intake";
      refusal: string | null;
      /** The name of the file being read in the browser, while it is read. */
      reading: string | null;
      /** True when the refusal was a scanned PDF and the reader may choose to read it with OCR. */
      ocrOffer?: boolean;
      /** Progress text while OCR runs. */
      ocrProgress?: string | null;
    }
  | {
      kind: "preview";
      text: string;
      /** Party names found in the opening of the text, offered to pick from. */
      candidates: string[];
      /** False when the text doesn't read like a contract; the reader sees a note and can still check it. */
      isContract: boolean;
      source: "file" | "paste" | "ocr";
      error: string | null;
      running: boolean;
    }
  | { kind: "result"; text: string; candidates: string[]; result: CheckResult };

type Props = {
  accountsOpen: boolean;
  /** Signed in, the result is stored, so the reader names it first (story 5). Signed out, nothing is stored and no title is asked for. */
  signedIn?: boolean;
  /**
   * The red lines this check can use, with the ones that start switched on (CONTEXT.md D18): the
   * product red lines when signed out, the saved list when signed in. Null when a signed-in
   * reader's list couldn't be loaded: no picker is shown, and the server uses the saved list.
   */
  redLines?: PickableRedLine[] | null;
};

/** The box a reader without an account ticks before a check runs (QUESTIONS Q3, review conflict 3). */
export const ACKNOWLEDGE_COPY = {
  label:
    "I understand redline isn't legal advice, and that the text of this contract is sent to an AI model service to be checked.",
  problem: "Tick the box first. redline won't check the contract until you do.",
} as const;

/**
 * The words beside a tick box. The label is a flex row, so the text needs one element of its own:
 * without it, each styled "redline" splits the sentence into separate columns.
 */
export function AcknowledgeText({ text }: { text: string }) {
  return <span>{brand(text)}</span>;
}

export const TITLE_FIELD_COPY = {
  label: "Title",
  hint: "Your library lists the contract under this title.",
} as const;

/**
 * Loads the file readers (and, through them, the PDF and Word parsers) only when a file is chosen.
 * The `typeof window` test is settled at build time, so the server build of this page never
 * reaches the import and the parsers stay out of the server bundle.
 */
function loadFileReader() {
  return typeof window !== "undefined"
    ? import("../../lib/intake/file.ts")
    : Promise.reject(new Error("Files are read in the browser."));
}

/** Choose or paste, see the text, pick or type your party, check, then the result. */
export function CheckFlow({ accountsOpen, signedIn = false, redLines = null }: Props) {
  const [stage, setStage] = useState<Stage>({ kind: "intake", refusal: null, reading: null });
  const [pasted, setPasted] = useState("");
  const [choice, setChoice] = useState<PartyChoice>(NO_PARTY);
  const [partyError, setPartyError] = useState<PartyProblem | null>(null);
  const [title, setTitle] = useState("");
  const [titleError, setTitleError] = useState<string | null>(null);
  const [acknowledged, setAcknowledged] = useState(false);
  const [acknowledgeError, setAcknowledgeError] = useState(false);
  const [chosen, setChosen] = useState<Set<string>>(() => initialChoice(redLines ?? []));
  const [noneChosen, setNoneChosen] = useState(false);
  const [ocrChecked, setOcrChecked] = useState(false);
  const [ocrCheckError, setOcrCheckError] = useState(false);
  /** The scanned PDF the reader may choose to read with OCR. Kept in memory only, never sent. */
  const scannedFile = useRef<File | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  /** Counts file choices, so a slow read that a newer choice replaced is ignored. */
  const readCount = useRef(0);
  const ids = { file: useId(), paste: useId(), party: useId(), title: useId(), ack: useId(), ocr: useId(), redLines: useId() };

  function showPreview(text: string, source: "file" | "paste" | "ocr") {
    const candidates = findPartyCandidates(text);
    setStage({ kind: "preview", text, candidates, isContract: looksLikeContract(text), source, error: null, running: false });
    setChoice(NO_PARTY);
    setPartyError(null);
    setTitle(suggestTitle(text));
    setTitleError(null);
    setAcknowledged(false);
    setAcknowledgeError(false);
    setOcrChecked(false);
    setOcrCheckError(false);
  }

  function refuse(message: string, offerOcr = false) {
    if (!offerOcr) scannedFile.current = null;
    setStage({ kind: "intake", refusal: message, reading: null, ocrOffer: offerOcr, ocrProgress: null });
    if (fileInput.current) fileInput.current.value = "";
  }

  /** The reader chose to read a scanned PDF with text recognition. Runs in the browser only. */
  async function readScan() {
    const file = scannedFile.current;
    if (!file) return;
    const read = ++readCount.current;
    const current = () => read === readCount.current;
    setStage({ kind: "intake", refusal: null, reading: null, ocrOffer: false, ocrProgress: OCR_COPY.starting });
    const { ocrPdf } = await import("../../lib/intake/ocr.ts");
    const result = await ocrPdf(await file.arrayBuffer(), (page, total) => {
      if (current()) {
        setStage({ kind: "intake", refusal: null, reading: null, ocrOffer: false, ocrProgress: OCR_COPY.working(page, total) });
      }
    });
    if (!current()) return;
    if (!result.ok) return refuse(OCR_FAILURE_MESSAGES[result.reason]);
    scannedFile.current = null;
    showPreview(result.text, "ocr");
  }

  /**
   * Reads the chosen file here in the browser. Accepted text goes to the preview; a refused file
   * shows its message in place and nothing is kept or sent.
   */
  async function onFile(files: FileList | null) {
    const file = files?.[0];
    if (!file) return;
    const read = ++readCount.current;
    setStage({ kind: "intake", refusal: null, reading: file.name });
    const current = () => read === readCount.current;
    await loadFileReader()
      .then(({ takeContractFile }) =>
        takeContractFile(file, {
          onText: (text) => current() && showPreview(text, "file"),
          onRefused: (message, reason) => {
            if (!current()) return;
            scannedFile.current = reason === "scanned" ? file : null;
            refuse(message, reason === "scanned");
          },
        }),
      )
      .catch(() => current() && refuse("redline couldn't read that file. Try again, or paste the text below."));
  }

  function startOver() {
    readCount.current += 1;
    scannedFile.current = null;
    setStage({ kind: "intake", refusal: null, reading: null });
    setChoice(NO_PARTY);
    setPartyError(null);
    if (fileInput.current) fileInput.current.value = "";
  }

  async function analyse(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (stage.kind !== "preview" || stage.running) return;
    let checkedTitle: string | null = null;
    if (signedIn) {
      const titleCheck = checkTitle(title);
      if (!titleCheck.ok) {
        setTitleError(RUN_ERROR_MESSAGES[titleCheck.code]);
        document.getElementById(ids.title)?.focus();
        return;
      }
      setTitleError(null);
      checkedTitle = titleCheck.title;
    }
    const problem = partyProblem(choice, stage.candidates);
    if (problem) {
      setPartyError(problem);
      document.getElementById(partyFocusId(ids.party, choice, stage.candidates))?.focus();
      return;
    }
    setPartyError(null);
    const redLineIds = redLines ? chosenIds(redLines, chosen) : null;
    if (redLineIds !== null && redLineIds.length === 0) {
      setNoneChosen(true);
      document.getElementById(ids.redLines)?.focus();
      return;
    }
    setNoneChosen(false);
    if (stage.source === "ocr" && !ocrChecked) {
      setOcrCheckError(true);
      document.getElementById(ids.ocr)?.focus();
      return;
    }
    if (!signedIn && !acknowledged) {
      setAcknowledgeError(true);
      document.getElementById(ids.ack)?.focus();
      return;
    }
    const party = chosenParty(choice, stage.candidates);
    const { text, candidates, isContract, source } = stage;
    setStage({ ...stage, error: null, running: true });

    const body: Record<string, string | string[]> = { text, party };
    if (checkedTitle !== null) body.title = checkedTitle;
    if (redLineIds !== null) body.redLineIds = redLineIds;
    const outcome = await postCheck("/api/analyse", body);
    if (!outcome.ok) {
      setStage({ kind: "preview", text, candidates, isContract, source, error: outcome.message, running: false });
      return;
    }
    setStage({ kind: "result", text, candidates, result: outcome.result });
    window.scrollTo({ top: 0 });
  }

  /**
   * Checks the same text again as a different party and replaces the result. A saved document is
   * rerun from its stored text on the server; otherwise the text on this page is sent again.
   */
  async function rerun(party: string): Promise<string | null> {
    if (stage.kind !== "result") return null;
    const { text, candidates, result } = stage;
    // The same red lines as the check being changed, so only the party differs.
    const redLineIds = result.checkedRedLines.map((r) => r.id);
    const outcome =
      result.saved.kind === "saved"
        ? await postCheck(`/api/documents/${result.saved.documentId}/party`, { party, redLineIds })
        : await postCheck("/api/analyse", { text, party, redLineIds });
    if (!outcome.ok) return outcome.message;
    setStage({ kind: "result", text, candidates, result: outcome.result });
    return null;
  }

  if (stage.kind === "result") {
    const saved = stage.result.saved;
    return (
      <>
        <div className="check-intro">
          <h1 className="check-title">{stage.result.title}</h1>
          <SavedLine saved={stage.result.saved} accountsOpen={accountsOpen} />
          <ChangeParty candidates={stage.candidates} currentParty={stage.result.party} rerun={rerun} />
        </div>
        <ReadingDesk
          storedText={stage.text}
          party={stage.result.party}
          flags={stage.result.flags}
          receipt={stage.result.receipt}
          checkedRedLines={stage.result.checkedRedLines}
          // A saved result is asked about from its stored text, and the questions are kept with it.
          // Otherwise the text on this page is sent with each question and nothing is kept.
          questions={
            <QuestionBox
              key={saved.kind === "saved" ? saved.documentId : "not-saved"}
              storedText={stage.text}
              party={stage.result.party}
              endpoint={
                saved.kind === "saved"
                  ? { url: `/api/documents/${saved.documentId}/questions`, body: {} }
                  : { url: "/api/questions", body: { text: stage.text, party: stage.result.party } }
              }
              kept={saved.kind === "saved"}
            />
          }
        />
        <p className="check-again">
          <button type="button" className="action" onClick={startOver}>
            Check another contract
          </button>
        </p>
      </>
    );
  }

  if (stage.kind === "preview") {
    const paragraphs = stage.text.split("\n\n");
    return (
      <>
        <div className="check-intro">
          <h1 className="check-title">Is this the right contract?</h1>
          <p className="check-lead">
            This is the text <Brand /> will check. Every sentence it quotes comes from here, word for word.
          </p>
        </div>
        <div className="check-columns">
          <section
            className="text-preview"
            tabIndex={0}
            aria-label="The contract text redline will check"
          >
            {paragraphs.map((paragraph, i) => (
              <p key={i}>{paragraph}</p>
            ))}
          </section>

          <form className="check-form" onSubmit={analyse} noValidate>
            {stage.isContract ? null : <NotAContract when="preview" />}
            {stage.error ? <CheckError message={stage.error} /> : null}
            {signedIn ? (
              <div className="field">
                <label htmlFor={ids.title}>{TITLE_FIELD_COPY.label}</label>
                <input
                  id={ids.title}
                  type="text"
                  name="title"
                  value={title}
                  maxLength={MAX_TITLE_CHARS}
                  autoComplete="off"
                  disabled={stage.running}
                  aria-invalid={titleError ? true : undefined}
                  aria-describedby={titleError ? `${ids.title}-hint ${ids.title}-error` : `${ids.title}-hint`}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    if (titleError && checkTitle(e.target.value).ok) setTitleError(null);
                  }}
                />
                <p id={`${ids.title}-hint`} className="field-hint">
                  {TITLE_FIELD_COPY.hint}
                </p>
                {titleError ? (
                  <p id={`${ids.title}-error`} className="field-error">
                    {titleError}
                  </p>
                ) : null}
              </div>
            ) : null}
            <PartyPicker
              idBase={ids.party}
              candidates={stage.candidates}
              choice={choice}
              onChange={(next) => {
                setChoice(next);
                if (partyError) setPartyError(partyProblem(next, stage.candidates));
              }}
              problem={partyError}
              disabled={stage.running}
            />
            {redLines ? (
              <RedLinePicker
                idBase={ids.redLines}
                redLines={redLines}
                chosen={chosen}
                onChange={(next) => {
                  setChosen(next);
                  if (next.size > 0) setNoneChosen(false);
                }}
                signedIn={signedIn}
                problem={noneChosen}
                disabled={stage.running}
              />
            ) : signedIn ? (
              <p className="field-hint" role="note">
                {PICKER_COPY.unavailable}
              </p>
            ) : null}
            {stage.source === "ocr" ? (
              <div className="field">
                <p className="field-hint" role="note">
                  {brand(OCR_COPY.notice)}
                </p>
                <label htmlFor={ids.ocr} className="check-acknowledge">
                  <input
                    id={ids.ocr}
                    type="checkbox"
                    name="ocr-compared"
                    checked={ocrChecked}
                    disabled={stage.running}
                    required
                    aria-invalid={ocrCheckError ? true : undefined}
                    aria-describedby={ocrCheckError ? `${ids.ocr}-error` : undefined}
                    onChange={(e) => {
                      setOcrChecked(e.target.checked);
                      if (e.target.checked) setOcrCheckError(false);
                    }}
                  />{" "}
                  <AcknowledgeText text={OCR_COPY.acknowledge} />
                </label>
                {ocrCheckError ? (
                  <p id={`${ids.ocr}-error`} className="field-error">
                    {brand(OCR_COPY.acknowledgeProblem)}
                  </p>
                ) : null}
              </div>
            ) : null}
            {signedIn ? null : (
              <div className="field">
                <label htmlFor={ids.ack} className="check-acknowledge">
                  <input
                    id={ids.ack}
                    type="checkbox"
                    name="acknowledge"
                    checked={acknowledged}
                    disabled={stage.running}
                    required
                    aria-invalid={acknowledgeError ? true : undefined}
                    aria-describedby={acknowledgeError ? `${ids.ack}-error` : undefined}
                    onChange={(e) => {
                      setAcknowledged(e.target.checked);
                      if (e.target.checked) setAcknowledgeError(false);
                    }}
                  />{" "}
                  <AcknowledgeText text={ACKNOWLEDGE_COPY.label} />
                </label>
                {acknowledgeError ? (
                  <p id={`${ids.ack}-error`} className="field-error">
                    {brand(ACKNOWLEDGE_COPY.problem)}
                  </p>
                ) : null}
              </div>
            )}
            <button type="submit" className="action" disabled={stage.running}>
              {stage.running ? "Checking…" : "Check the contract"}
            </button>
            <p className="check-status" role="status">
              {stage.running
                ? "Checking the contract against your redlines. This can take a minute or two."
                : ""}
            </p>
            <button type="button" className="quiet-button" onClick={startOver} disabled={stage.running}>
              Use a different contract
            </button>
          </form>
        </div>
      </>
    );
  }

  return (
    <>
      <div className="check-intro">
        <h1 className="check-title">Check a contract</h1>
        <p className="check-lead">
          Choose a PDF, Word (.docx) or .txt file, or paste the contract&apos;s text. Your file stays
          on your computer. <Brand /> sends only the text.
        </p>
      </div>
      <div className="check-sheet check-intake">
        {stage.refusal ? (
          <p className="account-error" role="alert">
            {brand(stage.refusal)}
          </p>
        ) : null}
        {stage.ocrOffer ? (
          <div className="field">
            <p className="field-hint">{brand(OCR_COPY.offer)}</p>
            <button type="button" className="action action-secondary" onClick={() => void readScan()}>
              {OCR_COPY.button}
            </button>
          </div>
        ) : null}
        {stage.ocrProgress ? (
          <p className="check-status" role="status">
            {stage.ocrProgress}
          </p>
        ) : null}
        <div className="field">
          <label htmlFor={ids.file}>Choose a file</label>
          <input
            ref={fileInput}
            id={ids.file}
            type="file"
            accept={CONTRACT_FILE_ACCEPT}
            className="file-input"
            disabled={stage.reading !== null}
            aria-describedby={`${ids.file}-status`}
            onChange={(e) => void onFile(e.target.files)}
          />
          <p id={`${ids.file}-status`} className="check-status" role="status">
            {stage.reading ? `Reading ${stage.reading}…` : ""}
          </p>
        </div>
        <form
          className="paste-form"
          onSubmit={(e) => {
            e.preventDefault();
            const result = normalisePastedText(pasted);
            if (result.ok) showPreview(result.text, "paste");
            else refuse(INTAKE_REFUSAL_MESSAGES[result.reason]);
          }}
        >
          <div className="field">
            <label htmlFor={ids.paste}>Or paste the text</label>
            <textarea
              id={ids.paste}
              rows={8}
              value={pasted}
              onChange={(e) => setPasted(e.target.value)}
            />
          </div>
          <button type="submit" className="action action-secondary">
            Use this text
          </button>
        </form>
      </div>
    </>
  );
}

function SavedLine({ saved, accountsOpen }: { saved: SavedState; accountsOpen: boolean }) {
  if (saved.kind === "saved") {
    return (
      <p className="saved-line">
        Saved to your account.{" "}
        <Link href={`/documents/${saved.documentId}`}>Open the saved copy</Link>
      </p>
    );
  }
  if (saved.kind === "save_failed") {
    return (
      <p className="saved-line" role="alert">
        <Brand /> couldn&apos;t save this result, so it won&apos;t be in your library. The result below is complete.
      </p>
    );
  }
  if (!accountsOpen) {
    return <p className="saved-line"><Brand /> isn&apos;t keeping this result. Accounts aren&apos;t open yet.</p>;
  }
  return (
    <p className="saved-line">
      <Brand /> isn&apos;t keeping this result. <Link href="/sign-up">Create an account</Link> to keep it.
    </p>
  );
}
