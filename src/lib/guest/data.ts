import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";

import { CONTENT_CATALOG, LEGACY_WARMUP_QUESTIONS, WARMUP_BANK_VERSION } from "@/content/catalog";
import { QUESTION_SET_DATABASE_IDS } from "@/content/database-ids";
import type { DilemmaDefinition, SemanticOption, WarmupQuestion } from "@/content/types";
import { getServerEnvironment } from "@/lib/env/config";
import type { PredictionCheckpoint } from "@/lib/ai/predictions";
import { createServiceClient, optionalData, requireData } from "@/lib/supabase/service";
import { ensurePersonalManifest, ensurePersonalScore, loadPersonalScore, PERSONAL_SCORE_VERSION, type PersonalScoreSummary } from "@/lib/scoring/personal";
import { PLAYER_RESULTS_DEMO_SET_SLUGS, playerResultsDemoRunId, type PlayerResultsDemoSetSlug } from "@/lib/results/demo";

import { assignWarmups, hashWarmupAssignment, type WarmupAssignment } from "./assignment";
import { verifyGuestCredential } from "./credential";
import { classifyGuestCredentialHint, type GuestCredentialHint } from "./recovery-hint";

export type GuestSession = Readonly<{ id: string; cookie_hash: string; expires_at: string; claimed_by_user_id: string | null }>;

export async function resolveGuestCredentialHint(
  credential: string | undefined,
  client: SupabaseClient = createServiceClient(),
): Promise<GuestCredentialHint> {
  if (!credential) return "inactive";
  const verified = verifyGuestCredential(credential, getServerEnvironment().APP_SESSION_SECRET);
  if (!verified) return "inactive";
  const guestResult = await client
    .from("guest_sessions")
    .select("id,cookie_hash,expires_at,claimed_by_user_id")
    .eq("id", verified.sessionId)
    .eq("cookie_hash", verified.credentialHash)
    .maybeSingle();
  const guest = guestResult.data as GuestSession | null;
  if (guestResult.error || !guest) return "inactive";
  if (guest.claimed_by_user_id) {
    return classifyGuestCredentialHint({
      claimedByUserId: guest.claimed_by_user_id,
      expiresAt: guest.expires_at,
    }, false);
  }

  const runResult = await client
    .from("play_runs")
    .select("prediction_profile_id")
    .eq("guest_session_id", guest.id);
  if (runResult.error) return "inactive";
  const profileIds = [...new Set((runResult.data ?? []).map((run) => run.prediction_profile_id).filter(Boolean))];
  if (profileIds.length) {
    const accountProfile = await client
      .from("prediction_profiles")
      .select("id")
      .in("id", profileIds)
      .not("user_id", "is", null)
      .limit(1)
      .maybeSingle();
    if (!accountProfile.error && accountProfile.data) {
      return classifyGuestCredentialHint({
        claimedByUserId: null,
        expiresAt: guest.expires_at,
      }, true);
    }
  }

  return classifyGuestCredentialHint({
    claimedByUserId: null,
    expiresAt: guest.expires_at,
  }, false);
}

export type PlayerComparison = Readonly<{
  optionACount: number;
  optionBCount: number;
  eligibleCount: number;
}>;

export async function resolveGuestCredential(
  credential: string | undefined,
  client: SupabaseClient = createServiceClient(),
): Promise<GuestSession | null> {
  if (!credential) return null;
  const verified = verifyGuestCredential(credential, getServerEnvironment().APP_SESSION_SECRET);
  if (!verified) return null;
  const { data, error } = await client
    .from("guest_sessions")
    .select("id,cookie_hash,expires_at,claimed_by_user_id")
    .eq("id", verified.sessionId)
    .eq("cookie_hash", verified.credentialHash)
    .maybeSingle();
  if (error || !data || data.claimed_by_user_id || new Date(data.expires_at) <= new Date()) return null;
  return data as GuestSession;
}

export async function buildWarmupAssignment(client: SupabaseClient): Promise<readonly WarmupAssignment[]> {
  const { data, error } = await client.from("prediction_profile_assignments").select("profile_question_id");
  if (error) throw new Error(error.message);
  const usage: Record<string, number> = {};
  for (const row of data ?? []) usage[row.profile_question_id] = (usage[row.profile_question_id] ?? 0) + 1;
  return assignWarmups(CONTENT_CATALOG.warmupBank.questions, usage);
}

