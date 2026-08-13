import { describe, expect, it } from "vitest";

import { CONTENT_CATALOG, LEGACY_WARMUP_QUESTIONS } from "@/content/catalog";

import { composePredictionInput } from "./predictions";

const assignments = CONTENT_CATALOG.warmupBank.questions.map((question, index) => ({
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
    expect(input.warmups).toHaveLength(6);
    expect(input.warmups[0]).toMatchObject({
      questionId: CONTENT_CATALOG.warmupBank.questions[0].id,
      dimension: CONTENT_CATALOG.warmupBank.questions[0].dimension,
      prompt: CONTENT_CATALOG.warmupBank.questions[0].prompt,
      selectedOption: "A",
      selectedAnswer: CONTENT_CATALOG.warmupBank.questions[0].options.A,
      unselectedAnswer: CONTENT_CATALOG.warmupBank.questions[0].options.B,
    });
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
    expect(input.priorAnswers[0]).toMatchObject({
      title: set.dilemmas[0].title,
      scenario: set.dilemmas[0].scenario,
      selectedOption: "B",
      selectedChoice: {
        shortLabel: set.dilemmas[0].options.B.shortLabel,
        fullLabel: set.dilemmas[0].options.B.fullLabel,
      },
      unselectedChoice: {
        shortLabel: set.dilemmas[0].options.A.shortLabel,
        fullLabel: set.dilemmas[0].options.A.fullLabel,
      },
    });
    expect(input.targets.map((target) => target.dilemmaId)).toEqual(set.dilemmas.slice(5).map((dilemma) => dilemma.id));
    expect(JSON.stringify(input)).not.toContain(other.dilemmas[0].id);
  });

  it("keeps a stored four-question v1 profile usable for an in-progress run", () => {
    const legacyQuestions = LEGACY_WARMUP_QUESTIONS.slice(0, 4);
    const legacyAssignments = legacyQuestions.map((question, index) => ({
      profile_question_id: question.id,
      position: index + 1,
    }));
    const legacyResponses = legacyQuestions.map((question) => ({
      profile_question_id: question.id,
      semantic_option: "A" as const,
    }));
    const input = composePredictionInput(
      CONTENT_CATALOG.questionSets[0],
      "A",
      "prompt-v2",
      legacyAssignments,
      legacyResponses,
      [],
      "trolley-warmups-v1",
    );

    expect(input.warmupBankVersion).toBe("trolley-warmups-v1");
    expect(input.warmups).toHaveLength(4);
    expect(input.warmups[0].prompt).toBe(legacyQuestions[0].prompt);
  });
});
