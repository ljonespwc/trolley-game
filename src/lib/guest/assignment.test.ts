import { describe, expect, it } from "vitest";

import { WARMUP_BANK } from "@/content/catalog";

import { assignWarmups, hashWarmupAssignment } from "./assignment";

describe("warm-up assignment", () => {
  it("assigns the same two anchors and four oblique questions in authored order", () => {
    const usage = Object.fromEntries(WARMUP_BANK.questions.map((question, index) => [question.id, index]));
    const assigned = assignWarmups(WARMUP_BANK.questions, usage, () => 0);
    const questions = assigned.map((item) => WARMUP_BANK.questions.find((question) => question.id === item.questionId)!);
    expect(assigned).toHaveLength(6);
    expect(questions.filter((question) => question.questionType === "anchor")).toHaveLength(2);
    expect(questions.filter((question) => question.questionType === "oblique")).toHaveLength(4);
    expect(questions.map((question) => question.id)).toEqual(WARMUP_BANK.questions.map((question) => question.id));
    expect(new Set(questions.map((question) => question.dimension)).size).toBe(6);
  });

  it("ignores historic usage while preserving option randomization and a stable assignment hash", () => {
    const usage = Object.fromEntries(WARMUP_BANK.questions.map((question) => [question.id, 20]));
    const assigned = assignWarmups(WARMUP_BANK.questions, usage, () => 0);
    expect(assigned.map((item) => item.questionId)).toEqual(WARMUP_BANK.questions.map((question) => question.id));
    expect(assigned.every((item) => item.optionOrderVariant === "AB")).toBe(true);
    expect(hashWarmupAssignment(assigned)).toMatch(/^[0-9a-f]{64}$/);
    expect(hashWarmupAssignment(assigned)).toBe(hashWarmupAssignment(assigned));
  });
});
