import "server-only";

import { CONTENT_CATALOG } from "@/content/catalog";
import type { SemanticOption } from "@/content/types";
import { buildPairObservations } from "@/lib/scoring/pair-observations";
import { createServiceClient, requireData } from "@/lib/supabase/service";

export type PairRow = Readonly<{
  dilemmaId: string;
  title: string;
  subjectOption: SemanticOption;
  predictorSelfOption: SemanticOption;
  friendPrediction: SemanticOption;
  confidence: "sure" | "not_sure" | null;
  aiPrediction: SemanticOption | null;
  aiConfidence: "low" | "medium" | "high" | null;
  difficulty: "coin_flip" | "split" | "lopsided";
  friendCorrect: boolean;
  aiCorrect: boolean | null;
  aiFollowedMajority: boolean | null;
}>;

export async function loadPairResult(invitationId: string, userId: string) {
  const client = createServiceClient();
  const invitation = await requireData<{
    id: string;
    circle_id: string;
    subject_user_id: string;
    accepted_user_id: string;
    state: string;
    circles: { question_set_id: string } | null;
  }>(client.from("invitations").select("id,circle_id,subject_user_id,accepted_user_id,state,circles(question_set_id)").eq("id", invitationId).single());

  if (invitation.state !== "completed" || !invitation.circles) throw new Error("Pair unavailable");
  if (userId !== invitation.subject_user_id) {
    const membership = await client.from("circle_memberships").select("id").eq("circle_id", invitation.circle_id).eq("user_id", userId).eq("status", "active").maybeSingle();
    if (userId !== invitation.accepted_user_id || !membership.data) throw new Error("Pair unavailable");
  }

  const scoreResult = await client.rpc("snapshot_pair_score", {
    p_invitation_id: invitationId,
    p_user_id: userId,
    p_calculation_version: "pair-score-v1",
  });
  if (scoreResult.error) throw new Error("Pair unavailable");
  const summary = (scoreResult.data as Array<{
    snapshot_id: string;
    raw_friend_correct: number;
    raw_ai_correct: number;
    weighted_friend_score: number | string;
    weighted_ai_score: number | string;
    winner: "human" | "ai" | "tie" | "not_applicable";
  }>)[0]!;

  const [predictions, subjectRun] = await Promise.all([
    requireData<Array<{ id: string; dilemma_id: string; predicted_option: SemanticOption }>>(
      client.from("friend_predictions").select("id,dilemma_id,predicted_option").eq("invitation_id", invitationId),
    ),
    requireData<{ id: string }>(client.from("play_runs").select("id").eq("user_id", invitation.subject_user_id)
      .eq("question_set_id", invitation.circles.question_set_id).eq("status", "completed").eq("aggregate_eligible", true)
      .order("created_at", { ascending: true }).limit(1).single()),
  ]);
  const predictionIds = predictions.map((prediction) => prediction.id);
  const [profiles, setRow, components, subjectAnswers, predictorAnswers, confidences, aiPredictions, snapshot] = await Promise.all([
    requireData<Array<{ user_id: string; display_name: string }>>(client.from("profiles").select("user_id,display_name").in("user_id", [invitation.subject_user_id, invitation.accepted_user_id])),
    requireData<{ slug: string }>(client.from("question_sets").select("slug").eq("id", invitation.circles.question_set_id).single()),
    requireData<Array<{
      dilemma_id: string;
      subject_actual_option: SemanticOption;
      friend_or_human_prediction: SemanticOption;
      ai_prediction: SemanticOption | null;
      friend_or_human_correct: boolean;
      ai_correct: boolean | null;
      ai_followed_majority: boolean | null;
    }>>(client.from("result_score_components").select("dilemma_id,subject_actual_option,friend_or_human_prediction,ai_prediction,friend_or_human_correct,ai_correct,ai_followed_majority").eq("result_score_snapshot_id", summary.snapshot_id)),
    requireData<Array<{ dilemma_id: string; final_option: SemanticOption }>>(client.from("self_responses").select("dilemma_id,final_option").eq("user_id", invitation.subject_user_id)),
    requireData<Array<{ dilemma_id: string; final_option: SemanticOption }>>(client.from("self_responses").select("dilemma_id,final_option").eq("user_id", invitation.accepted_user_id)),
    predictionIds.length
      ? requireData<Array<{ friend_prediction_id: string; value: "sure" | "not_sure" }>>(client.from("friend_prediction_confidence").select("friend_prediction_id,value").in("friend_prediction_id", predictionIds))
      : Promise.resolve([]),
    requireData<Array<{ dilemma_id: string; confidence: "low" | "medium" | "high" | null }>>(
      client.from("ai_predictions").select("dilemma_id,confidence").eq("play_run_id", subjectRun.id),
    ),
    requireData<{ base_rate_manifest_id: string; shared_eligible_dilemma_ids: string[] }>(client.from("result_score_snapshots").select("base_rate_manifest_id,shared_eligible_dilemma_ids").eq("id", summary.snapshot_id).single()),
  ]);
  const rates = await requireData<Array<{ dilemma_id: string; difficulty_class: "coin_flip" | "split" | "lopsided"; option_a_share: number | string }>>(
    client.from("base_rate_manifest_components").select("dilemma_id,difficulty_class,option_a_share").eq("manifest_id", snapshot.base_rate_manifest_id),
  );

  const set = CONTENT_CATALOG.questionSets.find((candidate) => candidate.slug === setRow.slug);
  if (!set) throw new Error("Pair content unavailable");
  const profileByUser = new Map(profiles.map((profile) => [profile.user_id, profile.display_name]));
  const subjectName = profileByUser.get(invitation.subject_user_id) ?? "Subject";
  const predictorName = profileByUser.get(invitation.accepted_user_id) ?? "Friend";
  const subjectAnswerByDilemma = new Map(subjectAnswers.map((answer) => [answer.dilemma_id, answer.final_option]));
  const predictorAnswerByDilemma = new Map(predictorAnswers.map((answer) => [answer.dilemma_id, answer.final_option]));
  const predictionByDilemma = new Map(predictions.map((prediction) => [prediction.dilemma_id, prediction]));
  const confidenceByPrediction = new Map(confidences.map((confidence) => [confidence.friend_prediction_id, confidence.value]));
  const aiConfidenceByDilemma = new Map(aiPredictions.map((prediction) => [prediction.dilemma_id, prediction.confidence]));
  const rateByDilemma = new Map(rates.map((rate) => [rate.dilemma_id, rate]));
  const componentByDilemma = new Map(components.map((component) => [component.dilemma_id, component]));

  const rows: PairRow[] = set.dilemmas.map((dilemma) => {
    const prediction = predictionByDilemma.get(dilemma.id)!;
    const rate = rateByDilemma.get(dilemma.id)!;
    const component = componentByDilemma.get(dilemma.id)!;
    return {
      dilemmaId: dilemma.id,
      title: dilemma.title,
      subjectOption: subjectAnswerByDilemma.get(dilemma.id)!,
      predictorSelfOption: predictorAnswerByDilemma.get(dilemma.id)!,
      friendPrediction: prediction.predicted_option,
      confidence: confidenceByPrediction.get(prediction.id) ?? null,
      aiPrediction: component.ai_prediction,
      aiConfidence: component.ai_prediction ? aiConfidenceByDilemma.get(dilemma.id) ?? null : null,
      difficulty: rate.difficulty_class,
      friendCorrect: component.friend_or_human_correct,
      aiCorrect: component.ai_correct,
      aiFollowedMajority: component.ai_followed_majority,
    };
  });
  const agreement = rows.filter((row) => row.subjectOption === row.predictorSelfOption).length;
  const difficultRows = rows.filter((row) => row.difficulty !== "lopsided" && row.aiPrediction !== null);
  const observations = buildPairObservations(rows.map((row) => {
    const optionAShare = Number(rateByDilemma.get(row.dilemmaId)!.option_a_share);
    return {
      ...row,
      subjectLabel: set.dilemmas.find((dilemma) => dilemma.id === row.dilemmaId)!.options[row.subjectOption].shortLabel,
      predictorSelfLabel: set.dilemmas.find((dilemma) => dilemma.id === row.dilemmaId)!.options[row.predictorSelfOption].shortLabel,
      predictionLabel: set.dilemmas.find((dilemma) => dilemma.id === row.dilemmaId)!.options[row.friendPrediction].shortLabel,
      actualShare: row.subjectOption === "A" ? optionAShare : 1 - optionAShare,
    };
  }), subjectName, predictorName);

  return {
    invitationId,
    circleId: invitation.circle_id,
    set,
    subjectName,
    predictorName,
    summary: {
      friendCorrect: summary.raw_friend_correct,
      aiCorrect: summary.raw_ai_correct,
      aiEligible: snapshot.shared_eligible_dilemma_ids.length,
      weightedFriend: Number(summary.weighted_friend_score),
      weightedAi: Number(summary.weighted_ai_score),
      winner: summary.winner,
    },
    agreement,
    difficult: {
      friend: difficultRows.filter((row) => row.friendCorrect).length,
      ai: difficultRows.filter((row) => row.aiCorrect).length,
      total: difficultRows.length,
    },
    rows,
    observations,
  };
}
