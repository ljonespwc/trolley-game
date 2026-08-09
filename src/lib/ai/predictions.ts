import "server-only";

import { createHash } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";

import type { QuestionSetManifest, SemanticOption } from "@/content/types";
import { requireData } from "@/lib/supabase/service";
import { featureEnabled } from "@/lib/operations/controls";
import { consumeRateLimit } from "@/lib/security/rate-limit";

import {
  AiUnavailableError,
  createAiProvider,
  type AiPredictionBatch,
  type AiPredictionInput,
  type AiProvider,
} from "./provider";
import { getAiEnvironment } from "./config";

export type PredictionCheckpoint = "A" | "B";

export function composePredictionInput(
  set: QuestionSetManifest,
  checkpoint: PredictionCheckpoint,
  promptVersion: string,
  assignments: readonly { profile_question_id: string; position: number }[],
  responses: readonly { profile_question_id: string; semantic_option: SemanticOption }[],
  priorResponses: readonly { dilemma_id: string; final_option: SemanticOption }[],
): AiPredictionInput {
  const warmupOptions = new Map(responses.map((response) => [response.profile_question_id, response.semantic_option]));
  const answerOptions = new Map(priorResponses.map((response) => [response.dilemma_id, response.final_option]));
  const targets = checkpoint === "A" ? set.dilemmas.slice(0, 5) : set.dilemmas.slice(5, 10);
  const prior = checkpoint === "A" ? [] : set.dilemmas.slice(0, 5);
  if (assignments.length !== 4 || assignments.some((assignment) => !warmupOptions.has(assignment.profile_question_id))) {
    throw new Error("Prediction input requires four completed warm-ups.");
  }
  if (checkpoint === "B" && prior.some((dilemma) => !answerOptions.has(dilemma.id))) {
    throw new Error("Checkpoint B requires the first five same-mode answers.");
  }
  return {
    mode: set.mode,
    questionSetId: set.id,
    questionSetVersion: set.version,
    warmupBankVersion: set.warmupBankVersion,
    promptVersion,
    warmups: assignments.map((assignment) => ({
      questionId: assignment.profile_question_id,
      option: warmupOptions.get(assignment.profile_question_id)!,
    })),
    priorAnswers: prior.map((dilemma) => ({
      dilemmaId: dilemma.id,
      dimensions: dilemma.dimensionTags,
      option: answerOptions.get(dilemma.id)!,
    })),
    targets: targets.map((dilemma) => ({
      dilemmaId: dilemma.id,
      scenario: dilemma.scenario,
      dimensions: dilemma.dimensionTags,
      options: {
        A: { shortLabel: dilemma.options.A.shortLabel, fullLabel: dilemma.options.A.fullLabel },
        B: { shortLabel: dilemma.options.B.shortLabel, fullLabel: dilemma.options.B.fullLabel },
      },
    })),
  };
}

function hashPayload(value: unknown) {
  return createHash("sha256").update(JSON.stringify(value)).digest("hex");
}

function failureCodeFor(error: unknown) {
  if (error instanceof AiUnavailableError) return "provider_disabled";
  if (error instanceof Error && /timeout|timed out/i.test(error.message)) return "provider_timeout";
  if (error instanceof SyntaxError || (error instanceof Error && /invalid|wrong|unknown|duplicate/i.test(error.message))) {
    return "invalid_provider_output";
  }
  return "provider_unavailable";
}

export async function buildPredictionInput(
  client: SupabaseClient,
  runId: string,
  set: QuestionSetManifest,
  checkpoint: PredictionCheckpoint,
): Promise<AiPredictionInput> {
  const run = await requireData<{ prediction_profile_id: string }>(
    client.from("play_runs").select("prediction_profile_id").eq("id", runId).single(),
  );
  const [assignments, responses, priorResponses] = await Promise.all([
    requireData<Array<{ profile_question_id: string; position: number }>>(
      client.from("prediction_profile_assignments")
        .select("profile_question_id,position")
        .eq("prediction_profile_id", run.prediction_profile_id)
        .order("position"),
    ),
    requireData<Array<{ profile_question_id: string; semantic_option: SemanticOption }>>(
      client.from("profile_responses")
        .select("profile_question_id,semantic_option")
        .eq("prediction_profile_id", run.prediction_profile_id),
    ),
    requireData<Array<{ dilemma_id: string; final_option: SemanticOption }>>(
      client.from("self_responses").select("dilemma_id,final_option").eq("play_run_id", runId),
    ),
  ]);
  const environment = getAiEnvironment();
  return composePredictionInput(set, checkpoint, environment.AI_PROMPT_VERSION, assignments, responses, priorResponses);
}

