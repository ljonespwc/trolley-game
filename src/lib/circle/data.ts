import "server-only";

import { CONTENT_CATALOG } from "@/content/catalog";
import type { SemanticOption } from "@/content/types";
import { createServiceClient, requireData } from "@/lib/supabase/service";

type ScoreRpc = {
  snapshot_id: string | null;
  completed_predictors: number;
  calculation_version: string;
  raw_human_correct: number | null;
  raw_ai_correct: number | null;
  human_consensus_count: number | null;
  shared_eligible_count: number | null;
  weighted_human_score: number | string | null;
  weighted_ai_score: number | string | null;
  winner: "human" | "ai" | "tie" | "not_applicable";
};

export async function loadCircleResult(circleId: string, userId: string) {
  const client = createServiceClient();
  const circle = await requireData<{
    id: string;
    owner_user_id: string;
    subject_user_id: string;
    question_set_id: string;
    title: string;
    question_sets: { slug: string; version: number } | null;
  }>(client.from("circles").select("id,owner_user_id,subject_user_id,question_set_id,title,question_sets(slug,version)")
    .eq("id", circleId).eq("status", "active").single());
  if (!circle.question_sets) throw new Error("Circle unavailable");
  const viewerMembership = await client.from("circle_memberships").select("role,status,named_sharing_consent,source_invitation_id")
    .eq("circle_id", circleId).eq("user_id", userId).maybeSingle();
  const viewerRole = userId === circle.owner_user_id ? "owner" : viewerMembership.data?.role === "predictor" && viewerMembership.data.status === "active" ? "predictor" : null;
  if (!viewerRole) throw new Error("Circle unavailable");

  const scoreResponse = await client.rpc("refresh_circle_score", { p_circle_id: circleId, p_user_id: userId });
  if (scoreResponse.error) throw new Error("Circle unavailable");
  const score = (scoreResponse.data as ScoreRpc[])[0]!;
  const [ownerProfile, viewerProfile] = await Promise.all([
    requireData<{ display_name: string }>(client.from("profiles").select("display_name").eq("user_id", circle.owner_user_id).single()),
    requireData<{ display_name: string }>(client.from("profiles").select("display_name").eq("user_id", userId).single()),
  ]);
  const set = CONTENT_CATALOG.questionSets.find((candidate) => candidate.slug === circle.question_sets!.slug);
  if (!set) throw new Error("Circle content unavailable");

  if (!score.snapshot_id) return {
    circleId,
    set,
    setVersion: circle.question_sets.version,
    ownerName: ownerProfile.display_name,
    viewerName: viewerProfile.display_name,
    viewerRole,
    namedSharing: viewerMembership.data?.named_sharing_consent ?? false,
    completedPredictors: score.completed_predictors,
    summary: null,
    rows: [],
    relationshipGroups: [],
  };

  const snapshotRow = await requireData<{ base_rate_manifest_id: string }>(client.from("result_score_snapshots")
    .select("base_rate_manifest_id").eq("id", score.snapshot_id).single());
  const [components, rates, consentedMemberships, activeMemberships, completedInvitations] = await Promise.all([
    requireData<Array<{
      dilemma_id: string;
      predictor_count: number;
      option_a_count: number;
      option_b_count: number;
      consensus_option: SemanticOption | null;
      subject_actual_option: SemanticOption;
      ai_prediction: SemanticOption | null;
      human_correct: boolean | null;
      ai_correct: boolean | null;
      correct_predictor_count: number;
    }>>(client.from("circle_score_components").select("dilemma_id,predictor_count,option_a_count,option_b_count,consensus_option,subject_actual_option,ai_prediction,human_correct,ai_correct,correct_predictor_count")
      .eq("result_score_snapshot_id", score.snapshot_id)),
    requireData<Array<{ dilemma_id: string; difficulty_class: "coin_flip" | "split" | "lopsided" }>>(
      client.from("base_rate_manifest_components").select("dilemma_id,difficulty_class").eq("manifest_id", snapshotRow.base_rate_manifest_id)),
    requireData<Array<{ user_id: string }>>(client.from("circle_memberships").select("user_id").eq("circle_id", circleId)
      .eq("role", "predictor").eq("status", "active").eq("named_sharing_consent", true)),
    requireData<Array<{ user_id: string }>>(client.from("circle_memberships").select("user_id").eq("circle_id", circleId)
      .eq("role", "predictor").eq("status", "active")),
    requireData<Array<{ id: string; accepted_user_id: string; relationship_label: string | null }>>(client.from("invitations")
      .select("id,accepted_user_id,relationship_label").eq("circle_id", circleId).eq("state", "completed")),
  ]);
  const consentedIds = consentedMemberships.map((membership) => membership.user_id);
  const [consentedProfiles, namedPredictions, allPredictions] = await Promise.all([
    consentedIds.length ? requireData<Array<{ user_id: string; display_name: string }>>(client.from("profiles").select("user_id,display_name").in("user_id", consentedIds)) : Promise.resolve([]),
    consentedIds.length ? requireData<Array<{ predictor_user_id: string; dilemma_id: string; predicted_option: SemanticOption }>>(client.from("friend_predictions")
      .select("predictor_user_id,dilemma_id,predicted_option").eq("circle_id", circleId).in("predictor_user_id", consentedIds)) : Promise.resolve([]),
    requireData<Array<{ predictor_user_id: string; dilemma_id: string; predicted_option: SemanticOption }>>(client.from("friend_predictions")
      .select("predictor_user_id,dilemma_id,predicted_option").eq("circle_id", circleId)),
  ]);
  const activeIds = new Set(activeMemberships.map((membership) => membership.user_id));
  const activeCompletedIds = new Set(completedInvitations.map((invitation) => invitation.accepted_user_id).filter((id) => activeIds.has(id)));
  const profileById = new Map(consentedProfiles.map((profile) => [profile.user_id, profile.display_name]));
  const rateByDilemma = new Map(rates.map((rate) => [rate.dilemma_id, rate.difficulty_class]));
  const componentByDilemma = new Map(components.map((component) => [component.dilemma_id, component]));
  const rows = set.dilemmas.map((dilemma) => {
    const component = componentByDilemma.get(dilemma.id)!;
    return {
      ...component,
      title: dilemma.title,
      difficulty: rateByDilemma.get(dilemma.id)!,
      namedPredictions: namedPredictions.filter((prediction) => prediction.dilemma_id === dilemma.id && activeCompletedIds.has(prediction.predictor_user_id))
        .map((prediction) => ({ userId: prediction.predictor_user_id, name: profileById.get(prediction.predictor_user_id)!, option: prediction.predicted_option })),
    };
  });
  const invitationByUser = new Map(completedInvitations.map((invitation) => [invitation.accepted_user_id, invitation]));
  const relationshipGroups = new Map<string, { members: Set<string>; correct: number; predictions: number }>();
  for (const prediction of allPredictions) {
    const invitation = invitationByUser.get(prediction.predictor_user_id);
    if (!invitation?.relationship_label || !activeCompletedIds.has(prediction.predictor_user_id)) continue;
    const group = relationshipGroups.get(invitation.relationship_label) ?? { members: new Set<string>(), correct: 0, predictions: 0 };
    group.members.add(prediction.predictor_user_id);
    group.predictions += 1;
    if (prediction.predicted_option === componentByDilemma.get(prediction.dilemma_id)?.subject_actual_option) group.correct += 1;
    relationshipGroups.set(invitation.relationship_label, group);
  }
  const difficultRows = rows.filter((row) => row.difficulty !== "lopsided" && row.consensus_option !== null && row.ai_prediction !== null);
  return {
    circleId,
    set,
    setVersion: circle.question_sets.version,
    ownerName: ownerProfile.display_name,
    viewerName: viewerProfile.display_name,
    viewerRole,
    namedSharing: viewerMembership.data?.named_sharing_consent ?? false,
    completedPredictors: score.completed_predictors,
    summary: {
      snapshotId: score.snapshot_id,
      rawHuman: score.raw_human_correct!,
      rawAi: score.raw_ai_correct!,
      consensusCount: score.human_consensus_count!,
      sharedEligible: score.shared_eligible_count!,
      weightedHuman: Number(score.weighted_human_score),
      weightedAi: Number(score.weighted_ai_score),
      winner: score.winner,
      difficultHuman: difficultRows.filter((row) => row.human_correct).length,
      difficultAi: difficultRows.filter((row) => row.ai_correct).length,
      difficultTotal: difficultRows.length,
    },
    rows,
    relationshipGroups: [...relationshipGroups.entries()].filter(([, group]) => group.members.size >= 3)
      .map(([label, group]) => ({ label, n: group.members.size, correct: group.correct, predictions: group.predictions })),
  };
}

export type CircleResultData = Awaited<ReturnType<typeof loadCircleResult>>;
