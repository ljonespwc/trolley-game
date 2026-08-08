import { describe, expect, it } from "vitest";

import { CONTENT_CATALOG } from "@/content/catalog";

import { composePredictionInput } from "./predictions";

const assignments = CONTENT_CATALOG.warmupBank.questions.slice(0, 4).map((question, index) => ({
  profile_question_id: question.id,
  position: index + 1,
}));
const warmupResponses = assignments.map((assignment) => ({
  profile_question_id: assignment.profile_question_id,
  semantic_option: "A" as const,
}));

describe("AI checkpoint input isolation", () => {
  it("sends only warm-ups and the first mode-specific targets at checkpoint A", () => {
    const set = CONTENT_CATALOG.questionSets[0];
    const input = composePredictionInput(set, "A", "prompt-v1", assignments, warmupResponses, []);
    expect(input.priorAnswers).toEqual([]);
    expect(input.targets.map((target) => target.dilemmaId)).toEqual(set.dilemmas.slice(0, 5).map((dilemma) => dilemma.id));
    expect(JSON.stringify(input)).not.toMatch(/name|email|relationship|circle|geography/i);
  });

  it("checkpoint B includes exactly answers one through five from the active mode", () => {
    const set = CONTENT_CATALOG.questionSets[0];
    const other = CONTENT_CATALOG.questionSets[1];
    const prior = [
      ...set.dilemmas.slice(0, 5).map((dilemma) => ({ dilemma_id: dilemma.id, final_option: "B" as const })),
      { dilemma_id: other.dilemmas[0].id, final_option: "A" as const },
    ];
    const input = composePredictionInput(set, "B", "prompt-v1", assignments, warmupResponses, prior);
    expect(input.priorAnswers.map((answer) => answer.dilemmaId)).toEqual(set.dilemmas.slice(0, 5).map((dilemma) => dilemma.id));
    expect(input.targets.map((target) => target.dilemmaId)).toEqual(set.dilemmas.slice(5).map((dilemma) => dilemma.id));
    expect(JSON.stringify(input)).not.toContain(other.dilemmas[0].id);
  });
});