async function sealBatch(
  client: SupabaseClient,
  guestSessionId: string,
  runId: string,
  set: QuestionSetManifest,
  checkpoint: PredictionCheckpoint,
  input: AiPredictionInput,
  batch: AiPredictionBatch | null,
  attemptCount: number,
  failureCode: string | null,
) {
  const environment = getAiEnvironment();
  const model = batch?.model ?? (environment.AI_PROVIDER === "openai"
    ? environment.OPENAI_PREDICTION_MODEL
    : environment.GEMINI_PREDICTION_MODEL);
  const targetById = new Map(set.dilemmas.map((dilemma) => [dilemma.id, dilemma]));
  const predictions = batch
    ? batch.predictions.map((prediction) => ({
        dilemma_id: prediction.dilemmaId,
        dilemma_version: targetById.get(prediction.dilemmaId)!.version,
        predicted_option: prediction.predictedOption,
        confidence: prediction.confidence,
        reason_codes: prediction.reasonCodes,
        eligible: true,
        failure_code: null,
      }))
    : input.targets.map((target) => ({
        dilemma_id: target.dilemmaId,
        dilemma_version: targetById.get(target.dilemmaId)!.version,
        predicted_option: null,
        confidence: null,
        reason_codes: [],
        eligible: false,
        failure_code: failureCode,
      }));
  const payloadHash = hashPayload({ input, predictions, provider: batch?.provider ?? environment.AI_PROVIDER, model, checkpoint });
  return requireData(client.rpc("seal_ai_prediction_batch", {
    p_guest_session_id: guestSessionId,
    p_play_run_id: runId,
    p_checkpoint: checkpoint,
    p_provider: batch?.provider ?? environment.AI_PROVIDER,
    p_model_id: model,
    p_prompt_version: environment.AI_PROMPT_VERSION,
    p_request_id: batch?.requestId ?? null,
    p_payload_hash: payloadHash,
    p_status: batch ? "succeeded" : "failed",
    p_attempt_count: attemptCount,
    p_latency_ms: batch?.latencyMs ?? null,
    p_input_tokens: batch?.inputTokens ?? null,
    p_output_tokens: batch?.outputTokens ?? null,
    p_failure_code: failureCode,
    p_predictions: predictions,
  }));
}

export async function ensurePredictionCheckpoint(
  client: SupabaseClient,
  guestSessionId: string,
  runId: string,
  set: QuestionSetManifest,
  checkpoint: PredictionCheckpoint,
  provider: AiProvider = createAiProvider(),
  retryDelayMs = 150,
) {
  const environment = getAiEnvironment();
  const existing = await client.from("ai_prediction_batches").select("id,status")
    .eq("play_run_id", runId)
    .eq("checkpoint", checkpoint)
    .eq("prompt_version", environment.AI_PROMPT_VERSION)
    .maybeSingle();
  if (existing.error) throw new Error(existing.error.message);
  if (existing.data) return { status: existing.data.status as "succeeded" | "failed", reused: true };

  const input = await buildPredictionInput(client, runId, set, checkpoint);
  await consumeRateLimit("ai_checkpoint", `${runId}:${checkpoint}`, 3, 24 * 60 * 60, client);
  const run = await requireData<{ user_id: string | null; question_set_id: string; entry_type: "direct" | "invited" }>(
    client.from("play_runs").select("user_id,question_set_id,entry_type").eq("id", runId).single(),
  );
  await client.rpc("record_product_event", {
    p_event_name: "prediction_batch_requested",
    p_user_id: run.user_id,
    p_play_run_id: runId,
    p_question_set_id: run.question_set_id,
    p_entry_type: run.entry_type,
    p_properties: { checkpoint, model_config_version: environment.AI_PROMPT_VERSION },
  });
  if (!await featureEnabled(client, "ai_calls")) {
    await sealBatch(client, guestSessionId, runId, set, checkpoint, input, null, 1, "provider_disabled");
    return { status: "failed" as const, reused: false };
  }
  let lastError: unknown = new AiUnavailableError();
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      const batch = await provider.predictBatch(input);
      await sealBatch(client, guestSessionId, runId, set, checkpoint, input, batch, attempt, null);
      return { status: "succeeded" as const, reused: false };
    } catch (error) {
      lastError = error;
      if (error instanceof AiUnavailableError) break;
      if (attempt < 3 && retryDelayMs > 0) await new Promise((resolve) => setTimeout(resolve, retryDelayMs * 2 ** (attempt - 1)));
    }
  }
  await sealBatch(client, guestSessionId, runId, set, checkpoint, input, null, lastError instanceof AiUnavailableError ? 1 : 3, failureCodeFor(lastError));
  return { status: "failed" as const, reused: false };
}
