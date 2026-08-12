import { createHash, randomUUID } from "node:crypto";
import { describe, expect, it } from "vitest";

import { CONTENT_CATALOG } from "@/content/catalog";
import { QUESTION_SET_DATABASE_IDS } from "@/content/database-ids";
import { createServiceClient, requireData } from "@/lib/supabase/service";

import type { AiPredictionInput, AiProvider } from "./provider";
import { ensurePredictionCheckpoint } from "./predictions";

const runConcurrencyTest = process.env.RUN_AI_CHECKPOINT_CONCURRENCY === "1";

describe.skipIf(!runConcurrencyTest)("atomic AI checkpoint generation", () => {
  it("allows one provider invocation for concurrent requests at checkpoints A and B", async () => {
    const client = createServiceClient();
    const guestId = randomUUID();
    await requireData(client.from("guest_sessions").insert({
      id: guestId,
      cookie_hash: createHash("sha256").update(randomUUID()).digest("hex"),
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

    const provider = new CountingProvider();
    const set = CONTENT_CATALOG.questionSets.find((candidate) => candidate.mode === "high_stakes")!;

    const checkpointA = await Promise.all([
      ensurePredictionCheckpoint(client, guestId, runId, set, "A", provider, 0),
      ensurePredictionCheckpoint(client, guestId, runId, set, "A", provider, 0),
    ]);
    expect(checkpointA.map((result) => result.status).sort()).toEqual(["generating", "succeeded"]);
    expect(provider.calls).toBe(1);
    await expect(ensurePredictionCheckpoint(client, guestId, runId, set, "A", provider, 0))
      .resolves.toEqual({ status: "succeeded", reused: true });
    expect(provider.calls).toBe(1);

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

    const checkpointB = await Promise.all([
      ensurePredictionCheckpoint(client, guestId, runId, set, "B", provider, 0),
      ensurePredictionCheckpoint(client, guestId, runId, set, "B", provider, 0),
    ]);
    expect(checkpointB.map((result) => result.status).sort()).toEqual(["generating", "succeeded"]);
    expect(provider.calls).toBe(2);
    await expect(ensurePredictionCheckpoint(client, guestId, runId, set, "B", provider, 0))
      .resolves.toEqual({ status: "succeeded", reused: true });
    expect(provider.calls).toBe(2);

    const [batches, reservations, predictions] = await Promise.all([
      requireData<Array<{ checkpoint: "A" | "B" }>>(
        client.from("ai_prediction_batches").select("checkpoint").eq("play_run_id", runId),
      ),
      requireData<Array<{ checkpoint: "A" | "B"; status: string }>>(
        client.from("ai_prediction_reservations").select("checkpoint,status").eq("play_run_id", runId),
      ),
      requireData<Array<{ checkpoint: "A" | "B" }>>(
        client.from("ai_predictions").select("checkpoint").eq("play_run_id", runId),
      ),
    ]);
    expect(batches).toHaveLength(2);
    expect(reservations).toHaveLength(2);
    expect(reservations.every((reservation) => reservation.status === "succeeded")).toBe(true);
    expect(predictions).toHaveLength(10);
  });
});

class CountingProvider implements AiProvider {
  calls = 0;

  async healthcheck() {
    return {
      provider: "gemini" as const,
      model: "concurrency-test",
      status: "available" as const,
      latencyMs: 0,
      requestId: null,
    };
  }

  async predictBatch(input: AiPredictionInput) {
    this.calls += 1;
    await new Promise((resolve) => setTimeout(resolve, 100));
    return {
      predictions: input.targets.map((target) => ({
        dilemmaId: target.dilemmaId,
        predictedOption: "A" as const,
        confidence: "medium" as const,
        reasonCodes: ["favors_total_outcome" as const],
      })),
      provider: "gemini" as const,
      model: "concurrency-test",
      requestId: `concurrency-${this.calls}`,
      latencyMs: 100,
      inputTokens: 100,
      outputTokens: 50,
    };
  }
}
