import { describe, expect, it } from "vitest";

import { WARMUP_BANK } from "@/content/catalog";

import { assignWarmups, hashWarmupAssignment } from "./assignment";

describe("warm-up assignment", () => {
  it("assigns exactly one anchor and three balanced oblique questions", () => {
    const usage = Object.fromEntries(WARMUP_BANK.questions.map((question, index) => [question.id, index]));
    const assigned = assignWarmups(WARMUP_BANK.questions, usage, () => 0);
    const questions = assigned.map((item) => WARMUP_BANK.questions.find((question) => question.id === item.questionId)!);
    expect(assigned).toHaveLength(4);
    expect(questions.filter((question) => question.questionType === "anchor")).toHaveLength(1);
    expect(new Set(questions.map((question) => question.dimension)).size).toBe(4);
    expect(questions.filter((question) => question.exclusionGroup === "social_scheduling_preference")).toHaveLength(1);
  });

  it("prefers the least-used candidate and produces a stable assignment hash", () => {
    const usage = Object.fromEntries(WARMUP_BANK.questions.map((question) => [question.id, 20]));
    usage.warm_risk_money_v1 = 0;
    usage.warm_new_city_v1 = 0;
    const assigned = assignWarmups(WARMUP_BANK.questions, usage, () => 0);
    expect(assigned[0].questionId).toBe("warm_risk_money_v1");
    expect(assigned.some((item) => item.questionId === "warm_new_city_v1")).toBe(true);
    expect(hashWarmupAssignment(assigned)).toMatch(/^[0-9a-f]{64}$/);
    expect(hashWarmupAssignment(assigned)).toBe(hashWarmupAssignment(assigned));
  });
});
