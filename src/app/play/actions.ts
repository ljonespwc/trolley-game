"use server";

import { randomUUID } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";

import { CONTENT_CATALOG } from "@/content/catalog";
import { QUESTION_SET_DATABASE_IDS } from "@/content/database-ids";
import { ensurePredictionCheckpoint, type PredictionCheckpoint } from "@/lib/ai/predictions";
import { assertSameOrigin, getVerifiedUser } from "@/lib/auth/server";
import { createGuestCredential, GUEST_COOKIE_NAME, GUEST_RETENTION_SECONDS } from "@/lib/guest/credential";
import { resolveGuestCredential, startGuestRun, startGuestRunWithAccountProfile } from "@/lib/guest/data";
import { getServerEnvironment } from "@/lib/env/config";
import { sendPairResultReadyEmail } from "@/lib/email/result-ready";
import { featureEnabled } from "@/lib/operations/controls";
import { consumeRateLimit, requestFingerprint } from "@/lib/security/rate-limit";
import { createServiceClient, optionalData, requireData } from "@/lib/supabase/service";

const startSchema = z.object({ setSlug: z.string().min(1) });
const answerSchema = z.object({
  runId: z.uuid(),
  questionId: z.string().min(1),
  questionVersion: z.int().positive(),
  semanticOption: z.enum(["A", "B"]),
  idempotencyKey: z.uuid(),
});
const visibleSchema = z.object({
  presentationId: z.uuid(),
  renderNonce: z.uuid(),
  idempotencyKey: z.uuid(),
});
const timerVisibilitySchema = z.object({
  presentationId: z.uuid(),
  visible: z.boolean(),
});
const draftSchema = z.object({
  presentationId: z.uuid(),
  provisionalOption: z.enum(["A", "B"]),
  draftSequence: z.int().positive(),
  draftVersion: z.string().min(1).max(64),
  idempotencyKey: z.uuid(),
});
const lockSchema = z.object({
  presentationId: z.uuid(),
  finalOption: z.enum(["A", "B"]),
  displayedFirstRenderedAt: z.iso.datetime({ offset: true }),
  displayedResponseMs: z.int().nonnegative().nullable(),
  idempotencyKey: z.uuid(),
});
const revealSchema = z.object({ presentationId: z.uuid() });
const predictionCheckpointSchema = z.object({
  runId: z.uuid(),
  checkpoint: z.enum(["A", "B"]),
});
const completedRunSchema = z.object({ runId: z.uuid() });

export async function startGuestPlayAction(formData: FormData): Promise<never> {
  await assertSameOrigin();
  const setSlug = String(formData.get("setSlug") ?? "");
  const parsed = startSchema.safeParse({ setSlug });
  const set = CONTENT_CATALOG.questionSets.find((candidate) => candidate.slug === setSlug);
  if (!set) redirect("/");
  if (!parsed.success) redirect("/");

  const client = createServiceClient();
  const user = await getVerifiedUser();
  const accountRun = user
    ? await optionalData<{ status: string; current_position: number } | null>(client.from("play_runs")
      .select("status,current_position")
      .eq("user_id", user.id)
      .eq("question_set_id", QUESTION_SET_DATABASE_IDS[set.mode])
      .neq("status", "abandoned")
      .maybeSingle())
    : null;
  if (accountRun && (accountRun.status === "completed" || accountRun.current_position === 10)) {
    redirect(`/play/${setSlug}`);
  }
  if (!await featureEnabled(client, "new_play")) redirect(`/?unavailable=play`);
  const cookieStore = await cookies();
  const existingCredential = cookieStore.get(GUEST_COOKIE_NAME)?.value;
  let guest = await resolveGuestCredential(existingCredential, client);
  let credential = existingCredential;

  if (!guest) {
    try { await consumeRateLimit("guest_create", await requestFingerprint(), 20, 60 * 60, client); } catch { redirect(`/?unavailable=play`); }
    const environment = getServerEnvironment();
    const created = createGuestCredential(environment.APP_SESSION_SECRET);
    const expiresAt = new Date(Date.now() + GUEST_RETENTION_SECONDS * 1000);
    await requireData(
      client.from("guest_sessions").insert({
        id: created.sessionId,
        cookie_hash: created.credentialHash,
        expires_at: expiresAt.toISOString(),
      }).select("id,cookie_hash,expires_at,claimed_by_user_id").single(),
    );
    guest = { id: created.sessionId, cookie_hash: created.credentialHash, expires_at: expiresAt.toISOString(), claimed_by_user_id: null };
    credential = created.credential;
  }

  const run = user
    ? await startGuestRunWithAccountProfile(client, guest.id, user.id, setSlug)
      ?? await startGuestRun(client, guest.id, setSlug)
    : await startGuestRun(client, guest.id, setSlug);
  const eventBase = {
    p_user_id: user?.id ?? null,
    p_play_run_id: run.runId,
    p_question_set_id: QUESTION_SET_DATABASE_IDS[set.mode],
    p_entry_type: "direct" as const,
  };
  await client.rpc("record_product_event", {
    ...eventBase,
    p_event_name: "mode_selected",
    p_properties: { selected_mode: set.mode, journey: "direct", mode_order: run.profileReused ? "second" : "first" },
  });
  cookieStore.set(GUEST_COOKIE_NAME, credential!, {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/",
    maxAge: GUEST_RETENTION_SECONDS,
    priority: "high",
  });
  redirect(`/play/${setSlug}`);
}

