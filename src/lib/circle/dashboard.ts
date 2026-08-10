import "server-only";

import { CONTENT_CATALOG } from "@/content/catalog";
import { QUESTION_SET_DATABASE_IDS } from "@/content/database-ids";
import { loadCircleResult } from "@/lib/circle/data";
import { decryptEmail } from "@/lib/invitations/secret";
import { createServiceClient, requireData } from "@/lib/supabase/service";

type InvitationState = "created" | "claimed" | "started" | "completed" | "declined" | "revoked" | "expired";

export type CircleDashboardInvitation = Readonly<{
  id: string;
  channel: "email" | "claimable_link";
  state: InvitationState;
  createdAt: string;
  expiresAt: string;
  acceptedUserId: string | null;
  acceptedName: string | null;
  recipientEmail: string | null;
  membershipStatus: string | null;
  emailStatus: string | null;
  shareAction: string | null;
  reminderEligible: boolean;
}>;

type CircleDashboardResult = Readonly<{
  completedPredictors: number;
  summary: Readonly<{
    rawHuman: number;
    consensusCount: number;
  }> | null;
}>;

export type CircleDashboardData = Readonly<{
  set: (typeof CONTENT_CATALOG.questionSets)[number];
  circleId: string | null;
  invitations: CircleDashboardInvitation[];
  result: CircleDashboardResult | null;
}>;

function recipientEmail(channel: "email" | "claimable_link", encrypted: string | null): string | null {
  if (channel !== "email" || !encrypted) return null;
  try {
    return decryptEmail(encrypted);
  } catch {
    return null;
  }
}

export async function loadCircleDashboard(setSlug: string, userId: string): Promise<CircleDashboardData | null> {
  const set = CONTENT_CATALOG.questionSets.find((candidate) => candidate.slug === setSlug);
  if (!set) return null;

  const service = createServiceClient();
  const circle = await service.from("circles").select("id").eq("owner_user_id", userId)
    .eq("question_set_id", QUESTION_SET_DATABASE_IDS[set.mode]).maybeSingle();

  if (!circle.data) return { set, circleId: null, invitations: [], result: null };

  const invitations = await requireData<Array<{
    id: string;
    channel: "email" | "claimable_link";
    state: InvitationState;
    expires_at: string;
    created_at: string;
    reminder_sent_at: string | null;
    accepted_user_id: string | null;
    recipient_email_encrypted: string | null;
  }>>(service.from("invitations")
    .select("id,channel,state,expires_at,created_at,reminder_sent_at,accepted_user_id,recipient_email_encrypted")
    .eq("circle_id", circle.data.id)
    .order("created_at", { ascending: false }));

  const invitationIds = invitations.map((invitation) => invitation.id);
  const acceptedUserIds = invitations.flatMap((invitation) => invitation.accepted_user_id ? [invitation.accepted_user_id] : []);
  const [events, actions, profiles, memberships] = invitationIds.length ? await Promise.all([
    requireData<Array<{ invitation_id: string; status: string; message_type: string }>>(
      service.from("email_events").select("invitation_id,status,message_type").in("invitation_id", invitationIds)
        .order("created_at", { ascending: false })),
    requireData<Array<{ invitation_id: string; action: string }>>(
      service.from("invitation_share_actions").select("invitation_id,action").in("invitation_id", invitationIds)
        .order("created_at", { ascending: false })),
    acceptedUserIds.length ? requireData<Array<{ user_id: string; display_name: string }>>(
      service.from("profiles").select("user_id,display_name").in("user_id", acceptedUserIds)) : Promise.resolve([]),
    acceptedUserIds.length ? requireData<Array<{ user_id: string; status: string }>>(
      service.from("circle_memberships").select("user_id,status").eq("circle_id", circle.data.id)
        .in("user_id", acceptedUserIds)) : Promise.resolve([]),
  ]) : [[], [], [], []];

  const profileById = new Map(profiles.map((profile) => [profile.user_id, profile.display_name]));
  const membershipById = new Map(memberships.map((membership) => [membership.user_id, membership.status]));
  const now = Date.now();

  const rows: CircleDashboardInvitation[] = invitations.map((invitation) => {
    const expired = new Date(invitation.expires_at).getTime() <= now
      && ["created", "claimed", "started"].includes(invitation.state);
    const invitationEmail = events.find((event) => event.invitation_id === invitation.id
      && event.message_type === "invitation" && event.status !== "queued");
    const share = actions.find((action) => action.invitation_id === invitation.id);
    const oldEnoughForReminder = now - new Date(invitation.created_at).getTime() >= 48 * 60 * 60 * 1000;

    return {
      id: invitation.id,
      channel: invitation.channel,
      state: expired ? "expired" : invitation.state,
      createdAt: invitation.created_at,
      expiresAt: invitation.expires_at,
      acceptedUserId: invitation.accepted_user_id,
      acceptedName: invitation.accepted_user_id ? profileById.get(invitation.accepted_user_id) ?? "Verified player" : null,
      recipientEmail: recipientEmail(invitation.channel, invitation.recipient_email_encrypted),
      membershipStatus: invitation.accepted_user_id ? membershipById.get(invitation.accepted_user_id) ?? null : null,
      emailStatus: invitationEmail?.status ?? null,
      shareAction: share?.action ?? null,
      reminderEligible: invitation.channel === "email" && ["created", "claimed"].includes(invitation.state)
        && !invitation.reminder_sent_at && oldEnoughForReminder,
    };
  });

  let result: CircleDashboardResult | null = null;
  try {
    const circleResult = await loadCircleResult(circle.data.id, userId);
    result = {
      completedPredictors: circleResult.completedPredictors,
      summary: circleResult.summary ? {
        rawHuman: circleResult.summary.rawHuman,
        consensusCount: circleResult.summary.consensusCount,
      } : null,
    };
  } catch {
    // Invitation management should remain available if aggregate scoring is temporarily unavailable.
  }

  return { set, circleId: circle.data.id, invitations: rows, result };
}
