// The thirty questions for PRD T6, ten of each kind, written on 2026-12-24 before any was asked.
import { readFileSync } from "node:fs";
import type { QuestionAnswer } from "../../lib/analysis/answer.ts";
import { normaliseText } from "../../lib/intake/normalise.ts";
import { locate } from "./text.ts";

export type Question = { contract: number; question: string } & (
  | { kind: "answerable"; expectedSentence: string }
  | { kind: "outside" }
  /** absent: words that must not be in the contract, or the question may have an answer after all. */
  | { kind: "unanswerable"; absent: string[] }
);

export function loadQuestions(): Question[] {
  const raw = readFileSync(new URL("./questions.json", import.meta.url), "utf8");
  return (JSON.parse(raw) as { questions: Question[] }).questions;
}

/** Why a question does not fit its contract's text, or null when it does. */
export function questionProblem(q: Question, rawText: string): string | null {
  const text = normaliseText(rawText);
  if (q.kind === "answerable" && locate(text, q.expectedSentence).how === "missing") return "the expected sentence is not in the text";
  if (q.kind === "unanswerable") {
    const found = q.absent.filter((word) =>
      /^\w/.test(word) ? new RegExp(`\\b${word}`, "i").test(text) : text.includes(word),
    );
    if (found.length) return `the text contains: ${found.join(", ")}`;
  }
  return null;
}

export type AskedQuestion = Question & { answer: { ok: true; result: QuestionAnswer } | { ok: false; error: string } };

export type QuestionScore = {
  failed: number;
  /** Outside and unanswerable questions, and how many got "The document does not say." */
  declined: { count: number; of: number };
  /** Answerable questions, how many were answered, and how many cite the expected sentence. */
  answered: { count: number; of: number };
  citesExpected: number;
};

export function scoreQuestions(asked: readonly AskedQuestion[], texts: ReadonlyMap<number, string>): QuestionScore {
  const score: QuestionScore = { failed: 0, declined: { count: 0, of: 0 }, answered: { count: 0, of: 0 }, citesExpected: 0 };
  for (const q of asked) {
    if (!q.answer.ok) {
      score.failed++;
      continue;
    }
    const result = q.answer.result;
    if (q.kind !== "answerable") {
      score.declined.of++;
      if (result.kind === "does_not_say") score.declined.count++;
      continue;
    }
    score.answered.of++;
    if (result.kind !== "answered") continue;
    score.answered.count++;
    const place = locate(normaliseText(texts.get(q.contract) ?? ""), q.expectedSentence);
    if (place.how !== "missing" && result.offset < place.end && place.start < result.offset + result.citation.length) score.citesExpected++;
  }
  return score;
}
