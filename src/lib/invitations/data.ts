import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";

import { CONTENT_CATALOG } from "@/content/catalog";
import { createServiceClient, optionalData, requireData } from "@/lib/supabase/service";
import { consumeRateLimit } from "@/lib/security/rate-limit";

import { hashInvitationToken } from "./secret";

export type InvitationPreview = Readonly<{
  id: string; circleId: string; channel: "email" | "claimable_link";
  state: "created" | "claimed" | "started" | "completed" | "declined" | "revoked" | "expired";
  expiresAt: string; subjectUserId: string; acceptedUserId: string | null;
  subjectName: string; setSlug: string; modeTitle: string; contentNote: string;
}>;

export async function loadInvitationPreview(rawToken: string, client: SupabaseClient = createServiceClient()): Promise<InvitationPreview | null> {
  if (!/^[A-Za-z0-9_-]{43}$/.test(rawToken)) return null;
  try { await consumeRateLimit("invite_preview", rawToken, 120, 60 * 60, client); } catch { return null; }
  const invitation = await optionalData<{
    id: string; circle_id: string; channel: "email" | "claimable_link"; state: InvitationPreview["state"];
    expires_at: string; subject_user_id: string; accepted_user_id: string | null;
    circles: { question_set_id: string } | null;
  } | null>(client.from("invitations").select("id,circle_id,channel,state,expires_at,subject_user_id,accepted_user_id,circles(question_set_id)")
    .eq("token_hash", hashInvitationToken(rawToken)).maybeSingle());
  if (!invitation?.circles) return null;
  const [profile, setRow] = await Promise.all([
    requireData<{ display_name: string }>(client.from("profiles").select("display_name").eq("user_id", invitation.subject_user_id).single()),
    requireData<{ slug: string; mode: "high_stakes" | "social_stakes" }>(client.from("question_sets").select("slug,mode").eq("id", invitation.circles.question_set_id).single()),
  ]);
  const set = CONTENT_CATALOG.questionSets.find((candidate) => candidate.slug === setRow.slug && candidate.mode === setRow.mode);
  if (!set) return null;
  return {
    id: invitation.id, circleId: invitation.circle_id, channel: invitation.channel,
    state: new Date(invitation.expires_at) <= new Date() && ["created", "claimed", "started"].includes(invitation.state) ? "expired" : invitation.state,
    expiresAt: invitation.expires_at, subjectUserId: invitation.subject_user_id, acceptedUserId: invitation.accepted_user_id,
    subjectName: profile.display_name, setSlug: set.slug, modeTitle: set.title, contentNote: set.contentNote,
  };
}
