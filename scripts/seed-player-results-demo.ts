import { createHash } from "node:crypto";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";

import { CONTENT_CATALOG } from "../src/content/catalog";
import { QUESTION_SET_DATABASE_IDS } from "../src/content/database-ids";
import {
  PLAYER_RESULTS_DEMO_PLAYER_COUNT,
  PLAYER_RESULTS_DEMO_SET_SLUGS,
  playerResultsDemoCookieHash,
  playerResultsDemoGuestId,
  playerResultsDemoIdempotencyKey,
  playerResultsDemoOption,
  playerResultsDemoPredictionId,
  playerResultsDemoResponseId,
  playerResultsDemoRunId,
  type PlayerResultsDemoSetSlug,
} from "../src/lib/results/demo";
import {
  authorizePlayerResultsDemoTarget,
  type PlayerResultsDemoCommand,
} from "../src/lib/results/demo-target";

function required(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is required for the Personal results review seed.`);
  return value;
}

async function expectSuccess<T>(
  operation: PromiseLike<{ data: T | null; error: { message: string } | null }>,
): Promise<T | null> {
  const { data, error } = await operation;
  if (error) throw new Error(error.message);
  return data;
}

function chunks<T>(items: readonly T[], size: number): T[][] {
  const result: T[][] = [];
  for (let index = 0; index < items.length; index += size) result.push(items.slice(index, index + size));
  return result;
}

const command = (process.argv[2] ?? "seed") as PlayerResultsDemoCommand;
if (!(["seed", "status", "deactivate", "cleanup"] as const).includes(command)) {
  throw new Error("Usage: pnpm demo:results [seed|status|deactivate] [high-stakes-v1|social-stakes-v1]");
}
const requestedSetSlug = process.argv[3];
if (requestedSetSlug && !PLAYER_RESULTS_DEMO_SET_SLUGS.includes(requestedSetSlug as PlayerResultsDemoSetSlug)) {
  throw new Error("Demo set must be high-stakes-v1 or social-stakes-v1.");
}

const supabaseUrl = required("NEXT_PUBLIC_SUPABASE_URL");
const target = authorizePlayerResultsDemoTarget({
  command,
  confirmation: process.env.TROLLEY_PLAYER_RESULTS_CONFIRMATION,
  declaredProjectRef: process.env.TROLLEY_PLAYER_RESULTS_PROJECT_REF,
  supabaseUrl,
});
const hostedAuditReason = target.kind !== "local" && command !== "status"
  ? required("TROLLEY_PLAYER_RESULTS_AUDIT_REASON").trim()
  : null;
if (hostedAuditReason !== null && hostedAuditReason.length < 12) {
  throw new Error("TROLLEY_PLAYER_RESULTS_AUDIT_REASON must be specific.");
}
const client = createClient(supabaseUrl, required("SUPABASE_SERVICE_ROLE_KEY"), {
  auth: { persistSession: false, autoRefreshToken: false },
});

const demoSets = PLAYER_RESULTS_DEMO_SET_SLUGS.map((setSlug) => {
  const set = CONTENT_CATALOG.questionSets.find((candidate) => candidate.slug === setSlug);
  if (!set) throw new Error(`The ${setSlug} content manifest is unavailable.`);
  return {
    setSlug,
    set,
    questionSetId: QUESTION_SET_DATABASE_IDS[set.mode],
    wrongIndexes: new Set(setSlug === "high-stakes-v1" ? [2, 6, 9] : [1, 4, 8]),
  };
});
const selectedDemoSets = requestedSetSlug
  ? demoSets.filter((config) => config.setSlug === requestedSetSlug)
  : demoSets;

function demoRunIdList(setSlug: PlayerResultsDemoSetSlug): string[] {
  return Array.from(
    { length: PLAYER_RESULTS_DEMO_PLAYER_COUNT },
    (_, index) => playerResultsDemoRunId(index, setSlug),
  );
}

async function existingDemoRunIds(
  database: SupabaseClient,
  setSlug: PlayerResultsDemoSetSlug,
): Promise<string[]> {
  const runIds: string[] = [];
  for (const runChunk of chunks(demoRunIdList(setSlug), 80)) {
    const rows = await expectSuccess<Array<{ id: string }>>(database.from("play_runs").select("id").in("id", runChunk));
    runIds.push(...(rows ?? []).map((row) => row.id));
  }
  return runIds;
}

async function setDemoEligibility(database: SupabaseClient, eligible: boolean, runIds: readonly string[]): Promise<void> {
  for (const runChunk of chunks(runIds, 80)) {
    await expectSuccess(database.from("self_responses").update({ aggregate_eligible: eligible })
      .in("play_run_id", runChunk).neq("aggregate_eligible", eligible));
    await expectSuccess(database.from("play_runs").update({ aggregate_eligible: eligible }).in("id", runChunk));
  }
}

async function removeSyntheticAnalyticsEvents(database: SupabaseClient, runIds: readonly string[]): Promise<void> {
  for (const runChunk of chunks(runIds, 80)) {
    await expectSuccess(database.from("analytics_events").delete().in("play_run_id", runChunk));
  }
}

async function recordHostedAudit(action: "seed" | "deactivate"): Promise<void> {
  if (target.kind === "local") return;
  if (hostedAuditReason === null) throw new Error("Hosted audit reason is unavailable.");
  await expectSuccess(client.from("admin_audit_events").insert({
    actor_user_id: process.env.TROLLEY_ADMIN_ACTOR_ID || null,
    action: action === "seed" ? "seed_synthetic_player_comparisons" : "deactivate_synthetic_player_comparisons",
    target_type: "question_sets",
    target_id: selectedDemoSets.map((config) => config.setSlug).join(","),
    reason: hostedAuditReason,
  }));
}

async function seedPersonalPredictions(
  database: SupabaseClient,
  config: (typeof demoSets)[number],
): Promise<void> {
  const demoPlayer = 0;
  const predictions = config.set.dilemmas.map((dilemma, dilemmaIndex) => {
    const actual = playerResultsDemoOption(demoPlayer, dilemmaIndex, config.setSlug);
    const predicted = config.wrongIndexes.has(dilemmaIndex) ? (actual === "A" ? "B" : "A") : actual;
    return {
      id: playerResultsDemoPredictionId(dilemmaIndex, config.setSlug),
      play_run_id: playerResultsDemoRunId(demoPlayer, config.setSlug),
      subject_guest_session_id: playerResultsDemoGuestId(demoPlayer, config.setSlug),
      dilemma_id: dilemma.id,
      dilemma_version: dilemma.version,
      checkpoint: dilemmaIndex < 5 ? "A" : "B",
      predicted_option: predicted,
      confidence: dilemmaIndex % 3 === 0 ? "high" : dilemmaIndex % 3 === 1 ? "medium" : "low",
      reason_codes: ["local_demo_fixture"],
      model_id: "local-demo-prediction-v1",
      prompt_version: "trolley-player-results-demo-v1",
      request_id: `local-demo-${config.setSlug}-${dilemmaIndex + 1}`,
      sealed_payload_hash: createHash("sha256").update(`player-results-demo-${dilemma.id}`).digest("hex"),
      sealed_at: new Date(Date.now() - (20 - dilemmaIndex) * 60_000).toISOString(),
      eligible: true,
    };
  });
  await expectSuccess(database.from("ai_predictions").upsert(predictions, { onConflict: "id", ignoreDuplicates: true }));
  await expectSuccess(database.rpc("freeze_personal_base_rate_manifest", {
    p_guest_session_id: playerResultsDemoGuestId(demoPlayer, config.setSlug),
    p_play_run_id: playerResultsDemoRunId(demoPlayer, config.setSlug),
  }));
  await expectSuccess(database.rpc("snapshot_personal_ai_score", {
    p_guest_session_id: playerResultsDemoGuestId(demoPlayer, config.setSlug),
    p_play_run_id: playerResultsDemoRunId(demoPlayer, config.setSlug),
    p_calculation_version: "personal-score-v1",
  }));
}

async function seedSet(config: (typeof demoSets)[number], expiresAt: string): Promise<number> {
  const setRow = await expectSuccess<{ id: string }>(client.from("question_sets")
    .select("id").eq("id", config.questionSetId).single());
  if (!setRow) throw new Error("Run pnpm db:seed before creating Personal results demo data.");

  const guests = Array.from({ length: PLAYER_RESULTS_DEMO_PLAYER_COUNT }, (_, playerIndex) => ({
    id: playerResultsDemoGuestId(playerIndex, config.setSlug),
    cookie_hash: playerResultsDemoCookieHash(playerIndex, config.setSlug),
    expires_at: expiresAt,
  }));
  await expectSuccess(client.from("guest_sessions").upsert(guests, { onConflict: "id", ignoreDuplicates: true }));

  const runs = Array.from({ length: PLAYER_RESULTS_DEMO_PLAYER_COUNT }, (_, playerIndex) => ({
    id: playerResultsDemoRunId(playerIndex, config.setSlug),
    question_set_id: config.questionSetId,
    prediction_profile_id: null,
    guest_session_id: playerResultsDemoGuestId(playerIndex, config.setSlug),
    entry_type: "direct",
    status: "completed",
    current_position: 10,
    aggregate_eligible: true,
    started_at: new Date(Date.now() - (playerIndex + 2) * 60_000).toISOString(),
    completed_at: new Date(Date.now() - (playerIndex + 1) * 60_000).toISOString(),
  }));
  await expectSuccess(client.from("play_runs").upsert(runs, { onConflict: "id", ignoreDuplicates: true }));

  const responses = runs.flatMap((run, playerIndex) => config.set.dilemmas.map((dilemma, dilemmaIndex) => {
    const option = playerResultsDemoOption(playerIndex, dilemmaIndex, config.setSlug);
    return {
      id: playerResultsDemoResponseId(playerIndex, dilemmaIndex, config.setSlug),
      play_run_id: run.id,
      guest_session_id: playerResultsDemoGuestId(playerIndex, config.setSlug),
      dilemma_id: dilemma.id,
      dilemma_version: dilemma.version,
      source_context: "direct",
      initial_option: option,
      final_option: option,
      response_ms: 8_000 + ((playerIndex * 977 + dilemmaIndex * 1_319) % 42_000),
      idempotency_key: playerResultsDemoIdempotencyKey(playerIndex, dilemmaIndex, config.setSlug),
      aggregate_eligible: true,
    };
  }));
  for (const responseChunk of chunks(responses, 100)) {
    await expectSuccess(client.from("self_responses").upsert(responseChunk, { onConflict: "id", ignoreDuplicates: true }));
  }
  await setDemoEligibility(client, true, runs.map((run) => run.id));
  if (target.kind === "local") await seedPersonalPredictions(client, config);
  console.log(`Seeded ${PLAYER_RESULTS_DEMO_PLAYER_COUNT} durable synthetic ${config.set.title} review players and ${responses.length} locked answers.`);
  return responses.length;
}

async function seed(): Promise<void> {
  const existingRunIds = (await Promise.all(selectedDemoSets.map((config) =>
    existingDemoRunIds(client, config.setSlug)))).flat();
  await setDemoEligibility(client, false, existingRunIds);
  const expiresAt = target.kind === "local"
    ? new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString()
    : "2099-12-31T23:59:59.000Z";
  for (const config of selectedDemoSets) await seedSet(config, expiresAt);
  const seededRunIds = selectedDemoSets.flatMap((config) => demoRunIdList(config.setSlug));
  if (target.kind !== "local") await removeSyntheticAnalyticsEvents(client, seededRunIds);
  await recordHostedAudit("seed");
  await status();
  for (const config of selectedDemoSets) {
    if (target.kind !== "local") continue;
    console.log(`Open http://127.0.0.1:3000/play/${config.setSlug}?demo=1`);
  }
}

