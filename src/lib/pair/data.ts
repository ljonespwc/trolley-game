import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";

import { CONTENT_CATALOG } from "@/content/catalog";
import type { SemanticOption } from "@/content/types";
import { createServiceClient, requireData } from "@/lib/supabase/service";

export type PairRow = Readonly<{
  dilemmaId: string;
  title: string;
  subjectOption: SemanticOption;
  friendOption: SemanticOption;
  agreed: boolean;
}>;

export async function loadInviteePairResultLink(
  userId: string,
  questionSetId: string,
  client: SupabaseClient = createServiceClient(),
): Promise<{ href: string; friendName: string } | null> {
  const invitations = await requireData<Array<{
    id: string;
    circle_id: string;
    subject_user_id: string;
  }>>(client.from("invitations")
    .select("id,circle_id,subject_user_id,circles!inner(question_set_id)")
    .eq("accepted_user_id", userId)
    .eq("state", "completed")
    .eq("circles.question_set_id", questionSetId)
    .order("completed_at", { ascending: false })
    .limit(20));
  if (!invitations.length) return null;

  const memberships = await requireData<Array<{ circle_id: string }>>(client.from("circle_memberships")
    .select("circle_id")
    .eq("user_id", userId)
    .eq("status", "active")
    .in("circle_id", invitations.map((invitation) => invitation.circle_id)));
  const activeCircleIds = new Set(memberships.map((membership) => membership.circle_id));
  const invitation = invitations.find((candidate) => activeCircleIds.has(candidate.circle_id));
  if (!invitation) return null;

  const profile = await requireData<{ display_name: string }>(client.from("profiles")
    .select("display_name")
    .eq("user_id", invitation.subject_user_id)
    .single());
  return { href: `/pair/${invitation.id}`, friendName: profile.display_name };
}

export async function loadPairResult(invitationId: string, userId: string) {
  const client = createServiceClient();
  const invitation = await requireData<{
    id: string;
    circle_id: string;
    subject_user_id: string;
    accepted_user_id: string;
    state: string;
    circles: { question_set_id: string } | null;
  }>(client.from("invitations")
    .select("id,circle_id,subject_user_id,accepted_user_id,state,circles(question_set_id)")
    .eq("id", invitationId).single());

  if (invitation.state !== "completed" || !invitation.circles) throw new Error("Pair unavailable");
  if (userId !== invitation.subject_user_id) {
    const membership = await client.from("circle_memberships").select("id")
      .eq("circle_id", invitation.circle_id).eq("user_id", userId).eq("status", "active").maybeSingle();
    if (userId !== invitation.accepted_user_id || !membership.data) throw new Error("Pair unavailable");
  }

  const [profiles, setRow, subjectAnswers, friendAnswers] = await Promise.all([
    requireData<Array<{ user_id: string; display_name: string }>>(client.from("profiles")
      .select("user_id,display_name").in("user_id", [invitation.subject_user_id, invitation.accepted_user_id])),
    requireData<{ slug: string }>(client.from("question_sets").select("slug")
      .eq("id", invitation.circles.question_set_id).single()),
    requireData<Array<{ dilemma_id: string; dilemma_version: number; final_option: SemanticOption }>>(client.from("self_responses")
      .select("dilemma_id,dilemma_version,final_option").eq("user_id", invitation.subject_user_id)),
    requireData<Array<{ dilemma_id: string; dilemma_version: number; final_option: SemanticOption }>>(client.from("self_responses")
      .select("dilemma_id,dilemma_version,final_option").eq("user_id", invitation.accepted_user_id)),
  ]);

  const set = CONTENT_CATALOG.questionSets.find((candidate) => candidate.slug === setRow.slug);
  if (!set) throw new Error("Pair content unavailable");
  const profileByUser = new Map(profiles.map((profile) => [profile.user_id, profile.display_name]));
  const subjectName = profileByUser.get(invitation.subject_user_id) ?? "Player one";
  const friendName = profileByUser.get(invitation.accepted_user_id) ?? "Player two";
  const subjectByDilemma = new Map(subjectAnswers.map((answer) => [`${answer.dilemma_id}:${answer.dilemma_version}`, answer.final_option]));
  const friendByDilemma = new Map(friendAnswers.map((answer) => [`${answer.dilemma_id}:${answer.dilemma_version}`, answer.final_option]));

  const rows: PairRow[] = set.dilemmas.map((dilemma) => {
    const key = `${dilemma.id}:${dilemma.version}`;
    const subjectOption = subjectByDilemma.get(key);
    const friendOption = friendByDilemma.get(key);
    if (!subjectOption || !friendOption) throw new Error("Pair answers are incomplete");
    return {
      dilemmaId: dilemma.id,
      title: dilemma.title,
      subjectOption,
      friendOption,
      agreed: subjectOption === friendOption,
    };
  });

  const agreement = rows.filter((row) => row.agreed).length;
  return {
    invitationId,
    circleId: invitation.circle_id,
    set,
    subjectName,
    friendName,
    agreement,
    differences: rows.length - agreement,
    rows,
  };
}
