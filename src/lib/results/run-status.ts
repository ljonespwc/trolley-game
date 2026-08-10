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
    .filter((run) => run.status === "completed" || run.current_position === 10)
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
    const claimsCompletion = run.status === "completed" || run.current_position === 10;
    if (!claimsCompletion) return true;
    return hasRenderableCompletedResult(run, scoredRunIds, responseCountByRun);
  });
}
