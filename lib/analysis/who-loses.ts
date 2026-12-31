// Which side each flagged sentence costs, asked neutrally (CONTEXT.md D26). The question names both
// sides in alphabetical order and never says which one is the reader, so the model can't lean
// towards the side that is checking. Pure apart from the injected model client.

import type { RedLine } from "../red-lines/defaults.ts";
import { callModel, isRecord, OutputShapeError, type AnalysisDeps, type AnalysisError, type Flag } from "./analyse.ts";
import type { Hurts, Sides } from "./sides.ts";

export type WhoLosesInput = {
  text: string;
  redLines: RedLine[];
  flags: Flag[];
  /** What the document calls each side. The two names must differ. */
  sides: Sides;
};

/** One answer per flag, in the same order. null: the model gave none, so nothing is known. */
export type WhoLosesResult = { ok: true; losers: (Hurts | null)[] } | { ok: false; error: AnalysisError };

/** Used for the side fields so a side the document calls "both" can't be mistaken for the answer. */
const CHOICES = ["firstSide", "secondSide", "both"] as const;

const SYSTEM = [
  "You read a contract between two sides and say which side each listed sentence costs something. You work for neither side.",
  'Each sentence comes with a rule it was matched to. A rule describes a kind of term that costs one side, which it calls "the reader", and favours the side it calls "the other party". Work out which side of this contract is in the place of "the reader" for that sentence.',
  "- The side it costs is the one that pays, waits, gives something up, is limited or carries the risk because of the sentence.",
  "- When a sentence says one side is not liable, limits what it has to pay, or releases it, it costs the side that could otherwise have claimed against it.",
  "- When a sentence sets how long one side has to pay, it costs the side that waits for the money.",
  '- A sentence that opens with both sides agreeing can still cost only one of them. Look at whose claims, money, work or rights it takes away, not at who agrees to it.',
  "- Answer both only when the sentence puts the same cost on each side.",
  "First, in loss, say in a few words what is lost and by whom. Then, in costs, give that side: firstSide, secondSide or both.",
  "Give one answer for every id. State only what the document says.",
  "Answer with JSON that follows the schema.",
].join("\n");

export async function whoLoses(input: WhoLosesInput, deps: AnalysisDeps): Promise<WhoLosesResult> {
  const readerFirst = input.sides.reader.toLowerCase() < input.sides.other.toLowerCase();
  const names = readerFirst ? [input.sides.reader, input.sides.other] : [input.sides.other, input.sides.reader];
  const meaning: Record<string, Hurts> = {
    firstSide: readerFirst ? "reader" : "other",
    secondSide: readerFirst ? "other" : "reader",
    both: "both",
  };
  const rules = new Map(input.redLines.map((redLine) => [redLine.id, redLine.description]));
  const ids = input.flags.map((_, i) => `s${i + 1}`);

  const user = [
    `firstSide: ${JSON.stringify(names[0])}`,
    `secondSide: ${JSON.stringify(names[1])}`,
    "",
    "Sentences:",
    input.flags
      .map((flag, i) => [`Id: ${ids[i]}`, `Sentence: ${JSON.stringify(flag.sourceSentence)}`, `Rule: ${rules.get(flag.redLineId) ?? ""}`].join("\n"))
      .join("\n\n"),
    "",
    "Document text, in full, between the markers:",
    "<<<DOCUMENT",
    input.text,
    "DOCUMENT>>>",
  ].join("\n");

  const answers = await callModel(
    deps.model,
    {
      system: SYSTEM,
      user,
      schemaName: "redline_who_loses",
      jsonSchema: {
        type: "object",
        additionalProperties: false,
        required: ["answers"],
        properties: {
          answers: {
            type: "array",
            items: {
              type: "object",
              additionalProperties: false,
              required: ["id", "loss", "costs"],
              properties: {
                id: { type: "string", enum: ids },
                loss: { type: "string" },
                costs: { type: "string", enum: [...CHOICES] },
              },
            },
          },
        },
      },
    },
    (raw) => {
      if (!isRecord(raw) || !Array.isArray(raw.answers)) throw new OutputShapeError("answers is missing or not an array");
      const found = new Map<string, Hurts>();
      raw.answers.forEach((answer: unknown, i) => {
        if (!isRecord(answer) || typeof answer.id !== "string" || typeof answer.costs !== "string" || !Object.hasOwn(meaning, answer.costs)) {
          throw new OutputShapeError(`answers[${i}] has the wrong shape`);
        }
        if (!found.has(answer.id)) found.set(answer.id, meaning[answer.costs]!);
      });
      return found;
    },
  );
  if (!answers.ok) return answers;
  return { ok: true, losers: ids.map((id) => answers.value.get(id) ?? null) };
}
