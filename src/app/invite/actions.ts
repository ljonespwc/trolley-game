"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";

import { CONTENT_CATALOG } from "@/content/catalog";
import { QUESTION_SET_DATABASE_IDS } from "@/content/database-ids";
import { signInHref } from "@/lib/auth/attempt";
import { assertSameOrigin, getVerifiedUser } from "@/lib/auth/server";
import { deliverReservedEmail } from "@/lib/email/delivery";
import { createInvitationToken, decryptEmail, encryptEmail, hashEmail, hashInvitationToken, normalizeEmail } from "@/lib/invitations/secret";
import { loadInvitationPreview } from "@/lib/invitations/data";
import { createGuestCredential, GUEST_COOKIE_NAME, GUEST_RETENTION_SECONDS } from "@/lib/guest/credential";
import { resolveGuestCredential, startGuestRun, startGuestRunWithAccountProfile } from "@/lib/guest/data";
import { getServerEnvironment } from "@/lib/env/config";
import { featureEnabled } from "@/lib/operations/controls";
import { createServiceClient, optionalData, requireData } from "@/lib/supabase/service";
import { consumeRateLimit } from "@/lib/security/rate-limit";
const createSchema = z.object({
  setSlug: z.string(), channel: z.enum(["email", "claimable_link"]), token: z.string().regex(/^[A-Za-z0-9_-]{43}$/),
  idempotencyKey: z.uuid(), disclosure: z.literal("accepted"), email: z.union([z.email().max(254), z.literal("")]),
});

async function verified(nextPath = "/results") {
  const user = await getVerifiedUser();
  if (!user?.email) redirect(signInHref(nextPath));
  return user;
}

async function appOrigin(): Promise<string> {
  const requestHeaders = await headers();
  const host = requestHeaders.get("x-forwarded-host") ?? requestHeaders.get("host") ?? "127.0.0.1:3000";
  const protocol = requestHeaders.get("x-forwarded-proto") ?? (host.startsWith("127.0.0.1") || host.startsWith("localhost") ? "http" : "https");
  return `${protocol}://${host}`;
}