export async function startGuestRun(
  client: SupabaseClient,
  guestSessionId: string,
  setSlug: string,
): Promise<{ runId: string; profileId: string; profileReused: boolean }> {
  const set = CONTENT_CATALOG.questionSets.find((candidate) => candidate.slug === setSlug);
  if (!set) throw new Error("Unknown question set.");
  const assignments = await buildWarmupAssignment(client);
  const payload = assignments.map((assignment) => ({
    question_id: assignment.questionId,
    question_version: assignment.questionVersion,
    position: assignment.position,
    option_order_variant: assignment.optionOrderVariant,
  }));
  const rows = await requireData<Array<{
    play_run_id: string;
    prediction_profile_id: string;
    profile_reused: boolean;
  }>>(client.rpc("start_guest_play", {
    p_guest_session_id: guestSessionId,
    p_question_set_id: QUESTION_SET_DATABASE_IDS[set.mode],
    p_warmup_bank_version: set.warmupBankVersion,
    p_assignment_hash: hashWarmupAssignment(assignments),
    p_assignments: payload,
  }));
  const row = rows[0];
  if (!row) throw new Error("Guest play did not start.");
  return { runId: row.play_run_id, profileId: row.prediction_profile_id, profileReused: row.profile_reused };
}

export async function startGuestRunWithAccountProfile(
  client: SupabaseClient,
  guestSessionId: string,
  userId: string,
  setSlug: string,
): Promise<{ runId: string; profileId: string; profileReused: true } | null> {
  const set = CONTENT_CATALOG.questionSets.find((candidate) => candidate.slug === setSlug);
  if (!set) throw new Error("Unknown question set.");
  const rows = await requireData<Array<{
    play_run_id: string;
    prediction_profile_id: string;
    profile_reused: boolean;
  }>>(client.rpc("start_guest_play_with_account_profile", {
    p_guest_session_id: guestSessionId,
    p_user_id: userId,
    p_question_set_id: QUESTION_SET_DATABASE_IDS[set.mode],
    p_warmup_bank_version: set.warmupBankVersion,
  }));
  const row = rows[0];
  if (!row) return null;
  return { runId: row.play_run_id, profileId: row.prediction_profile_id, profileReused: true };
}

export type GuestPlayState =
  | { kind: "none" }
  | { kind: "eligible" }
  | { kind: "checkpoint"; runId: string; checkpoint: PredictionCheckpoint }
  | {
      kind: "warmup";
      runId: string;
      profileId: string;
      current: number;
      total: 4 | 6;
      question: WarmupQuestion;
      optionOrder: readonly [SemanticOption, SemanticOption];
    }
  | {
      kind: "dilemma";
      runId: string;
      presentationId: string;
      current: number;
      dilemma: DilemmaDefinition;
      optionOrder: readonly [SemanticOption, SemanticOption];
      draftOption: SemanticOption | null;
      draftSequence: number;
      firstRenderedAt: string | null;
      profileReused: boolean;
    }
  | {
      kind: "reveal";
      runId: string;
      presentationId: string;
      current: number;
      dilemma: DilemmaDefinition;
      chosenOption: SemanticOption;
      responseMs: number | null;
      aiPrediction: SemanticOption | null;
      aiConfidence: "low" | "medium" | "high" | null;
      aiCorrect: boolean | null;
      runningAiCorrect: number;
      runningAiEligible: number;
      playerComparison: PlayerComparison | null;
    }
  | {
      kind: "result";
      runId: string;
      answers: readonly {
        dilemma: DilemmaDefinition;
        finalOption: SemanticOption;
        responseMs: number | null;
        playerComparison: PlayerComparison | null;
      }[];
      score: PersonalScoreSummary;
    };

async function loadPlayerComparisons(
  client: SupabaseClient,
  setSlug: string,
): Promise<Map<string, PlayerComparison>> {
  const set = CONTENT_CATALOG.questionSets.find((candidate) => candidate.slug === setSlug);
  if (!set) return new Map();
  const rows = await requireData<Array<{
    dilemma_id: string;
    dilemma_version: number;
    option_a_count: number;
    option_b_count: number;
    eligible_count: number;
    suppressed: boolean;
  }>>(client.from("aggregate_dilemma_results")
    .select("dilemma_id,dilemma_version,option_a_count,option_b_count,eligible_count,suppressed")
    .eq("question_set_id", QUESTION_SET_DATABASE_IDS[set.mode])
    .eq("segment_key", "global")
    .eq("segment_value", "all"));
  return new Map(rows.filter((row) => !row.suppressed && row.eligible_count >= 20).map((row) => [
    `${row.dilemma_id}:${row.dilemma_version}`,
    { optionACount: row.option_a_count, optionBCount: row.option_b_count, eligibleCount: row.eligible_count },
  ]));
}