export type WarmupActionResult =
  | { ok: true; completed: boolean }
  | { ok: false; code: "INVALID_INPUT" | "SESSION_EXPIRED" | "CONFLICT" };

export async function submitWarmupAction(input: unknown): Promise<WarmupActionResult> {
  await assertSameOrigin();
  const parsed = answerSchema.safeParse(input);
  if (!parsed.success) return { ok: false, code: "INVALID_INPUT" };
  const client = createServiceClient();
  const cookieStore = await cookies();
  const guest = await resolveGuestCredential(cookieStore.get(GUEST_COOKIE_NAME)?.value, client);
  if (!guest) return { ok: false, code: "SESSION_EXPIRED" };
  try { await consumeRateLimit("answer_write", `${guest.id}:${parsed.data.runId}`, 200, 60 * 60, client); } catch { return { ok: false, code: "INVALID_INPUT" }; }

  const { data, error } = await client.rpc("submit_guest_warmup", {
    p_guest_session_id: guest.id,
    p_play_run_id: parsed.data.runId,
    p_profile_question_id: parsed.data.questionId,
    p_profile_question_version: parsed.data.questionVersion,
    p_semantic_option: parsed.data.semanticOption,
    p_idempotency_key: parsed.data.idempotencyKey,
  });
  if (error) return { ok: false, code: error.code === "23505" ? "CONFLICT" : "INVALID_INPUT" };
  const run = await client.from("play_runs").select("question_set_id,entry_type").eq("id", parsed.data.runId).single();
  if (run.data) await client.rpc("record_product_event", {
    p_event_name: "warmup_answered",
    p_user_id: null,
    p_play_run_id: parsed.data.runId,
    p_question_set_id: run.data.question_set_id,
    p_entry_type: run.data.entry_type,
    p_properties: {
      question_id: parsed.data.questionId,
      question_version: parsed.data.questionVersion,
      semantic_option: parsed.data.semanticOption,
    },
  });
  const row = (data as Array<{ profile_completed: boolean }> | null)?.[0];
  return { ok: true, completed: row?.profile_completed ?? false };
}

async function requireGuestForMutation() {
  const client = createServiceClient();
  const cookieStore = await cookies();
  const guest = await resolveGuestCredential(cookieStore.get(GUEST_COOKIE_NAME)?.value, client);
  return guest ? { client, guest } : null;
}

export type PredictionCheckpointActionResult =
  | { ok: true; status: "generating" | "succeeded" | "failed" }
  | { ok: false; code: "INVALID_INPUT" | "SESSION_EXPIRED" | "NOT_READY" | "CHECKPOINT_FAILED" };