async function ensureInvitationPersonalRun(
  service: ReturnType<typeof createServiceClient>,
  userId: string,
  invitationId: string,
  setSlug: string,
  channel: "email" | "claimable_link",
) {
  const set = CONTENT_CATALOG.questionSets.find((candidate) => candidate.slug === setSlug);
  if (!set) throw new Error("Unknown invitation game.");
  const entryType = channel === "email" ? "email_invitation" : "claimable_link";
  const questionSetId = QUESTION_SET_DATABASE_IDS[set.mode];
  const cookieStore = await cookies();
  let credential = cookieStore.get(GUEST_COOKIE_NAME)?.value;
  let guest = await resolveGuestCredential(credential, service);
  const accountRun = await optionalData<{
    id: string;
    prediction_profile_id: string | null;
    status: string;
    current_position: number;
  } | null>(service.from("play_runs")
    .select("id,prediction_profile_id,status,current_position")
    .eq("user_id", userId)
    .eq("question_set_id", questionSetId)
    .neq("status", "abandoned")
    .maybeSingle());

  if (accountRun && guest) {
    const conflictingGuestRun = await optionalData<{ id: string } | null>(service.from("play_runs")
      .select("id")
      .eq("guest_session_id", guest.id)
      .eq("question_set_id", questionSetId)
      .neq("status", "abandoned")
      .neq("id", accountRun.id)
      .maybeSingle());
    if (conflictingGuestRun) guest = null;
  }

  if (!guest) {
    const environment = getServerEnvironment();
    const created = createGuestCredential(environment.APP_SESSION_SECRET);
    const expiresAt = new Date(Date.now() + GUEST_RETENTION_SECONDS * 1000);
    await requireData(service.from("guest_sessions").insert({
      id: created.sessionId,
      cookie_hash: created.credentialHash,
      expires_at: expiresAt.toISOString(),
    }).select("id,cookie_hash,expires_at,claimed_by_user_id").single());
    guest = {
      id: created.sessionId,
      cookie_hash: created.credentialHash,
      expires_at: expiresAt.toISOString(),
      claimed_by_user_id: null,
    };
    credential = created.credential;
  }

  let runId: string;
  if (accountRun) {
    await requireData(service.from("play_runs").update({
      guest_session_id: guest.id,
      source_invitation_id: invitationId,
      entry_type: entryType,
    }).eq("id", accountRun.id).select("id").single());
    runId = accountRun.id;

    if (!accountRun.prediction_profile_id) {
      const completedProfile = await optionalData<{ id: string } | null>(service.from("prediction_profiles")
        .select("id")
        .eq("user_id", userId)
        .eq("warmup_bank_version", set.warmupBankVersion)
        .eq("status", "completed")
        .maybeSingle());
      if (completedProfile) {
        await requireData(service.from("play_runs").update({
          prediction_profile_id: completedProfile.id,
          status: accountRun.current_position === 0 ? "checkpoint" : accountRun.status,
        }).eq("id", accountRun.id).select("id").single());
      } else {
        const started = await startGuestRun(service, guest.id, setSlug);
        const profile = await requireData<{ status: string }>(service.from("prediction_profiles")
          .select("status").eq("id", started.profileId).single());
        await requireData(service.from("play_runs").update({
          status: accountRun.current_position === 0
            ? profile.status === "completed" ? "checkpoint" : "warmup"
            : accountRun.status,
        }).eq("id", accountRun.id).select("id").single());
      }
    }
  } else {
    const started = await startGuestRunWithAccountProfile(service, guest.id, userId, setSlug)
      ?? await startGuestRun(service, guest.id, setSlug);
    runId = started.runId;
    await requireData(service.from("play_runs").update({
      user_id: userId,
      source_invitation_id: invitationId,
      entry_type: entryType,
    }).eq("id", runId).select("id").single());
  }

  cookieStore.set(GUEST_COOKIE_NAME, credential!, {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/",
    maxAge: GUEST_RETENTION_SECONDS,
    priority: "high",
  });
  return runId;
}

export async function createInvitationAction(formData: FormData): Promise<never> {
  const fallback = String(formData.get("setSlug") ?? "");
  await assertSameOrigin(); const user = await verified(`/invite/new/${encodeURIComponent(fallback)}`);
  const parsed = createSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) redirect(`/invite/new/${encodeURIComponent(fallback)}?error=invalid`);
  const set = CONTENT_CATALOG.questionSets.find((candidate) => candidate.slug === parsed.data.setSlug);
  if (!set) redirect("/results");
  if (parsed.data.channel === "email" && !parsed.data.email)
    redirect(`/invite/new/${set.slug}?error=email_fields`);
  if (parsed.data.channel === "email" && normalizeEmail(parsed.data.email) === normalizeEmail(user.email!))
    redirect(`/invite/new/${set.slug}?error=unavailable`);
  const service = createServiceClient();
  if (!await featureEnabled(service, "invitations")) redirect(`/invite/new/${set.slug}?error=unavailable`);
  const email = parsed.data.channel === "email" ? parsed.data.email : null;
  const { data, error } = await service.rpc("create_invitation", {
    p_user_id: user.id, p_question_set_id: QUESTION_SET_DATABASE_IDS[set.mode], p_channel: parsed.data.channel,
    p_recipient_email_hash: email ? hashEmail(email) : null,
    p_recipient_email_encrypted: email ? encryptEmail(email) : null,
    p_token_hash: hashInvitationToken(parsed.data.token), p_idempotency_key: parsed.data.idempotencyKey,
    p_disclosure_policy_version: "pair-choices-v1",
  });
  if (error || !data?.[0]) redirect(`/invite/new/${set.slug}?error=${error?.code === "54000" ? "limit" : "unavailable"}`);
  const created = data[0] as { invitation_id: string; circle_id: string; already_created: boolean };
  if (parsed.data.channel === "claimable_link") redirect(`/invite/share/${parsed.data.token}`);

  if (email) {
    const profile = await requireData<{ display_name: string }>(service.from("profiles").select("display_name").eq("user_id", user.id).single());
    const url = `${await appOrigin()}/invite/${parsed.data.token}`;
    const queued = await requireData<{ id: string }>(service.from("email_events")
      .select("id").eq("invitation_id", created.invitation_id).eq("message_type", "invitation").eq("attempt", 1).single());
    const delivery = await deliverReservedEmail(service, queued.id, {
      to: email, subject: `${profile.display_name} picked you for a Trolley Game challenge`,
      text: `${profile.display_name} picked you to face the same ten ${set.title} dilemmas they did.\n\nMake your own calls first. When you’re done, you’ll see exactly where you and ${profile.display_name} matched—and where your decisions split.\n\nYou’ll get the full game, including warm-ups and AI predictions about your own choices.\n\nAbout 7 minutes. No right answers.\n\nStart the challenge: ${url}`,
    });
    if (delivery.status !== "sent") redirect(`/circle/${set.slug}?error=invitation-email`);
  }
  redirect(`/circle/${set.slug}?created=email`);
}

