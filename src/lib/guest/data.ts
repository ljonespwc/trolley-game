import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";

import { CONTENT_CATALOG } from "@/content/catalog";
import { QUESTION_SET_DATABASE_IDS } from "@/content/database-ids";
import type { SemanticOption, WarmupQuestion } from "@/content/types";
import { getServerEnvironment } from "@/lib/env/config";
import { createServiceClient, requireData } from "@/lib/supabase/service";

import { assignWarmups, hashWarmupAssignment, type WarmupAssignment } from "./assignment";
import { verifyGuestCredential } from "./credential";

type GuestSession = Readonly<{ id: string; cookie_hash: string; expires_at: string; claimed_by_user_id: string | null }>;

export async function resolveGuestCredential(
  credential: string | undefined,
  client: SupabaseClient = createServiceClient(),
): Promise<GuestSession | null> {
  if (!credential) return null;
  const verified = verifyGuestCredential(credential, getServerEnvironment().SUPABASE_SERVICE_ROLE_KEY);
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

export type GuestPlayState =
  | { kind: "none" }
  | { kind: "eligible" }
  | {
      kind: "warmup";
      runId: string;
      profileId: string;
      current: number;
      total: 4;
      question: WarmupQuestion;
      optionOrder: readonly [SemanticOption, SemanticOption];
    }
  | { kind: "ready"; runId: string; profileReused: boolean };

export async function loadGuestPlayState(
  credential: string | undefined,
  setSlug: string,
  client: SupabaseClient = createServiceClient(),
): Promise<GuestPlayState> {
  const guest = await resolveGuestCredential(credential, client);
  if (!guest) return { kind: "none" };
  const set = CONTENT_CATALOG.questionSets.find((candidate) => candidate.slug === setSlug);
  if (!set) return { kind: "none" };
  const runResult = await client.from("play_runs").select("id,prediction_profile_id,status,created_at")
    .eq("guest_session_id", guest.id)
    .eq("question_set_id", QUESTION_SET_DATABASE_IDS[set.mode])
    .neq("status", "abandoned")
    .maybeSingle();
  if (runResult.error) throw new Error(runResult.error.message);
  const run = runResult.data as { id: string; prediction_profile_id: string; status: string; created_at: string } | null;
  if (!run) return { kind: "eligible" };

  const profile = await requireData<{ status: string; completed_at: string | null }>(
    client.from("prediction_profiles").select("status,completed_at").eq("id", run.prediction_profile_id).single(),
  );
  if (profile.status === "completed" || run.status === "checkpoint") {
    return {
      kind: "ready",
      runId: run.id,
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
  if (!next) return { kind: "ready", runId: run.id, profileReused: false };
  const question = CONTENT_CATALOG.warmupBank.questions.find(
    (candidate) => candidate.id === next.profile_question_id && candidate.version === next.profile_question_version,
  );
  if (!question) throw new Error("Assigned warm-up is missing from the versioned catalog.");
  return {
    kind: "warmup",
    runId: run.id,
    profileId: run.prediction_profile_id,
    current: responses.length + 1,
    total: 4,
    question,
    optionOrder: next.option_order_variant === "AB" ? ["A", "B"] : ["B", "A"],
  };
}