export async function preparePredictionCheckpointAction(input: unknown): Promise<PredictionCheckpointActionResult> {
  await assertSameOrigin();
  const parsed = predictionCheckpointSchema.safeParse(input);
  if (!parsed.success) return { ok: false, code: "INVALID_INPUT" };
  const context = await requireGuestForMutation();
  if (!context) return { ok: false, code: "SESSION_EXPIRED" };

  const runResult = await context.client.from("play_runs")
    .select("question_set_id,status,current_position,entry_type")
    .eq("id", parsed.data.runId)
    .eq("guest_session_id", context.guest.id)
    .maybeSingle();
  if (runResult.error) return { ok: false, code: "CHECKPOINT_FAILED" };
  const run = runResult.data as {
    question_set_id: string;
    status: string;
    current_position: number;
    entry_type: string;
  } | null;
  if (!run || !["direct", "email_invitation", "claimable_link"].includes(run.entry_type)) {
    return { ok: false, code: "NOT_READY" };
  }

  const set = CONTENT_CATALOG.questionSets.find(
    (candidate) => QUESTION_SET_DATABASE_IDS[candidate.mode] === run.question_set_id,
  );
  if (!set || !checkpointIsReady(run, parsed.data.checkpoint)) return { ok: false, code: "NOT_READY" };

  try {
    const result = await ensurePredictionCheckpoint(
      context.client,
      context.guest.id,
      parsed.data.runId,
      set,
      parsed.data.checkpoint,
    );
    return { ok: true, status: result.status };
  } catch {
    return { ok: false, code: "CHECKPOINT_FAILED" };
  }
}

export type CompletedRunFinalizationResult =
  | { ok: true; invitationCompleted: boolean }
  | { ok: false; code: "INVALID_INPUT" | "SESSION_EXPIRED" | "NOT_READY" };

export async function finalizeCompletedRunAction(input: unknown): Promise<CompletedRunFinalizationResult> {
  await assertSameOrigin();
  const parsed = completedRunSchema.safeParse(input);
  if (!parsed.success) return { ok: false, code: "INVALID_INPUT" };
  const user = await getVerifiedUser();
  if (!user) return { ok: false, code: "SESSION_EXPIRED" };

  const client = createServiceClient();
  const cookieStore = await cookies();
  const guest = await resolveGuestCredential(cookieStore.get(GUEST_COOKIE_NAME)?.value, client);
  const runResult = await client.from("play_runs")
    .select("id,user_id,guest_session_id,source_invitation_id,current_position")
    .eq("id", parsed.data.runId)
    .maybeSingle();
  if (runResult.error) return { ok: false, code: "NOT_READY" };
  const run = runResult.data as {
    id: string;
    user_id: string | null;
    guest_session_id: string | null;
    source_invitation_id: string | null;
    current_position: number;
  } | null;
  const ownsRun = run?.user_id === user.id
    || Boolean(guest && run?.guest_session_id === guest.id);
  if (!run || !ownsRun || run.current_position !== 10) return { ok: false, code: "NOT_READY" };

  if (guest && run.guest_session_id === guest.id && run.user_id !== user.id) {
    const profile = await optionalData<{ display_name: string } | null>(client.from("profiles")
      .select("display_name").eq("user_id", user.id).maybeSingle());
    if (!profile) return { ok: false, code: "NOT_READY" };
    const claim = await client.rpc("claim_guest_session", {
      p_guest_session_id: guest.id,
      p_user_id: user.id,
      p_display_name: profile.display_name,
      p_idempotency_key: randomUUID(),
    });
    if (claim.error) return { ok: false, code: "NOT_READY" };
  }

  if (!run.source_invitation_id) return { ok: true, invitationCompleted: false };
  const prepared = await client.rpc("prepare_invited_play", {
    p_invitation_id: run.source_invitation_id,
    p_user_id: user.id,
  });
  if (prepared.error) return { ok: false, code: "NOT_READY" };
  const invitationCompleted = Boolean(
    (prepared.data as Array<{ invitation_completed: boolean }> | null)?.[0]?.invitation_completed,
  );
  if (invitationCompleted) {
    try {
      await sendPairResultReadyEmail(run.source_invitation_id);
    } catch {
      // The completed result remains available and a later finalization retry can send the notification.
    }
  }
  return { ok: true, invitationCompleted };
}