export async function acceptInvitationAction(formData: FormData): Promise<never> {
  await assertSameOrigin(); const user = await verified(); const token = String(formData.get("token") ?? "");
  if (!/^[A-Za-z0-9_-]{43}$/.test(token)) redirect("/invite/unavailable");
  try { await consumeRateLimit("invite_accept", `${user.id}:${hashInvitationToken(token)}`, 20, 60 * 60); } catch { redirect(`/invite/${token}?error=unavailable`); }
  const service = createServiceClient();
  const { data, error } = await service.rpc("accept_invitation", {
    p_token_hash: hashInvitationToken(token), p_user_id: user.id, p_verified_email_hash: hashEmail(user.email!), p_policy_version: "pair-choices-v1",
  });
  if (error) {
    const reason = error.message.includes("already claimed") ? "claimed" : error.message.includes("invited email") ? "wrong_email" : "unavailable";
    redirect(`/invite/${token}?error=${reason}`);
  }
  const invitationId = (data as Array<{ invitation_id: string }> | null)?.[0]?.invitation_id;
  if (!invitationId) redirect(`/invite/${token}?error=unavailable`);
  const preview = await loadInvitationPreview(token, service);
  if (!preview || !await featureEnabled(service, "new_play")) redirect(`/invite/${token}?error=unavailable`);
  const existing = await service.rpc("prepare_invited_play", { p_invitation_id: invitationId, p_user_id: user.id });
  if (existing.error) redirect(`/invite/${token}?error=unavailable`);
  const alreadyCompleted = Boolean((existing.data as Array<{ invitation_completed: boolean }> | null)?.[0]?.invitation_completed);
  if (alreadyCompleted) redirect(`/pair/${invitationId}`);
  await ensureInvitationPersonalRun(service, user.id, invitationId, preview.setSlug, preview.channel);
  const prepared = await service.rpc("prepare_invited_play", { p_invitation_id: invitationId, p_user_id: user.id });
  if (prepared.error) redirect(`/invite/${token}?error=unavailable`);
  const completed = Boolean((prepared.data as Array<{ invitation_completed: boolean }> | null)?.[0]?.invitation_completed);
  if (completed) redirect(`/pair/${invitationId}`);
  redirect(`/invite/${token}/play`);
}

export async function revokeInvitationAction(formData: FormData): Promise<never> {
  await assertSameOrigin(); const user = await verified(); const id = String(formData.get("invitationId") ?? "");
  const setSlug = String(formData.get("setSlug") ?? "");
  const { error } = await createServiceClient().rpc("revoke_invitation", { p_invitation_id: id, p_user_id: user.id });
  redirect(`/circle/${encodeURIComponent(setSlug)}?${error ? "error=revoke" : "revoked=1"}`);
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
  const reserved = (reservation.data as Array<{ email_event_id: string }> | null)?.[0];
  if (reservation.error || !reserved) redirect(`/circle/${encodeURIComponent(setSlug)}?error=reminder`);
  const invitation = await requireData<{ recipient_email_encrypted: string; recipient_email_hash: string; token_hash: string }>(service.from("invitations")
    .select("recipient_email_encrypted,recipient_email_hash,token_hash").eq("id", invitationId).single());
  const delivery = await deliverReservedEmail(service, reserved.email_event_id, {
    to: decryptEmail(invitation.recipient_email_encrypted),
    subject: "Your Trolley Game challenge is waiting",
    text: "Ten impossible choices are still waiting for you. Open the original invitation from Trolley to make your calls—and see where your decisions split.",
  });
  redirect(`/circle/${encodeURIComponent(setSlug)}?${delivery.status === "sent" ? "reminder=1" : "error=reminder"}`);
}

