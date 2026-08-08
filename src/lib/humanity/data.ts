import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";

import { CONTENT_CATALOG } from "@/content/catalog";
import { QUESTION_SET_DATABASE_IDS } from "@/content/database-ids";
import type { SemanticOption } from "@/content/types";
import { resolveGuestCredential } from "@/lib/guest/data";
import { scoreHumanityForecast } from "@/lib/scoring/core";
import { createServiceClient, optionalData, requireData } from "@/lib/supabase/service";

export type HumanityBoardItem = Readonly<{
  dilemmaId: string;
  position: number;
  title: string;
  scenario: string;
  eligibleCount: number;
  publicOutcome: "ai_right" | "humanity_surprised" | "still_gathering";
  playerUnlocked: boolean;
  detailAccess: "player" | "retired" | null;
  participantOptionAShare: number | null;
  forecastOptionAShare: number | null;
  exactError: number | null;
  thresholdLabel: "Not enough answers yet" | "Still gathering answers" | null;
  segments: readonly {
    questionId: string;
    label: string;
    selectedOption: SemanticOption;
    eligibleCount: number;
    optionAShare: number | null;
    thresholdLabel: "Not enough answers yet" | null;
  }[];
}>;

export type HumanityBoard = Readonly<{
  modeTitle: string;
  modeSlug: string;
  mode: "high_stakes" | "social_stakes";
  questionSetVersion: number;
  setStatus: "draft" | "published" | "retired";
  aiWins: number;
  humanityWins: number;
  scoredCount: number;
  completedByPlayer: boolean;
  items: readonly HumanityBoardItem[];
}>;

export async function loadHumanityBoard(
  setSlug: string,
  guestCredential?: string,
  client: SupabaseClient = createServiceClient(),
): Promise<HumanityBoard | null> {
  const set = CONTENT_CATALOG.questionSets.find((candidate) => candidate.slug === setSlug);
  if (!set) return null;
  const questionSetId = QUESTION_SET_DATABASE_IDS[set.mode];
  const [setRow, aggregates, forecasts, guest] = await Promise.all([
    requireData<{ status: "draft" | "published" | "retired"; version: number }>(client.from("question_sets")
      .select("status,version").eq("id", questionSetId).single()),
    requireData<Array<{ dilemma_id: string; segment_key: string; segment_value: string; option_a_count: number; option_b_count: number; eligible_count: number; suppressed: boolean }>>(
      client.from("aggregate_dilemma_results").select("dilemma_id,segment_key,segment_value,option_a_count,option_b_count,eligible_count,suppressed")
        .eq("question_set_id", questionSetId),
    ),
    requireData<Array<{ dilemma_id: string; predicted_a_share: number | string }>>(client.from("global_ai_forecasts")
      .select("dilemma_id,predicted_a_share").eq("question_set_id", questionSetId).eq("status", "active")),
    resolveGuestCredential(guestCredential, client),
  ]);
  const answers = guest
    ? await requireData<Array<{ dilemma_id: string; final_option: SemanticOption }>>(client.from("self_responses")
      .select("dilemma_id,final_option").eq("guest_session_id", guest.id))
    : [];
  const run = guest ? await optionalData<{ prediction_profile_id: string }>(client.from("play_runs")
    .select("prediction_profile_id").eq("guest_session_id", guest.id).eq("question_set_id", questionSetId)
    .neq("status", "abandoned").maybeSingle()) : null;
  const playerSegments = run ? await requireData<Array<{ profile_question_id: string; semantic_option: SemanticOption }>>(
    client.from("profile_responses").select("profile_question_id,semantic_option")
      .eq("prediction_profile_id", run.prediction_profile_id),
  ) : [];
  const answered = new Set(answers.map((answer) => answer.dilemma_id));
  const globalAggregates = aggregates.filter((row) => row.segment_key === "global" && row.segment_value === "all");
  const aggregateById = new Map(globalAggregates.map((row) => [row.dilemma_id, row]));
  const forecastById = new Map(forecasts.map((row) => [row.dilemma_id, Number(row.predicted_a_share)]));
  const items = set.dilemmas.map<HumanityBoardItem>((dilemma) => {
    const aggregate = aggregateById.get(dilemma.id) ?? { option_a_count: 0, option_b_count: 0, eligible_count: 0 };
    const forecast = forecastById.get(dilemma.id);
    const result = forecast === undefined
      ? null
      : scoreHumanityForecast(aggregate.option_a_count, aggregate.option_b_count, forecast);
    const playerUnlocked = answered.has(dilemma.id);
    const detailAccess = playerUnlocked ? "player" : setRow.status === "retired" ? "retired" : null;
    const publicOutcome = result?.status === "scored"
      ? result.winner === "ai" ? "ai_right" : "humanity_surprised"
      : "still_gathering";
    return {
      dilemmaId: dilemma.id,
      position: dilemma.order,
      title: dilemma.title,
      scenario: dilemma.scenario,
      eligibleCount: aggregate.eligible_count,
      publicOutcome,
      playerUnlocked,
      detailAccess,
      participantOptionAShare: detailAccess && result?.actualOptionAShare !== null ? result?.actualOptionAShare ?? null : null,
      forecastOptionAShare: detailAccess && result?.status !== "not_enough_answers" ? forecast ?? null : null,
      exactError: detailAccess ? result?.error ?? null : null,
      thresholdLabel: !detailAccess || aggregate.eligible_count < 20
        ? "Not enough answers yet"
        : aggregate.eligible_count < 100 ? "Still gathering answers" : null,
      segments: !playerUnlocked ? [] : playerSegments.map((segment) => {
        const row = aggregates.find((candidate) => candidate.dilemma_id === dilemma.id
          && candidate.segment_key === segment.profile_question_id
          && candidate.segment_value === segment.semantic_option);
        const question = CONTENT_CATALOG.warmupBank.questions.find((candidate) => candidate.id === segment.profile_question_id);
        return {
          questionId: segment.profile_question_id,
          label: question?.prompt ?? segment.profile_question_id,
          selectedOption: segment.semantic_option,
          eligibleCount: row?.eligible_count ?? 0,
          optionAShare: row && !row.suppressed ? row.option_a_count / row.eligible_count : null,
          thresholdLabel: row && !row.suppressed ? null : "Not enough answers yet",
        };
      }),
    };
  });
  return {
    modeTitle: set.title,
    modeSlug: set.slug,
    mode: set.mode,
    questionSetVersion: setRow.version,
    setStatus: setRow.status,
    aiWins: items.filter((item) => item.publicOutcome === "ai_right").length,
    humanityWins: items.filter((item) => item.publicOutcome === "humanity_surprised").length,
    scoredCount: items.filter((item) => item.publicOutcome !== "still_gathering").length,
    completedByPlayer: set.dilemmas.every((dilemma) => answered.has(dilemma.id)),
    items,
  };
}
