import { createHash, randomInt } from "node:crypto";

import type { WarmupQuestion } from "@/content/types";

export type WarmupAssignment = Readonly<{
  questionId: string;
  questionVersion: number;
  position: number;
  optionOrderVariant: "AB" | "BA";
}>;

type Picker = (length: number) => number;

export function assignWarmups(
  questions: readonly WarmupQuestion[],
  _usage: Readonly<Record<string, number>>,
  picker: Picker = (length) => randomInt(length),
): readonly WarmupAssignment[] {
  if (
    questions.length !== 6
    || questions.filter((question) => question.questionType === "anchor").length !== 2
    || questions.filter((question) => question.questionType === "oblique").length !== 4
    || new Set(questions.map((question) => question.dimension)).size !== 6
  ) {
    throw new Error("Warm-up bank must contain two anchors and four distinct oblique questions.");
  }

  return questions.map((question, index) => ({
    questionId: question.id,
    questionVersion: question.version,
    position: index + 1,
    optionOrderVariant: picker(2) === 0 ? "AB" : "BA",
  }));
}

export function hashWarmupAssignment(assignments: readonly WarmupAssignment[]): string {
  return createHash("sha256").update(JSON.stringify(assignments)).digest("hex");
}