export async function retryInvitationEmailAction(formData: FormData): Promise<never> {
  await assertSameOrigin();
  const user = await verified();
  const invitationId = String(formData.get("invitationId") ?? "");
  const setSlug = String(formData.get("setSlug") ?? "");
  if (!z.uuid().safeParse(invitationId).success) redirect(`/circle/${encodeURIComponent(setSlug)}?error=invitation-email`);
  const service = createServiceClient();
  const token = createInvitationToken();
  const reservation = await service.rpc("reserve_invitation_email_retry", {
    p_invitation_id: invitationId,
    p_user_id: user.id,
    p_token_hash: hashInvitationToken(token),
  });
  const reserved = (reservation.data as Array<{ email_event_id: string }> | null)?.[0];
  if (reservation.error || !reserved) redirect(`/circle/${encodeURIComponent(setSlug)}?error=invitation-email`);
  const invitation = await requireData<{
    recipient_email_encrypted: string;
    circles: { question_sets: { title: string } | null } | null;
  }>(service.from("invitations").select("recipient_email_encrypted,circles(question_sets(title))").eq("id", invitationId).single());
  const profile = await requireData<{ display_name: string }>(service.from("profiles").select("display_name").eq("user_id", user.id).single());
  const email = decryptEmail(invitation.recipient_email_encrypted);
  const title = invitation.circles?.question_sets?.title;
  if (!title) redirect(`/circle/${encodeURIComponent(setSlug)}?error=invitation-email`);
  const delivery = await deliverReservedEmail(service, reserved.email_event_id, {
    to: email,
    subject: `${profile.display_name} picked you for a Trolley Game challenge`,
    text: `${profile.display_name} picked you to face the same ten ${title} dilemmas they did.\n\nMake your own calls first. When you’re done, you’ll see exactly where you and ${profile.display_name} matched—and where your decisions split.\n\nYou’ll get the full game, including warm-ups and AI predictions about your own choices.\n\nAbout 7 minutes. No right answers.\n\nStart the challenge: ${await appOrigin()}/invite/${token}`,
  });
  redirect(`/circle/${encodeURIComponent(setSlug)}?${delivery.status === "sent" ? "created=email" : "error=invitation-email"}`);
}

export async function startInvitedPlayAction(formData: FormData): Promise<never> {
  await assertSameOrigin(); const user = await verified(); const token = String(formData.get("token") ?? "");
  const preview = await loadInvitationPreview(token);
  if (!preview || preview.acceptedUserId !== user.id) redirect(`/invite/${token}?error=unavailable`);
  const service = createServiceClient();
  if (!await featureEnabled(service, "new_play")) redirect(`/invite/${token}?error=unavailable`);
  const existing = await service.rpc("prepare_invited_play", { p_invitation_id: preview.id, p_user_id: user.id });
  if (existing.error) redirect(`/invite/${token}?error=unavailable`);
  if (Boolean((existing.data as Array<{ invitation_completed: boolean }> | null)?.[0]?.invitation_completed)) {
    redirect(`/pair/${preview.id}`);
  }
  await ensureInvitationPersonalRun(service, user.id, preview.id, preview.setSlug, preview.channel);
  const prepared = await service.rpc("prepare_invited_play", { p_invitation_id: preview.id, p_user_id: user.id });
  if (prepared.error) redirect(`/invite/${token}?error=unavailable`);
  redirect(`/invite/${token}/play`);
}