function checkpointIsReady(
  run: { status: string; current_position: number },
  checkpoint: PredictionCheckpoint,
) {
  return checkpoint === "A"
    ? run.status === "checkpoint" && run.current_position === 0
    : run.status === "playing" && run.current_position === 5;
}

export type DilemmaMutationResult<T> =
  | { ok: true; data: T }
  | { ok: false; code: "INVALID_INPUT" | "SESSION_EXPIRED" | "ALREADY_LOCKED" | "STALE_DRAFT" };

export async function markDilemmaVisibleAction(input: unknown): Promise<DilemmaMutationResult<{
  canonicalFirstRenderedAt: string;
  activeElapsedMs: number;
}>> {
  await assertSameOrigin();
  const parsed = visibleSchema.safeParse(input);
  if (!parsed.success) return { ok: false, code: "INVALID_INPUT" };
  const context = await requireGuestForMutation();
  if (!context) return { ok: false, code: "SESSION_EXPIRED" };
  const { data, error } = await context.client.rpc("mark_direct_dilemma_visible", {
    p_guest_session_id: context.guest.id,
    p_presentation_id: parsed.data.presentationId,
    p_render_nonce: parsed.data.renderNonce,
    p_idempotency_key: parsed.data.idempotencyKey,
  });
  if (error) return { ok: false, code: "INVALID_INPUT" };
  const row = (data as Array<{ canonical_first_rendered_at: string; active_elapsed_ms: number }> | null)?.[0];
  return row
    ? { ok: true, data: {
      canonicalFirstRenderedAt: row.canonical_first_rendered_at,
      activeElapsedMs: row.active_elapsed_ms,
    } }
    : { ok: false, code: "INVALID_INPUT" };
}

export async function setDilemmaTimerVisibilityAction(input: unknown): Promise<DilemmaMutationResult<{
  activeElapsedMs: number;
}>> {
  await assertSameOrigin();
  const parsed = timerVisibilitySchema.safeParse(input);
  if (!parsed.success) return { ok: false, code: "INVALID_INPUT" };
  const context = await requireGuestForMutation();
  if (!context) return { ok: false, code: "SESSION_EXPIRED" };
  const { data, error } = await context.client.rpc("set_direct_dilemma_timer_visibility", {
    p_guest_session_id: context.guest.id,
    p_presentation_id: parsed.data.presentationId,
    p_visible: parsed.data.visible,
  });
  if (error) return { ok: false, code: "INVALID_INPUT" };
  const row = (data as Array<{ active_elapsed_ms: number }> | null)?.[0];
  return row
    ? { ok: true, data: { activeElapsedMs: row.active_elapsed_ms } }
    : { ok: false, code: "INVALID_INPUT" };
}

export async function updateDilemmaDraftAction(input: unknown): Promise<DilemmaMutationResult<{
  canonicalOption: "A" | "B";
  draftSequence: number;
  selectionChangeCount: number;
}>> {
  await assertSameOrigin();
  const parsed = draftSchema.safeParse(input);
  if (!parsed.success) return { ok: false, code: "INVALID_INPUT" };
  const context = await requireGuestForMutation();
  if (!context) return { ok: false, code: "SESSION_EXPIRED" };
  try { await consumeRateLimit("answer_write", `${context.guest.id}:${parsed.data.presentationId}`, 300, 60 * 60, context.client); } catch { return { ok: false, code: "INVALID_INPUT" }; }
  const { data, error } = await context.client.rpc("update_direct_answer_draft", {
    p_guest_session_id: context.guest.id,
    p_presentation_id: parsed.data.presentationId,
    p_provisional_option: parsed.data.provisionalOption,
    p_draft_sequence: parsed.data.draftSequence,
    p_draft_version: parsed.data.draftVersion,
    p_idempotency_key: parsed.data.idempotencyKey,
  });
  if (error) return { ok: false, code: error.message.includes("already locked") ? "ALREADY_LOCKED" : "INVALID_INPUT" };
  const row = (data as Array<{
    canonical_option: "A" | "B";
    canonical_draft_sequence: number;
    selection_change_count: number;
    stale: boolean;
  }> | null)?.[0];
  if (!row) return { ok: false, code: "INVALID_INPUT" };
  if (row.stale && row.canonical_draft_sequence !== parsed.data.draftSequence) {
    return { ok: false, code: "STALE_DRAFT" };
  }
  return { ok: true, data: {
    canonicalOption: row.canonical_option,
    draftSequence: row.canonical_draft_sequence,
    selectionChangeCount: row.selection_change_count,
  } };
}