async function buildCompletedResult(
  client: SupabaseClient,
  setSlug: string,
  runId: string,
  score: PersonalScoreSummary,
): Promise<GuestPlayState> {
  const set = CONTENT_CATALOG.questionSets.find((candidate) => candidate.slug === setSlug);
  if (!set) return { kind: "none" };
  const [responses, comparisons] = await Promise.all([
    requireData<Array<{
      dilemma_id: string;
      dilemma_version: number;
      final_option: SemanticOption;
      response_ms: number | null;
    }>>(client.from("self_responses")
      .select("dilemma_id,dilemma_version,final_option,response_ms")
      .eq("play_run_id", runId)),
    loadPlayerComparisons(client, setSlug),
  ]);
  const byDilemma = new Map(responses.map((response) => [
    `${response.dilemma_id}:${response.dilemma_version}`,
    response,
  ]));
  return {
    kind: "result",
    runId,
    score,
    answers: set.dilemmas.map((dilemma) => {
      const key = `${dilemma.id}:${dilemma.version}`;
      const response = byDilemma.get(key);
      if (!response) throw new Error("Completed run is missing a canonical answer.");
      return {
        dilemma,
        finalOption: response.final_option,
        responseMs: response.response_ms,
        playerComparison: comparisons.get(key) ?? null,
      };
    }),
  };
}

export async function loadGuestPlayState(
  credential: string | undefined,
  setSlug: string,
  client: SupabaseClient = createServiceClient(),
): Promise<GuestPlayState> {
  const guest = await resolveGuestCredential(credential, client);
  if (!guest) return { kind: "none" };
  return loadGuestPlayStateForGuest(guest, setSlug, client);
}

