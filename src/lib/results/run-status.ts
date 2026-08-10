import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";

import { PERSONAL_SCORE_VERSION } from "@/lib/scoring/personal";
import { requireData } from "@/lib/supabase/service";

export type DirectRunSummary = Readonly<{
  id: string;
  question_set_id: string;
  status: string;
  current_position: number;
}>;

export type DirectModeState = "not_started" | "in_progress" | "completed";

export function isCompletedDirectRun(run: DirectRunSummary): boolean {
  return run.status === "completed" || run.current_position === 10;
}

export function preferredDirectRunsByQuestionSet(
  runs: readonly DirectRunSummary[],
): ReadonlyMap<string, DirectRunSummary> {
  const byQuestionSet = new Map<string, DirectRunSummary>();
  for (const run of runs) {
    const current = byQuestionSet.get(run.question_set_id);
    if (!current || isCompletedDirectRun(run) || !isCompletedDirectRun(current)) {
      byQuestionSet.set(run.question_set_id, run);
    }
  }
  return byQuestionSet;
}

export function directModeState(run: DirectRunSummary | undefined): DirectModeState {
  if (!run) return "not_started";
  return isCompletedDirectRun(run) ? "completed" : "in_progress";
}

export async function loadPreferredDirectRuns(
  client: SupabaseClient,
  identity: Readonly<{ userId?: string; guestSessionId?: string }>,
): Promise<ReadonlyMap<string, DirectRunSummary>> {
  const [rawUserRuns, rawGuestRuns] = await Promise.all([
    identity.userId
      ? requireData<DirectRunSummary[]>(client.from("play_runs")
        .select("id,question_set_id,status,current_position")
        .eq("user_id", identity.userId)
        .eq("aggregate_eligible", true)
        .neq("status", "abandoned"))
      : [],
    identity.guestSessionId
      ? requireData<DirectRunSummary[]>(client.from("play_runs")
        .select("id,question_set_id,status,current_position")
        .eq("guest_session_id", identity.guestSessionId)
        .neq("status", "abandoned"))
      : [],
  ]);
  const [userRuns, guestRuns] = await Promise.all([
    discardUnrenderableCompletedRuns(client, rawUserRuns),
    discardUnrenderableCompletedRuns(client, rawGuestRuns),
  ]);
  return preferredDirectRunsByQuestionSet([
    ...guestRuns,
    ...userRuns.filter(isCompletedDirectRun),
  ]);
}

export function hasRenderableCompletedResult(
  run: DirectRunSummary,
  scoredRunIds: ReadonlySet<string>,
  responseCountByRun: ReadonlyMap<string, number>,
): boolean {
  return scoredRunIds.has(run.id) && responseCountByRun.get(run.id) === 10;
}

export async function discardUnrenderableCompletedRuns(
  client: SupabaseClient,
  runs: readonly DirectRunSummary[],
): Promise<DirectRunSummary[]> {
  const completedRunIds = runs
    .filter(isCompletedDirectRun)
    .map((run) => run.id);
  if (!completedRunIds.length) return [...runs];

  const [snapshots, responses] = await Promise.all([
    requireData<Array<{ scope_id: string }>>(client.from("result_score_snapshots")
      .select("scope_id").eq("scope", "personal").eq("calculation_version", PERSONAL_SCORE_VERSION)
      .in("scope_id", completedRunIds)),
    requireData<Array<{ play_run_id: string }>>(client.from("self_responses")
      .select("play_run_id").in("play_run_id", completedRunIds)),
  ]);
  const scoredRunIds = new Set(snapshots.map((snapshot) => snapshot.scope_id));
  const responseCountByRun = new Map<string, number>();
  for (const response of responses) {
    responseCountByRun.set(response.play_run_id, (responseCountByRun.get(response.play_run_id) ?? 0) + 1);
  }

  return runs.filter((run) => {
    const claimsCompletion = isCompletedDirectRun(run);
    if (!claimsCompletion) return true;
    return hasRenderableCompletedResult(run, scoredRunIds, responseCountByRun);
  });
}
