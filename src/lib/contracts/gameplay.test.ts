import { describe, expect, it } from "vitest";

import {
  lockSelfAnswerSuccessSchema,
  mutationErrorSchema,
  setDilemmaTimerVisibilityInputSchema,
  updateSelfAnswerDraftInputSchema,
} from "./gameplay";

const id = "10000000-0000-4000-8000-000000000001";
const timestamp = "2026-08-08T12:00:00.000Z";

describe("gameplay mutation contracts", () => {
  it("accepts an explicit resumable self-answer draft", () => {
    expect(updateSelfAnswerDraftInputSchema.parse({
      presentationId: id,
      provisionalOption: "A",
      draftSequence: 2,
      draftVersion: "self-draft-v1",
      idempotencyKey: id,
    }).draftSequence).toBe(2);
  });

  it("rejects hidden or unversioned draft fields", () => {
    expect(() => updateSelfAnswerDraftInputSchema.parse({
      presentationId: id,
      provisionalOption: "A",
      draftSequence: 0,
      idempotencyKey: id,
      hiddenResult: "B",
    })).toThrow();
  });

  it("fails closed when an eligible AI reveal is not sealed and complete", () => {
    expect(() => lockSelfAnswerSuccessSchema.parse({
      ok: true,
      data: {
        responseId: id,
        lockedAt: timestamp,
        finalOption: "A",
        aiReveal: {
          eligible: true,
          predictedOption: null,
          confidence: null,
          failureCode: null,
          sealedAt: null,
        },
      },
      meta: { requestId: id, committedAt: timestamp },
    })).toThrow("Eligible AI reveals require a complete sealed prediction");
  });

  it("uses a stable strict error envelope", () => {
    expect(mutationErrorSchema.parse({
      ok: false,
      error: { code: "CONFLICT", message: "The record changed.", retryable: true },
    }).error.code).toBe("CONFLICT");
  });

  it("accepts only an explicit timer visibility state", () => {
    expect(setDilemmaTimerVisibilityInputSchema.parse({
      presentationId: id,
      visible: false,
    }).visible).toBe(false);
    expect(() => setDilemmaTimerVisibilityInputSchema.parse({
      presentationId: id,
      visible: false,
      elapsedMs: 10,
    })).toThrow();
  });
});
