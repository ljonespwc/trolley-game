"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";

import { CONTENT_CATALOG } from "@/content/catalog";
import { QUESTION_SET_DATABASE_IDS } from "@/content/database-ids";
import { assertSameOrigin, getVerifiedUser } from "@/lib/auth/server";
import { createEmailProvider } from "@/lib/email/provider";
import { decryptEmail, encryptEmail, hashEmail, hashInvitationToken, normalizeEmail } from "@/lib/invitations/secret";
import { loadInvitationPreview } from "@/lib/invitations/data";
import { featureEnabled } from "@/lib/operations/controls";
import { createServiceClient, requireData } from "@/lib/supabase/service";
import { consumeRateLimit } from "@/lib/security/rate-limit";
import { normalizeVisibleText } from "@/lib/security/text";

const relationships = ["Partner", "Family", "Close friend", "Friend", "Work", "School", "Other"] as const;
const createSchema = z.object({
  setSlug: z.string(), channel: z.enum(["email", "claimable_link"]), token: z.string().regex(/^[A-Za-z0-9_-]{43}$/),
  idempotencyKey: z.uuid(), disclosure: z.literal("accepted"), email: z.union([z.email().max(254), z.literal("")]),
  recipientLabel: z.string().trim().max(40), relationship: z.union([z.enum(relationships), z.literal("")]),
});

async function verified() {
  const user = await getVerifiedUser();
  if (!user?.email) redirect("/sign-in");
  return user;
}

async function appOrigin(): Promise<string> {
  const requestHeaders = await headers();
  const host = requestHeaders.get("x-forwarded-host") ?? requestHeaders.get("host") ?? "127.0.0.1:3000";
  const protocol = requestHeaders.get("x-forwarded-proto") ?? (host.startsWith("127.0.0.1") || host.startsWith("localhost") ? "http" : "https");
  return `${protocol}://${host}`;
}

