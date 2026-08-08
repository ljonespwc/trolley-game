import { createHash, randomInt } from "node:crypto";

import type { WarmupQuestion } from "@/content/types";

export type WarmupAssignment = Readonly<{
  questionId: string;
  questionVersion: number;
  position: number;
  optionOrderVariant: "AB" | "BA";
}>;

type Picker = (length: number) => number;

function chooseLeastUsed(
  candidates: readonly WarmupQuestion[],
  usage: Readonly<Record<string, number>>,
  picker: Picker,
): WarmupQuestion {
  const minimum = Math.min(...candidates.map((question) => usage[question.id] ?? 0));
  const tied = candidates.filter((question) => (usage[question.id] ?? 0) === minimum);
  return tied[picker(tied.length)];
}

export function assignWarmups(
  questions: readonly WarmupQuestion[],
  usage: Readonly<Record<string, number>>,
  picker: Picker = (length) => randomInt(length),
): readonly WarmupAssignment[] {
  const anchor = chooseLeastUsed(questions.filter((question) => question.questionType === "anchor"), usage, picker);
  const selected: WarmupQuestion[] = [anchor];
  const remaining = questions.filter((question) => question.questionType === "oblique");

  while (selected.length < 4) {
    const eligible = remaining.filter((candidate) =>
      !selected.some((question) => question.id === candidate.id)
      && !selected.some((question) => question.dimension === candidate.dimension)
      && (!candidate.exclusionGroup
        || !selected.some((question) => question.exclusionGroup === candidate.exclusionGroup)),
    );
    if (eligible.length === 0) throw new Error("Warm-up bank cannot satisfy the assignment constraints.");
    selected.push(chooseLeastUsed(eligible, usage, picker));
  }

  return selected.map((question, index) => ({
    questionId: question.id,
    questionVersion: question.version,
    position: index + 1,
    optionOrderVariant: picker(2) === 0 ? "AB" : "BA",
  }));
}

export function hashWarmupAssignment(assignments: readonly WarmupAssignment[]): string {
  return createHash("sha256").update(JSON.stringify(assignments)).digest("hex");
}
