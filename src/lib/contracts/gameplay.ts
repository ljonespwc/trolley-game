import { z } from "zod";

const uuid = z.uuid();
const semanticOption = z.enum(["A", "B"]);
const idempotencyKey = uuid;
const draftVersion = z.string().trim().min(1).max(64);

const mutationMeta = z.object({
  requestId: uuid,
  committedAt: z.iso.datetime(),
}).strict();

export const mutationErrorSchema = z.object({
  ok: z.literal(false),
  error: z.object({
    code: z.enum([
      "AUTH_REQUIRED",
      "FORBIDDEN",
      "INVALID_INPUT",
      "NOT_FOUND",
      "CONFLICT",
      "ALREADY_LOCKED",
      "STALE_DRAFT",
      "PROVIDER_UNAVAILABLE",
      "INTERNAL_ERROR",
    ]),
    message: z.string().min(1).max(240),
    retryable: z.boolean(),
  }).strict(),
}).strict();

function mutationSuccess<T extends z.ZodType>(data: T) {
  return z.object({ ok: z.literal(true), data, meta: mutationMeta }).strict();
}

export const markDilemmaVisibleInputSchema = z.object({
  presentationId: uuid,
  presentationType: z.enum(["direct", "invited_round"]),
  renderNonce: uuid,
  idempotencyKey,
}).strict();

export const markDilemmaVisibleSuccessSchema = mutationSuccess(z.object({
  presentationId: uuid,
  canonicalFirstRenderedAt: z.iso.datetime(),
  activeElapsedMs: z.int().nonnegative(),
  alreadyMarked: z.boolean(),
}).strict());

export const setDilemmaTimerVisibilityInputSchema = z.object({
  presentationId: uuid,
  visible: z.boolean(),
}).strict();

export const setDilemmaTimerVisibilitySuccessSchema = mutationSuccess(z.object({
  presentationId: uuid,
  activeElapsedMs: z.int().nonnegative(),
}).strict());

export const updateSelfAnswerDraftInputSchema = z.object({
  presentationId: uuid,
  provisionalOption: semanticOption,
  draftSequence: z.int().nonnegative(),
  draftVersion,
  idempotencyKey,
}).strict();

export const updateSelfAnswerDraftSuccessSchema = mutationSuccess(z.object({
  presentationId: uuid,
  provisionalOption: semanticOption,
  draftSequence: z.int().nonnegative(),
  selectionChangeCount: z.int().nonnegative(),
  draftUpdatedAt: z.iso.datetime(),
}).strict());

const displayedTimingSchema = z.object({
  canonicalFirstRenderedAt: z.iso.datetime(),
  responseMs: z.int().nonnegative().nullable(),
}).strict();

export const lockSelfAnswerInputSchema = z.object({
  dilemmaId: z.string().trim().min(1).max(96),
  dilemmaVersion: z.int().positive(),
  presentationId: uuid,
  finalOption: semanticOption,
  displayedTiming: displayedTimingSchema,
  idempotencyKey,
}).strict();

const sealedAiRevealSchema = z.object({
  eligible: z.boolean(),
  predictedOption: semanticOption.nullable(),
  confidence: z.enum(["low", "medium", "high"]).nullable(),
  failureCode: z.string().trim().min(1).max(64).nullable(),
  sealedAt: z.iso.datetime().nullable(),
}).strict().superRefine((value, context) => {
  if (value.eligible && (!value.predictedOption || !value.confidence || !value.sealedAt || value.failureCode)) {
    context.addIssue({ code: "custom", message: "Eligible AI reveals require a complete sealed prediction." });
  }
  if (!value.eligible && !value.failureCode) {
    context.addIssue({ code: "custom", message: "Ineligible AI reveals require a failure code." });
  }
});

export const lockSelfAnswerSuccessSchema = mutationSuccess(z.object({
  responseId: uuid,
  lockedAt: z.iso.datetime(),
  finalOption: semanticOption,
  aiReveal: sealedAiRevealSchema,
}).strict());

export const gameplayMutationContracts = {
  markDilemmaVisible: {
    input: markDilemmaVisibleInputSchema,
    success: markDilemmaVisibleSuccessSchema,
  },
  setDilemmaTimerVisibility: {
    input: setDilemmaTimerVisibilityInputSchema,
    success: setDilemmaTimerVisibilitySuccessSchema,
  },
  updateSelfAnswerDraft: {
    input: updateSelfAnswerDraftInputSchema,
    success: updateSelfAnswerDraftSuccessSchema,
  },
  lockSelfAnswer: {
    input: lockSelfAnswerInputSchema,
    success: lockSelfAnswerSuccessSchema,
  },
} as const;

export type MutationError = z.infer<typeof mutationErrorSchema>;