export async function createInvitationAction(formData: FormData): Promise<never> {
  await assertSameOrigin(); const user = await verified();
  const parsed = createSchema.safeParse(Object.fromEntries(formData));
  const fallback = String(formData.get("setSlug") ?? "");
  if (!parsed.success) redirect(`/invite/new/${encodeURIComponent(fallback)}?error=invalid`);
  const set = CONTENT_CATALOG.questionSets.find((candidate) => candidate.slug === parsed.data.setSlug);
  if (!set) redirect("/results");
  if (parsed.data.channel === "email" && (!parsed.data.email || !parsed.data.recipientLabel || !parsed.data.relationship))
    redirect(`/invite/new/${set.slug}?error=email_fields`);
  if (parsed.data.channel === "email" && normalizeEmail(parsed.data.email) === normalizeEmail(user.email!))
    redirect(`/invite/new/${set.slug}?error=unavailable`);
  const service = createServiceClient();
  if (!await featureEnabled(service, "invitations")) redirect(`/invite/new/${set.slug}?error=unavailable`);
  const email = parsed.data.channel === "email" ? parsed.data.email : null;
  const recipientLabel = normalizeVisibleText(parsed.data.recipientLabel, 40);
  const { data, error } = await service.rpc("create_invitation", {
    p_user_id: user.id, p_question_set_id: QUESTION_SET_DATABASE_IDS[set.mode], p_channel: parsed.data.channel,
    p_recipient_email_hash: email ? hashEmail(email) : null,
    p_recipient_email_encrypted: email ? encryptEmail(email) : null,
    p_recipient_label: recipientLabel || null,
    p_relationship_label: parsed.data.relationship || null,
    p_token_hash: hashInvitationToken(parsed.data.token), p_idempotency_key: parsed.data.idempotencyKey,
    p_disclosure_policy_version: "pair-mutual-v1",
  });
  if (error || !data?.[0]) redirect(`/invite/new/${set.slug}?error=${error?.code === "54000" ? "limit" : "unavailable"}`);
  const created = data[0] as { invitation_id: string; circle_id: string; already_created: boolean };
  if (parsed.data.channel === "claimable_link") redirect(`/invite/share/${parsed.data.token}`);

  if (!created.already_created && email) {
    const [profile, snapshot] = await Promise.all([
      requireData<{ display_name: string }>(service.from("profiles").select("display_name").eq("user_id", user.id).single()),
      service.from("result_score_snapshots").select("raw_ai_correct,id").eq("scope", "personal")
        .eq("question_set_id", QUESTION_SET_DATABASE_IDS[set.mode]).order("created_at", { ascending: false }).limit(1).maybeSingle(),
    ]);
    const eligible = snapshot.data ? await service.from("result_score_components").select("dilemma_id", { count: "exact", head: true })
      .eq("result_score_snapshot_id", snapshot.data.id).not("ai_prediction", "is", null) : { count: 0 };
    const scoreLine = (eligible.count ?? 0) >= 8
      ? `The AI predicted ${snapshot.data?.raw_ai_correct ?? 0} of ${eligible.count} eligible choices. Can you beat it?`
      : "Can you predict their choices better than AI can?";
    const url = `${await appOrigin()}/invite/${parsed.data.token}`;
    try {
      const sent = await createEmailProvider().send({
        to: email, subject: `${profile.display_name} thinks you know them better than AI does`,
        text: `${profile.display_name} picked you to predict the choices they made in Trolley.\n\nThey played ${set.title}, and that is the mode you’ll play too. ${set.contentNote}\n\n${scoreLine}\n\nYou’ll make the same ten choices for yourself and predict ${profile.display_name}. When you both finish, you can see each other’s ten answers, your predictions, the AI predictions, and your agreement count.\n\nAbout 7 minutes. No right answers. Ages 16+.\n\nAccept the challenge: ${url}\n\nExpires in 30 days. Privacy: ${await appOrigin()}/privacy. No open tracking.`,
      });
      await service.rpc("record_email_provider_event", { p_invitation_id: created.invitation_id, p_provider_message_id: sent.messageId, p_status: sent.status === "sent" ? "sent" : "failed", p_attempt: 1 });
      if (sent.status === "sent") await service.from("invitations").update({ sent_at: new Date().toISOString() }).eq("id", created.invitation_id);
    } catch {
      await service.rpc("record_email_provider_event", { p_invitation_id: created.invitation_id, p_provider_message_id: null, p_status: "failed", p_attempt: 1 });
    }
  }
  redirect(`/circle/${set.slug}?created=email`);
}

export async function acceptInvitationAction(formData: FormData): Promise<never> {
  await assertSameOrigin(); const user = await verified(); const token = String(formData.get("token") ?? "");
  if (!/^[A-Za-z0-9_-]{43}$/.test(token)) redirect("/invite/unavailable");
  try { await consumeRateLimit("invite_accept", `${user.id}:${hashInvitationToken(token)}`, 20, 60 * 60); } catch { redirect(`/invite/${token}?error=unavailable`); }
  const { error } = await createServiceClient().rpc("accept_invitation", {
    p_token_hash: hashInvitationToken(token), p_user_id: user.id, p_verified_email_hash: hashEmail(user.email!), p_policy_version: "pair-mutual-v1",
  });
  if (error) {
    const reason = error.message.includes("already claimed") ? "claimed" : error.message.includes("invited email") ? "wrong_email" : "unavailable";
    redirect(`/invite/${token}?error=${reason}`);
  }
  redirect(`/invite/${token}?accepted=1`);
}

export async function declineInvitationAction(formData: FormData): Promise<never> {
  await assertSameOrigin(); const user = await verified(); const token = String(formData.get("token") ?? "");
  if (!/^[A-Za-z0-9_-]{43}$/.test(token)) redirect("/invite/unavailable");
  const { error } = await createServiceClient().rpc("decline_invitation", {
    p_token_hash: hashInvitationToken(token), p_user_id: user.id, p_verified_email_hash: hashEmail(user.email!),
  });
  redirect(error ? `/invite/${token}?error=decline` : `/invite/${token}?declined=1`);
}

export async function revokeInvitationAction(formData: FormData): Promise<never> {
  await assertSameOrigin(); const user = await verified(); const id = String(formData.get("invitationId") ?? "");
  const setSlug = String(formData.get("setSlug") ?? "");
  await createServiceClient().rpc("revoke_invitation", { p_invitation_id: id, p_user_id: user.id });
  redirect(`/circle/${encodeURIComponent(setSlug)}?revoked=1`);
}