async function status(): Promise<void> {
  for (const config of selectedDemoSets) {
    const runIds = await existingDemoRunIds(client, config.setSlug);
    let eligibleResponses = 0;
    for (const runChunk of chunks(runIds, 80)) {
      const result = await client.from("self_responses").select("id", { count: "exact", head: true })
        .in("play_run_id", runChunk).eq("aggregate_eligible", true);
      if (result.error) throw new Error(result.error.message);
      eligibleResponses += result.count ?? 0;
    }
    const aggregates = await expectSuccess<Array<{
      dilemma_id: string;
      eligible_count: number;
      option_a_count: number;
      option_b_count: number;
    }>>(client.from("aggregate_dilemma_results")
      .select("dilemma_id,eligible_count,option_a_count,option_b_count").eq("question_set_id", config.questionSetId)
      .eq("segment_key", "global").eq("segment_value", "all"));
    const aggregateByDilemma = new Map((aggregates ?? []).map((row) => [row.dilemma_id, row]));
    const orderedAggregates = config.set.dilemmas.map((dilemma) => aggregateByDilemma.get(dilemma.id));
    console.log(`${config.set.title} review seed: ${runIds.length} runs and ${eligibleResponses} eligible synthetic answers.`);
    console.log(`${config.set.title} eligible counts: ${orderedAggregates.map((row) => row?.eligible_count ?? 0).join(", ")}.`);
    console.log(`${config.set.title} A/B splits: ${orderedAggregates.map((row) =>
      row ? `${row.option_a_count}/${row.option_b_count}` : "missing").join(", ")}.`);
  }
}

async function deactivate(): Promise<void> {
  const runIds = (await Promise.all(selectedDemoSets.map((config) =>
    existingDemoRunIds(client, config.setSlug)))).flat();
  await setDemoEligibility(client, false, runIds);
  if (target.kind !== "local") await removeSyntheticAnalyticsEvents(client, runIds);
  await recordHostedAudit("deactivate");
  console.log(`Deactivated ${runIds.length} synthetic review runs. Immutable rows remain and can be reactivated by the guarded seed command.`);
  await status();
}

if (command === "seed") await seed();
if (command === "status") await status();
if (command === "deactivate" || command === "cleanup") await deactivate();
