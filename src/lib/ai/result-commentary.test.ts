import { describe, expect, it } from "vitest";

import { CONTENT_CATALOG } from "@/content/catalog";

import { composeResultCommentaryInput, parseResultCommentary, RESULT_COMMENTARY_SYSTEM_INSTRUCTION } from "./result-commentary";

describe("post-game result commentary", () => {
  const set = CONTENT_CATALOG.questionSets[0];
  const assignedQuestions = CONTENT_CATALOG.warmupBank.questions.slice(0, 4);
  const assignments = assignedQuestions.map((question, index) => ({
    profile_question_id: question.id,
    profile_question_version: question.version,
    position: index + 1,
  }));
  const warmupResponses = assignedQuestions.map((question) => ({
    profile_question_id: question.id,
    profile_question_version: question.version,
    semantic_option: "A" as const,
  }));
  const responses = set.dilemmas.map((dilemma) => ({ dilemma_id: dilemma.id, final_option: "A" as const }));

  it("sends only fixed game content, four warm-ups, and ten selected choices", () => {
    const input = composeResultCommentaryInput(set, assignments, warmupResponses, responses);
    const keys = [
      ...Object.keys(input),
      ...input.warmups.flatMap((warmup) => Object.keys(warmup)),
      ...input.decisions.flatMap((decision) => Object.keys(decision)),
    ];

    expect(input.warmups).toHaveLength(4);
    expect(input.decisions).toHaveLength(10);
    expect(Object.keys(input.decisions[0])).toEqual(["scenario_title", "scenario", "selected_choice", "unselected_choice"]);
    expect(keys.join(" ")).not.toMatch(/email|user_id|play_run_id|response_ms|timing|seconds/i);
    expect(input.decisions[0].selected_choice).toBe(set.dilemmas[0].options.A.fullLabel);
    expect(input.decisions[0].unselected_choice).toBe(set.dilemmas[0].options.B.fullLabel);
  });

  it("accepts the fixed commentary shape and rejects incomplete output", () => {
    const valid = {
      headline: "Rules met a moving target",
      opening: "This round changed its mind about what fair meant more than once.",
      callouts: [
        { title: "Rules had limits", commentary: "The outcome won a few arguments." },
        { title: "People mattered", commentary: "Existing ties carried weight." },
        { title: "Uncertainty stayed", commentary: "A few risks were left alone." },
      ],
      parting_shot: "The rulebook survived, but it has notes in the margins.",
    };

    expect(parseResultCommentary(valid)).toEqual(valid);
    expect(() => parseResultCommentary({ ...valid, callouts: valid.callouts.slice(0, 2) })).toThrow();
  });

  it("keeps the approved conversational and non-diagnostic prompt boundaries", () => {
    expect(RESULT_COMMENTARY_SYSTEM_INSTRUCTION).toContain("Grade 7 reading level");
    expect(RESULT_COMMENTARY_SYSTEM_INSTRUCTION).toContain("moral shape");
    expect(RESULT_COMMENTARY_SYSTEM_INSTRUCTION).toContain("No timing data is provided");
    expect(RESULT_COMMENTARY_SYSTEM_INSTRUCTION).toContain("Do not turn them into a diagnosis, personality type");
    expect(RESULT_COMMENTARY_SYSTEM_INSTRUCTION).toContain("using none is better");
  });
});
