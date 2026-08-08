import "server-only";

import { createHash } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";

import { QUESTION_SET_DATABASE_IDS } from "@/content/database-ids";
import type { QuestionSetManifest } from "@/content/types";
import { requireData } from "@/lib/supabase/service";

import { getAiEnvironment } from "./config";
import { createAiProvider, type AiForecastInput, type AiProvider } from "./provider";

export function buildGlobalForecastInput(set: QuestionSetManifest, promptVersion: string): AiForecastInput {
  return {
    mode: set.mode,
    questionSetId: set.id,
    questionSetVersion: set.version,
    promptVersion,
    targets: set.dilemmas.map((dilemma) => ({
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

export async function ensureGlobalForecasts(
  client: SupabaseClient,
  set: QuestionSetManifest,
  provider: AiProvider = createAiProvider(),
) {
  const environment = getAiEnvironment();
  const questionSetId = QUESTION_SET_DATABASE_IDS[set.mode];
  const existing = await client.from("global_ai_forecasts").select("id")
    .eq("question_set_id", questionSetId)
    .eq("prompt_version", environment.AI_PROMPT_VERSION);
  if (existing.error) throw new Error(existing.error.message);
  if (existing.data?.length === 10) return { reused: true, count: 10 };

  const input = buildGlobalForecastInput(set, environment.AI_PROMPT_VERSION);
  const batch = await provider.forecastBatch(input);
  const versionById = new Map(set.dilemmas.map((dilemma) => [dilemma.id, dilemma.version]));
  const forecasts = batch.forecasts.map((forecast) => ({
    dilemma_id: forecast.dilemmaId,
    dilemma_version: versionById.get(forecast.dilemmaId),
    predicted_a_share: forecast.predictedAShare,
    reason_codes: forecast.reasonCodes,
  }));
  const payloadHash = createHash("sha256").update(JSON.stringify({ input, forecasts, model: batch.model })).digest("hex");
  const rows = await requireData<Array<{ forecast_count: number }>>(client.rpc("seal_global_ai_forecasts", {
    p_question_set_id: questionSetId,
    p_model_id: batch.model,
    p_prompt_version: environment.AI_PROMPT_VERSION,
    p_request_id: batch.requestId,
    p_payload_hash: payloadHash,
    p_forecasts: forecasts,
  }));
  return { reused: false, count: rows[0]?.forecast_count ?? 0 };
}
