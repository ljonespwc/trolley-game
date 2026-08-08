"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";

import { CONTENT_CATALOG } from "@/content/catalog";
import { createGuestCredential, GUEST_COOKIE_NAME, GUEST_RETENTION_SECONDS } from "@/lib/guest/credential";
import { resolveGuestCredential, startGuestRun } from "@/lib/guest/data";
import { getServerEnvironment } from "@/lib/env/config";
import { createServiceClient, requireData } from "@/lib/supabase/service";

const startSchema = z.object({ setSlug: z.string().min(1) });
const answerSchema = z.object({
  runId: z.uuid(),
  questionId: z.string().min(1),
  questionVersion: z.int().positive(),
  semanticOption: z.enum(["A", "B"]),
  idempotencyKey: z.uuid(),
});

export async function startGuestPlayAction(formData: FormData): Promise<never> {
  const setSlug = String(formData.get("setSlug") ?? "");
  const parsed = startSchema.safeParse({ setSlug });
  const set = CONTENT_CATALOG.questionSets.find((candidate) => candidate.slug === setSlug);
  if (!set) redirect("/");
  if (!parsed.success) redirect("/");

  const client = createServiceClient();
  const cookieStore = await cookies();
  const existingCredential = cookieStore.get(GUEST_COOKIE_NAME)?.value;
  let guest = await resolveGuestCredential(existingCredential, client);
  let credential = existingCredential;

  if (!guest && formData.get("ageConfirmed") !== "yes") {
    redirect(`/play/${setSlug}?age=required`);
  }

  if (!guest) {
    const environment = getServerEnvironment();
    const created = createGuestCredential(environment.SUPABASE_SERVICE_ROLE_KEY);
    const expiresAt = new Date(Date.now() + GUEST_RETENTION_SECONDS * 1000);
    await requireData(
      client.from("guest_sessions").insert({
        id: created.sessionId,
        cookie_hash: created.credentialHash,
        age_16_confirmed_at: new Date().toISOString(),
        expires_at: expiresAt.toISOString(),
      }).select("id,cookie_hash,expires_at,claimed_by_user_id").single(),
    );
    guest = { id: created.sessionId, cookie_hash: created.credentialHash, expires_at: expiresAt.toISOString(), claimed_by_user_id: null };
    credential = created.credential;
  }

  await startGuestRun(client, guest.id, setSlug);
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
  const parsed = answerSchema.safeParse(input);
  if (!parsed.success) return { ok: false, code: "INVALID_INPUT" };
  const client = createServiceClient();
  const cookieStore = await cookies();
  const guest = await resolveGuestCredential(cookieStore.get(GUEST_COOKIE_NAME)?.value, client);
  if (!guest) return { ok: false, code: "SESSION_EXPIRED" };

  const { data, error } = await client.rpc("submit_guest_warmup", {
    p_guest_session_id: guest.id,
    p_play_run_id: parsed.data.runId,
    p_profile_question_id: parsed.data.questionId,
    p_profile_question_version: parsed.data.questionVersion,
    p_semantic_option: parsed.data.semanticOption,
    p_idempotency_key: parsed.data.idempotencyKey,
  });
  if (error) return { ok: false, code: error.code === "23505" ? "CONFLICT" : "INVALID_INPUT" };
  const row = (data as Array<{ profile_completed: boolean }> | null)?.[0];
  return { ok: true, completed: row?.profile_completed ?? false };
}
