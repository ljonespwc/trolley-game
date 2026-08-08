import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";

import type { SemanticOption } from "@/content/types";
import { requireData } from "@/lib/supabase/service";

export const PERSONAL_SCORE_VERSION = "personal-score-v1";

export type PersonalScoreSummary = Readonly<{
  snapshotId: string;
  aiCorrect: number;
  aiEligible: number;
  weightedAiScore: number;
  fixtureComponentCount: number;
  components: readonly {
    dilemmaId: string;
    actualOption: SemanticOption;
    aiPrediction: SemanticOption | null;
    aiConfidence: "low" | "medium" | "high" | null;
    aiCorrect: boolean | null;
    aiWeight: number | null;
    aiFollowedMajority: boolean | null;
    difficultyClass: "coin_flip" | "split" | "lopsided";
    baseRateSource: "fixture" | "pilot" | "production";
  }[];
}>;

export async function ensurePersonalManifest(
  client: SupabaseClient,
  guestSessionId: string,
  playRunId: string,
): Promise<void> {
  await requireData(client.rpc("freeze_personal_base_rate_manifest", {
    p_guest_session_id: guestSessionId,
    p_play_run_id: playRunId,
  }));
}

export async function ensurePersonalScore(
  client: SupabaseClient,
  guestSessionId: string,
  playRunId: string,
): Promise<PersonalScoreSummary> {
  const rows = await requireData<Array<{
    snapshot_id: string;
    ai_correct: number;
    ai_eligible: number;
    weighted_ai_score: number | string;
    fixture_component_count: number;
  }>>(client.rpc("snapshot_personal_ai_score", {
    p_guest_session_id: guestSessionId,
    p_play_run_id: playRunId,
    p_calculation_version: PERSONAL_SCORE_VERSION,
  }));
  const summary = rows[0];
  if (!summary) throw new Error("Personal score snapshot was not returned.");
  return loadPersonalScoreBySnapshot(client, playRunId, {
    snapshot_id: summary.snapshot_id,
    ai_correct: summary.ai_correct,
    ai_eligible: summary.ai_eligible,
    weighted_ai_score: summary.weighted_ai_score,
    fixture_component_count: summary.fixture_component_count,
  });
}

export async function loadPersonalScore(
  client: SupabaseClient,
  playRunId: string,
): Promise<PersonalScoreSummary> {
  const snapshot = await requireData<{
    id: string;
    raw_ai_correct: number;
    weighted_ai_score: number | string;
    base_rate_manifest_id: string;
  }>(client.from("result_score_snapshots")
    .select("id,raw_ai_correct,weighted_ai_score,base_rate_manifest_id")
    .eq("scope", "personal").eq("scope_id", playRunId)
    .eq("calculation_version", PERSONAL_SCORE_VERSION).single());
  const [eligible, fixtures] = await Promise.all([
    requireData<Array<{ dilemma_id: string }>>(client.from("result_score_components")
      .select("dilemma_id").eq("result_score_snapshot_id", snapshot.id).not("ai_prediction", "is", null)),
    requireData<Array<{ dilemma_id: string }>>(client.from("base_rate_manifest_components")
      .select("dilemma_id").eq("manifest_id", snapshot.base_rate_manifest_id).eq("source", "fixture")),
  ]);
  return loadPersonalScoreBySnapshot(client, playRunId, {
    snapshot_id: snapshot.id,
    ai_correct: snapshot.raw_ai_correct,
    ai_eligible: eligible.length,
    weighted_ai_score: snapshot.weighted_ai_score,
    fixture_component_count: fixtures.length,
  });
}

async function loadPersonalScoreBySnapshot(
  client: SupabaseClient,
  playRunId: string,
  summary: { snapshot_id: string; ai_correct: number; ai_eligible: number; weighted_ai_score: number | string; fixture_component_count: number },
): Promise<PersonalScoreSummary> {
  const components = await requireData<Array<{
    dilemma_id: string;
    subject_actual_option: SemanticOption;
    ai_prediction: SemanticOption | null;
    ai_correct: boolean | null;
    ai_weight: number | string | null;
    ai_followed_majority: boolean | null;
  }>>(client.from("result_score_components")
    .select("dilemma_id,subject_actual_option,ai_prediction,ai_correct,ai_weight,ai_followed_majority")
    .eq("result_score_snapshot_id", summary.snapshot_id));
  const snapshot = await requireData<{ base_rate_manifest_id: string }>(client.from("result_score_snapshots")
    .select("base_rate_manifest_id").eq("id", summary.snapshot_id).single());
  const rates = await requireData<Array<{
    dilemma_id: string;
    difficulty_class: "coin_flip" | "split" | "lopsided";
    source: "fixture" | "pilot" | "production";
  }>>(client.from("base_rate_manifest_components")
    .select("dilemma_id,difficulty_class,source").eq("manifest_id", snapshot.base_rate_manifest_id));
  const predictions = await requireData<Array<{
    dilemma_id: string;
    confidence: "low" | "medium" | "high" | null;
    eligible: boolean;
  }>>(client.from("ai_predictions").select("dilemma_id,confidence,eligible").eq("play_run_id", playRunId));
  const byId = new Map(rates.map((rate) => [rate.dilemma_id, rate]));
  const predictionById = new Map(predictions.map((prediction) => [prediction.dilemma_id, prediction]));
  return {
    snapshotId: summary.snapshot_id,
    aiCorrect: summary.ai_correct,
    aiEligible: summary.ai_eligible,
    weightedAiScore: Number(summary.weighted_ai_score),
    fixtureComponentCount: summary.fixture_component_count,
    components: components.map((component) => {
      const rate = byId.get(component.dilemma_id);
      if (!rate) throw new Error("Score component is missing its frozen base rate.");
      return {
        dilemmaId: component.dilemma_id,
        actualOption: component.subject_actual_option,
        aiPrediction: component.ai_prediction,
        aiConfidence: predictionById.get(component.dilemma_id)?.eligible
          ? predictionById.get(component.dilemma_id)?.confidence ?? null
          : null,
        aiCorrect: component.ai_correct,
        aiWeight: component.ai_weight === null ? null : Number(component.ai_weight),
        aiFollowedMajority: component.ai_followed_majority,
        difficultyClass: rate.difficulty_class,
        baseRateSource: rate.source,
      };
    }),
  };
}