export async function recordInvitationShareAction(invitationId: string, action: "native_share_completed" | "link_copied", platform: string): Promise<void> {
  await assertSameOrigin(); const user = await verified();
  await requireData(createServiceClient().rpc("record_invitation_share_action", {
    p_invitation_id: invitationId, p_user_id: user.id, p_action: action, p_platform: platform,
  }));
}

export async function sendReminderAction(formData: FormData): Promise<never> {
  await assertSameOrigin(); const user = await verified(); const invitationId = String(formData.get("invitationId") ?? "");
  const setSlug = String(formData.get("setSlug") ?? ""); const service = createServiceClient();
  const reservation = await service.rpc("reserve_invitation_reminder", { p_invitation_id: invitationId, p_user_id: user.id });
  if (reservation.error || !reservation.data) redirect(`/circle/${encodeURIComponent(setSlug)}?error=reminder`);
  const invitation = await requireData<{ recipient_email_encrypted: string; recipient_email_hash: string; token_hash: string }>(service.from("invitations")
    .select("recipient_email_encrypted,recipient_email_hash,token_hash").eq("id", invitationId).single());
  try {
    const sent = await createEmailProvider().send({ to: decryptEmail(invitation.recipient_email_encrypted), subject: "Your Trolley challenge is waiting", text: "A private Trolley challenge is still waiting. Open the original invitation email to continue. This is the only reminder." });
    await service.from("email_events").insert({ user_id: user.id, invitation_id: invitationId, message_type: "reminder", provider_message_id: sent.messageId, recipient_email_hash: invitation.recipient_email_hash, status: sent.status === "sent" ? "sent" : "failed", attempt: 1, sent_at: sent.status === "sent" ? new Date().toISOString() : null, failed_at: sent.status === "disabled" ? new Date().toISOString() : null });
    if (sent.status === "sent") await service.from("invitations").update({ reminder_sent_at: new Date().toISOString() }).eq("id", invitationId);
  } catch {
    await service.from("email_events").insert({ user_id: user.id, invitation_id: invitationId, message_type: "reminder", recipient_email_hash: invitation.recipient_email_hash, status: "failed", attempt: 1, failed_at: new Date().toISOString() });
  }
  redirect(`/circle/${encodeURIComponent(setSlug)}?reminder=1`);
}

export async function updateInvitationLabelAction(formData: FormData): Promise<never> {
  await assertSameOrigin(); const user = await verified(); const invitationId = String(formData.get("invitationId") ?? "");
  const setSlug = String(formData.get("setSlug") ?? ""); const label = normalizeVisibleText(String(formData.get("recipientLabel") ?? ""), 40);
  const relationship = String(formData.get("relationship") ?? "");
  if (label.length < 1 || label.length > 40 || !relationships.includes(relationship as typeof relationships[number]))
    redirect(`/circle/${encodeURIComponent(setSlug)}?error=label`);
  await createServiceClient().from("invitations").update({ recipient_label: label, relationship_label: relationship })
    .eq("id", invitationId).eq("subject_user_id", user.id).eq("channel", "claimable_link").in("state", ["claimed", "started", "completed"]);
  redirect(`/circle/${encodeURIComponent(setSlug)}?label=1`);
}

export async function startInvitedPlayAction(formData: FormData): Promise<never> {
  await assertSameOrigin(); const user = await verified(); const token = String(formData.get("token") ?? "");
  const preview = await loadInvitationPreview(token);
  if (!preview || preview.acceptedUserId !== user.id) redirect(`/invite/${token}?error=unavailable`);
  const service = createServiceClient();
  if (!await featureEnabled(service, "new_play")) redirect(`/invite/${token}?error=unavailable`);
  const { error } = await service.rpc("prepare_invited_play", { p_invitation_id: preview.id, p_user_id: user.id });
  if (error) redirect(`/invite/${token}?error=unavailable`);
  redirect(`/invite/${token}/play`);
}
