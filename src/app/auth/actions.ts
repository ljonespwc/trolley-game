"use server";

import { randomUUID } from "node:crypto";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";

import {
  AUTH_ATTEMPT_COOKIE,
  AUTH_ATTEMPT_TTL_SECONDS,
  createAuthAttempt,
  safeNextPath,
  verifyAuthAttempt,
} from "@/lib/auth/attempt";
import { assertSameOrigin, createAuthServerClient, getVerifiedUser } from "@/lib/auth/server";
import { getServerEnvironment } from "@/lib/env/config";
import { GUEST_COOKIE_NAME } from "@/lib/guest/credential";
import { resolveGuestCredential } from "@/lib/guest/data";
import { createServiceClient, requireData } from "@/lib/supabase/service";
import { consumeRateLimit } from "@/lib/security/rate-limit";
import { normalizeVisibleText } from "@/lib/security/text";

const requestSchema = z.object({
  email: z.email().max(254),
  displayName: z.string().trim().min(1).max(40),
  nextPath: z.string().max(500).optional(),
});
const confirmSchema = z.object({ code: z.string().regex(/^\d{6}$/) });

export async function requestPasswordlessAction(formData: FormData): Promise<never> {
  await assertSameOrigin();
  const parsed = requestSchema.safeParse({
    email: String(formData.get("email") ?? ""),
    displayName: String(formData.get("displayName") ?? ""),
    nextPath: String(formData.get("nextPath") ?? ""),
  });
  if (!parsed.success) redirect(`/sign-in?error=invalid&next=${encodeURIComponent(safeNextPath(String(formData.get("nextPath") ?? "")))}`);
  const normalizedName = normalizeVisibleText(parsed.data.displayName, 40);
  if (!normalizedName) redirect(`/sign-in?error=invalid&next=${encodeURIComponent(safeNextPath(parsed.data.nextPath))}`);
  try { await consumeRateLimit("auth_request", parsed.data.email.trim().toLowerCase(), 5, 15 * 60); }
  catch { redirect(`/sign-in?error=send&next=${encodeURIComponent(safeNextPath(parsed.data.nextPath))}`); }
  const environment = getServerEnvironment();
  const attempt = createAuthAttempt({ ...parsed.data, displayName: normalizedName }, environment.SUPABASE_SERVICE_ROLE_KEY);
  const cookieStore = await cookies();
  cookieStore.set(AUTH_ATTEMPT_COOKIE, attempt, {
    httpOnly: true, secure: true, sameSite: "strict", path: "/", maxAge: AUTH_ATTEMPT_TTL_SECONDS, priority: "high",
  });
  const auth = await createAuthServerClient();
  const { error } = await auth.auth.signInWithOtp({
    email: parsed.data.email.trim().toLowerCase(),
    options: { shouldCreateUser: true, data: { display_name: parsed.data.displayName.trim() } },
  });
  if (error) redirect(`/sign-in?error=send&next=${encodeURIComponent(safeNextPath(parsed.data.nextPath))}`);
  redirect("/auth/confirm?sent=1");
}

export async function confirmPasswordlessAction(formData: FormData): Promise<never> {
  await assertSameOrigin();
  const parsed = confirmSchema.safeParse({ code: String(formData.get("code") ?? "") });
  const cookieStore = await cookies();
  const environment = getServerEnvironment();
  const attempt = verifyAuthAttempt(cookieStore.get(AUTH_ATTEMPT_COOKIE)?.value, environment.SUPABASE_SERVICE_ROLE_KEY);
  if (!parsed.success || !attempt) redirect("/auth/confirm?error=expired");
  try { await consumeRateLimit("auth_confirm", attempt.email, 10, 15 * 60); } catch { redirect("/auth/confirm?error=invalid"); }
  const auth = await createAuthServerClient();
  const { data, error } = await auth.auth.verifyOtp({ email: attempt.email, token: parsed.data.code, type: "email" });
  if (error || !data.user?.email_confirmed_at) redirect("/auth/confirm?error=invalid");

  const service = createServiceClient();
  const guest = await resolveGuestCredential(cookieStore.get(GUEST_COOKIE_NAME)?.value, service);
  if (guest) {
    await requireData(service.rpc("claim_guest_session", {
      p_guest_session_id: guest.id,
      p_user_id: data.user.id,
      p_display_name: attempt.displayName,
      p_idempotency_key: randomUUID(),
    }));
    cookieStore.delete(GUEST_COOKIE_NAME);
  } else {
    const { error: profileError } = await service.from("profiles").upsert({
      user_id: data.user.id,
      display_name: attempt.displayName,
    }, { onConflict: "user_id", ignoreDuplicates: true });
    if (profileError) throw new Error(profileError.message);
  }
  cookieStore.delete(AUTH_ATTEMPT_COOKIE);
  redirect(attempt.nextPath);
}

export async function claimCurrentGuestAction(): Promise<never> {
  await assertSameOrigin();
  const user = await getVerifiedUser();
  if (!user) redirect("/sign-in");
  const cookieStore = await cookies();
  const service = createServiceClient();
  const guest = await resolveGuestCredential(cookieStore.get(GUEST_COOKIE_NAME)?.value, service);
  if (!guest) redirect("/results");
  const profile = await service.from("profiles").select("display_name").eq("user_id", user.id).maybeSingle();
  const displayName = profile.data?.display_name ?? String(user.user_metadata.display_name ?? "Player").slice(0, 40);
  await requireData(service.rpc("claim_guest_session", {
    p_guest_session_id: guest.id, p_user_id: user.id, p_display_name: displayName, p_idempotency_key: randomUUID(),
  }));
  cookieStore.delete(GUEST_COOKIE_NAME);
  redirect("/results");
}

export async function signOutAction(): Promise<never> {
  await assertSameOrigin();
  const auth = await createAuthServerClient();
  await auth.auth.signOut({ scope: "local" });
  redirect("/");
}

export async function requestDeletionAction(): Promise<never> {
  await assertSameOrigin();
  const user = await getVerifiedUser();
  if (!user) redirect("/sign-in");
  const service = createServiceClient();
  const existing = await service.from("account_deletion_jobs").select("id").eq("user_id", user.id)
    .in("status", ["requested", "processing"]).maybeSingle();
  if (!existing.data) await requireData(service.from("account_deletion_jobs").insert({ user_id: user.id }).select("id").single());
  await service.from("profiles").update({ deleted_at: new Date().toISOString(), transactional_result_emails: false }).eq("user_id", user.id);
  const auth = await createAuthServerClient();
  await auth.auth.signOut({ scope: "global" });
  redirect("/support?deletion=requested");
}
