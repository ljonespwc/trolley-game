import { createHash, randomUUID } from "node:crypto";
import { describe, expect, it } from "vitest";

import { CONTENT_CATALOG } from "@/content/catalog";
import { QUESTION_SET_DATABASE_IDS } from "@/content/database-ids";
import { createServiceClient, requireData } from "@/lib/supabase/service";

import { ensurePredictionCheckpoint } from "./predictions";
import { ensureGlobalForecasts } from "./forecasts";

const runLiveCheckpoint = process.env.RUN_LIVE_AI_CHECKPOINT === "1";

describe.skipIf(!runLiveCheckpoint)("live two-checkpoint AI acceptance", () => {
  it("seals two real five-prediction Gemini batches without rendering first", async () => {
    const client = createServiceClient();
    const guestId = randomUUID();
    await requireData(client.from("guest_sessions").insert({
      id: guestId,
      cookie_hash: createHash("sha256").update(randomUUID()).digest("hex"),
      age_16_confirmed_at: new Date().toISOString(),
      expires_at: new Date(Date.now() + 30 * 86_400_000).toISOString(),
    }).select("id").single());
    const assignments = [
      { question_id: "warm_rules_outcomes_v1", question_version: 1, position: 1, option_order_variant: "AB" },
      { question_id: "warm_early_arrival_v1", question_version: 1, position: 2, option_order_variant: "BA" },
      { question_id: "warm_group_photo_v1", question_version: 1, position: 3, option_order_variant: "AB" },
      { question_id: "warm_line_cut_v1", question_version: 1, position: 4, option_order_variant: "BA" },
    ];
    const started = await requireData<Array<{ play_run_id: string }>>(client.rpc("start_guest_play", {
      p_guest_session_id: guestId,
      p_question_set_id: QUESTION_SET_DATABASE_IDS.high_stakes,
      p_warmup_bank_version: "trolley-warmups-v1",
      p_assignment_hash: createHash("sha256").update(JSON.stringify(assignments)).digest("hex"),
      p_assignments: assignments,
    }));
    const runId = started[0]!.play_run_id;
    for (const assignment of assignments) {
      await requireData(client.rpc("submit_guest_warmup", {
        p_guest_session_id: guestId,
        p_play_run_id: runId,
        p_profile_question_id: assignment.question_id,
        p_profile_question_version: assignment.question_version,
        p_semantic_option: "A",
        p_idempotency_key: randomUUID(),
      }));
    }

    const set = CONTENT_CATALOG.questionSets[0];
    await expect(ensurePredictionCheckpoint(client, guestId, runId, set, "A")).resolves.toMatchObject({ status: "succeeded" });
    await requireData(client.from("self_responses").insert(set.dilemmas.slice(0, 5).map((dilemma) => ({
      play_run_id: runId,
      guest_session_id: guestId,
      dilemma_id: dilemma.id,
      dilemma_version: dilemma.version,
      source_context: "direct",
      initial_option: "A",
      final_option: "A",
      idempotency_key: randomUUID(),
      aggregate_eligible: true,
    }))).select("id"));
    await expect(ensurePredictionCheckpoint(client, guestId, runId, set, "B")).resolves.toMatchObject({ status: "succeeded" });

    const [batches, predictions] = await Promise.all([
      requireData<Array<{ status: string; latency_ms: number; input_tokens: number | null; output_tokens: number | null }>>(
        client.from("ai_prediction_batches").select("status,latency_ms,input_tokens,output_tokens").eq("play_run_id", runId),
      ),
      requireData<Array<{ eligible: boolean; sealed_at: string }>>(
        client.from("ai_predictions").select("eligible,sealed_at").eq("play_run_id", runId),
      ),
    ]);
    expect(batches).toHaveLength(2);
    expect(batches.every((batch) => batch.status === "succeeded" && batch.latency_ms >= 0)).toBe(true);
    expect(predictions).toHaveLength(10);
    expect(predictions.every((prediction) => prediction.eligible)).toBe(true);
  }, 90_000);

  it("seals independent real launch forecasts for both modes", async () => {
    const client = createServiceClient();
    await expect(ensureGlobalForecasts(client, CONTENT_CATALOG.questionSets[0])).resolves.toMatchObject({ count: 10 });
    await expect(ensureGlobalForecasts(client, CONTENT_CATALOG.questionSets[1])).resolves.toMatchObject({ count: 10 });
    const forecasts = await requireData<Array<{ question_set_id: string; predicted_a_share: number }>>(
      client.from("global_ai_forecasts").select("question_set_id,predicted_a_share"),
    );
    expect(forecasts).toHaveLength(20);
    expect(new Set(forecasts.map((forecast) => forecast.question_set_id)).size).toBe(2);
    expect(forecasts.every((forecast) => forecast.predicted_a_share >= 0 && forecast.predicted_a_share <= 1)).toBe(true);
  }, 120_000);
});