export async function lockDilemmaAction(input: unknown): Promise<DilemmaMutationResult<{
  currentPosition: number;
  runFinished: boolean;
  responseMs: number | null;
}>> {
  await assertSameOrigin();
  const parsed = lockSchema.safeParse(input);
  if (!parsed.success) return { ok: false, code: "INVALID_INPUT" };
  const context = await requireGuestForMutation();
  if (!context) return { ok: false, code: "SESSION_EXPIRED" };
  try { await consumeRateLimit("answer_write", `${context.guest.id}:${parsed.data.presentationId}`, 300, 60 * 60, context.client); } catch { return { ok: false, code: "INVALID_INPUT" }; }
  const { data, error } = await context.client.rpc("lock_direct_self_answer", {
    p_guest_session_id: context.guest.id,
    p_presentation_id: parsed.data.presentationId,
    p_final_option: parsed.data.finalOption,
    p_displayed_first_rendered_at: parsed.data.displayedFirstRenderedAt,
    p_displayed_response_ms: parsed.data.displayedResponseMs,
    p_idempotency_key: parsed.data.idempotencyKey,
  });
  if (error) return { ok: false, code: error.message.includes("already locked") ? "ALREADY_LOCKED" : "INVALID_INPUT" };
  const row = (data as Array<{ current_position: number; run_finished: boolean; response_ms: number | null }> | null)?.[0];
  return row ? { ok: true, data: {
    currentPosition: row.current_position,
    runFinished: row.run_finished,
    responseMs: row.response_ms,
  } } : { ok: false, code: "INVALID_INPUT" };
}

export async function acknowledgeDirectRevealAction(input: unknown): Promise<DilemmaMutationResult<{
  runFinished: boolean;
}>> {
  await assertSameOrigin();
  const parsed = revealSchema.safeParse(input);
  if (!parsed.success) return { ok: false, code: "INVALID_INPUT" };
  const context = await requireGuestForMutation();
  if (!context) return { ok: false, code: "SESSION_EXPIRED" };
  const { data, error } = await context.client.rpc("acknowledge_direct_reveal", {
    p_guest_session_id: context.guest.id,
    p_presentation_id: parsed.data.presentationId,
  });
  if (error) return { ok: false, code: "INVALID_INPUT" };
  const row = (data as Array<{ run_finished: boolean }> | null)?.[0];
  if (row?.run_finished) {
    const presentation = await context.client.from("dilemma_presentations")
      .select("play_run_id").eq("id", parsed.data.presentationId).single();
    const run = presentation.data
      ? await context.client.from("play_runs").select("source_invitation_id")
        .eq("id", presentation.data.play_run_id).maybeSingle()
      : null;
    const invitationId = run?.data?.source_invitation_id as string | null | undefined;
    const user = invitationId ? await getVerifiedUser() : null;
    if (invitationId && user) {
      try {
        const profile = await requireData<{ display_name: string }>(context.client.from("profiles")
          .select("display_name").eq("user_id", user.id).single());
        await requireData(context.client.rpc("claim_guest_session", {
          p_guest_session_id: context.guest.id,
          p_user_id: user.id,
          p_display_name: profile.display_name,
          p_idempotency_key: randomUUID(),
        }));
        const prepared = await requireData<Array<{ invitation_completed: boolean }>>(context.client.rpc("prepare_invited_play", {
          p_invitation_id: invitationId,
          p_user_id: user.id,
        }));
        if (prepared[0]?.invitation_completed) await sendPairResultReadyEmail(invitationId);
      } catch {
        // The completed Personal result remains recoverable; the invitation page retries finalization.
      }
    }
  }
  return row ? { ok: true, data: { runFinished: row.run_finished } } : { ok: false, code: "INVALID_INPUT" };
}