export async function loadGuestPlayStateForGuest(
  guest: GuestSession,
  setSlug: string,
  client: SupabaseClient = createServiceClient(),
): Promise<GuestPlayState> {
  const set = CONTENT_CATALOG.questionSets.find((candidate) => candidate.slug === setSlug);
  if (!set) return { kind: "none" };
  const runResult = await client.from("play_runs").select("id,prediction_profile_id,status,current_position,created_at")
    .eq("guest_session_id", guest.id)
    .eq("question_set_id", QUESTION_SET_DATABASE_IDS[set.mode])
    .neq("status", "abandoned")
    .maybeSingle();
  if (runResult.error) throw new Error(runResult.error.message);
  const run = runResult.data as {
    id: string;
    prediction_profile_id: string;
    status: string;
    current_position: number;
    created_at: string;
  } | null;
  if (!run) return { kind: "eligible" };

  const profile = await requireData<{ status: string; completed_at: string | null; warmup_bank_version: string }>(
    client.from("prediction_profiles").select("status,completed_at,warmup_bank_version").eq("id", run.prediction_profile_id).single(),
  );
  if (profile.status === "completed" || run.status === "checkpoint" || run.status === "playing") {
    if (run.current_position > 0) {
      const pending = await optionalData<{
        id: string;
        dilemma_id: string;
        dilemma_version: number;
        position: number;
      } | null>(client.from("dilemma_presentations")
        .select("id,dilemma_id,dilemma_version,position")
        .eq("play_run_id", run.id)
        .eq("position", run.current_position)
        .is("reveal_acknowledged_at", null)
        .maybeSingle());
      if (pending) {
        const [response, prediction, allResponses, allPredictions, comparisons] = await Promise.all([
          requireData<{ final_option: SemanticOption; response_ms: number | null }>(client.from("self_responses")
            .select("final_option,response_ms").eq("play_run_id", run.id)
            .eq("dilemma_id", pending.dilemma_id).eq("dilemma_version", pending.dilemma_version).single()),
          optionalData<{ predicted_option: SemanticOption | null; confidence: "low" | "medium" | "high" | null; eligible: boolean }>(
            client.from("ai_predictions").select("predicted_option,confidence,eligible").eq("play_run_id", run.id)
              .eq("dilemma_id", pending.dilemma_id).eq("dilemma_version", pending.dilemma_version).maybeSingle(),
          ),
          requireData<Array<{ dilemma_id: string; final_option: SemanticOption }>>(client.from("self_responses")
            .select("dilemma_id,final_option").eq("play_run_id", run.id)),
          requireData<Array<{ dilemma_id: string; predicted_option: SemanticOption | null; eligible: boolean }>>(client.from("ai_predictions")
            .select("dilemma_id,predicted_option,eligible").eq("play_run_id", run.id)),
          loadPlayerComparisons(client, setSlug),
        ]);
        const eligiblePrediction = prediction?.eligible ? prediction.predicted_option : null;
        const actualById = new Map(allResponses.map((item) => [item.dilemma_id, item.final_option]));
        const eligibleSoFar = allPredictions.filter((item) => item.eligible && actualById.has(item.dilemma_id));
        const correctSoFar = eligibleSoFar.filter((item) => item.predicted_option === actualById.get(item.dilemma_id)).length;
        const dilemma = set.dilemmas.find((item) => item.id === pending.dilemma_id && item.version === pending.dilemma_version);
        if (!dilemma) throw new Error("Reveal dilemma is missing from the versioned catalog.");
        return {
          kind: "reveal", runId: run.id, presentationId: pending.id, current: pending.position, dilemma,
          chosenOption: response.final_option, responseMs: response.response_ms,
          aiPrediction: eligiblePrediction,
          aiConfidence: prediction?.eligible ? prediction.confidence : null,
          aiCorrect: eligiblePrediction ? eligiblePrediction === response.final_option : null,
          runningAiCorrect: correctSoFar,
          runningAiEligible: eligibleSoFar.length,
          playerComparison: comparisons.get(`${pending.dilemma_id}:${pending.dilemma_version}`) ?? null,
        };
      }
    }
    if (run.current_position >= 10) {
      await requireData(client.rpc("complete_direct_run_without_ai", {
        p_guest_session_id: guest.id,
        p_play_run_id: run.id,
      }));
      const score = await ensurePersonalScore(client, guest.id, run.id);
      return buildCompletedResult(client, setSlug, run.id, score);
    }
    if (run.current_position === 0) {
      await ensurePersonalManifest(client, guest.id, run.id);
      const checkpoint = await optionalData<{ status: "succeeded" | "failed" } | null>(
        client.from("ai_prediction_batches").select("status")
          .eq("play_run_id", run.id).eq("checkpoint", "A").maybeSingle(),
      );
      if (!checkpoint) return { kind: "checkpoint", runId: run.id, checkpoint: "A" };
    }
    if (run.current_position === 5) {
      const checkpoint = await optionalData<{ status: "succeeded" | "failed" } | null>(
        client.from("ai_prediction_batches").select("status")
          .eq("play_run_id", run.id).eq("checkpoint", "B").maybeSingle(),
      );
      if (!checkpoint) return { kind: "checkpoint", runId: run.id, checkpoint: "B" };
    }
    await requireData(client.rpc("prepare_direct_play", {
      p_guest_session_id: guest.id,
      p_play_run_id: run.id,
    }));
    const presentation = await requireData<{
      id: string;
      dilemma_id: string;
      dilemma_version: number;
      position: number;
      option_order_variant: "AB" | "BA";
      draft_option: SemanticOption | null;
      draft_sequence: number;
      first_rendered_at: string | null;
    }>(client.from("dilemma_presentations")
      .select("id,dilemma_id,dilemma_version,position,option_order_variant,draft_option,draft_sequence,first_rendered_at")
      .eq("play_run_id", run.id)
      .eq("position", run.current_position + 1)
      .single());
    const dilemma = set.dilemmas.find(
      (candidate) => candidate.id === presentation.dilemma_id && candidate.version === presentation.dilemma_version,
    );
    if (!dilemma) throw new Error("Prepared dilemma is missing from the versioned catalog.");
    return {
      kind: "dilemma",
      runId: run.id,
      presentationId: presentation.id,
      current: presentation.position,
      dilemma,
      optionOrder: presentation.option_order_variant === "AB" ? ["A", "B"] : ["B", "A"],
      draftOption: presentation.draft_option,
      draftSequence: presentation.draft_sequence,
      firstRenderedAt: presentation.first_rendered_at,
      profileReused: Boolean(profile.completed_at && new Date(run.created_at) >= new Date(profile.completed_at)),
    };
  }

  const [assignments, responses] = await Promise.all([
    requireData<Array<{ profile_question_id: string; profile_question_version: number; position: number; option_order_variant: "AB" | "BA" }>>(
      client.from("prediction_profile_assignments")
        .select("profile_question_id,profile_question_version,position,option_order_variant")
        .eq("prediction_profile_id", run.prediction_profile_id)
        .order("position"),
    ),
    requireData<Array<{ profile_question_id: string; profile_question_version: number }>>(
      client.from("profile_responses").select("profile_question_id,profile_question_version")
        .eq("prediction_profile_id", run.prediction_profile_id),
    ),
  ]);
  const answered = new Set(responses.map((response) => `${response.profile_question_id}:${response.profile_question_version}`));
  const next = assignments.find((assignment) => !answered.has(`${assignment.profile_question_id}:${assignment.profile_question_version}`));
  if (!next) throw new Error("Completed warm-up profile did not advance the run.");
  const warmupQuestions = profile.warmup_bank_version === WARMUP_BANK_VERSION
    ? CONTENT_CATALOG.warmupBank.questions
    : LEGACY_WARMUP_QUESTIONS;
  const question = warmupQuestions.find(
    (candidate) => candidate.id === next.profile_question_id && candidate.version === next.profile_question_version,
  );
  if (!question) throw new Error("Assigned warm-up is missing from the versioned catalog.");
  return {
    kind: "warmup",
    runId: run.id,
    profileId: run.prediction_profile_id,
    current: responses.length + 1,
    total: profile.warmup_bank_version === WARMUP_BANK_VERSION
      ? CONTENT_CATALOG.warmupBank.questionsPerProfile
      : 4,
    question,
    optionOrder: next.option_order_variant === "AB" ? ["A", "B"] : ["B", "A"],
  };
}

export async function loadVerifiedResultState(
  userId: string,
  setSlug: string,
  client: SupabaseClient = createServiceClient(),
): Promise<GuestPlayState> {
  const set = CONTENT_CATALOG.questionSets.find((candidate) => candidate.slug === setSlug);
  if (!set) return { kind: "none" };
  const run = await optionalData<{
    id: string;
    status: string;
    guest_session_id: string | null;
  } | null>(client.from("play_runs").select("id,status,guest_session_id")
    .eq("user_id", userId).eq("question_set_id", QUESTION_SET_DATABASE_IDS[set.mode])
    .eq("current_position", 10).neq("status", "abandoned")
    .eq("aggregate_eligible", true).order("created_at").limit(1).maybeSingle());
  if (!run) return { kind: "none" };
  const responses = await requireData<Array<{ id: string }>>(client.from("self_responses")
    .select("id").eq("play_run_id", run.id));
  if (responses.length !== 10) return { kind: "none" };

  if (run.guest_session_id) {
    if (run.status !== "completed") {
      await requireData(client.rpc("complete_direct_run_without_ai", {
        p_guest_session_id: run.guest_session_id,
        p_play_run_id: run.id,
      }));
    }
    await ensurePersonalManifest(client, run.guest_session_id, run.id);
    return buildCompletedResult(client, setSlug, run.id, await ensurePersonalScore(
      client,
      run.guest_session_id,
      run.id,
    ));
  }

  const snapshot = await optionalData<{ id: string } | null>(client.from("result_score_snapshots").select("id")
    .eq("scope", "personal").eq("scope_id", run.id)
    .eq("calculation_version", PERSONAL_SCORE_VERSION).maybeSingle());
  if (!snapshot || run.status !== "completed") return { kind: "none" };
  return buildCompletedResult(client, setSlug, run.id, await loadPersonalScore(client, run.id));
}

export async function loadLocalDemoResultState(
  setSlug: string,
  client: SupabaseClient = createServiceClient(),
): Promise<GuestPlayState> {
  if (!PLAYER_RESULTS_DEMO_SET_SLUGS.includes(setSlug as PlayerResultsDemoSetSlug)) return { kind: "none" };
  const runId = playerResultsDemoRunId(0, setSlug as PlayerResultsDemoSetSlug);
  const run = await optionalData<{ id: string } | null>(client.from("play_runs").select("id")
    .eq("id", runId).eq("status", "completed").eq("aggregate_eligible", true).maybeSingle());
  if (!run) return { kind: "none" };
  return buildCompletedResult(client, setSlug, run.id, await loadPersonalScore(client, run.id));
}
