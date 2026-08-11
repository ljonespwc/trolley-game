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
import {
  isSupabaseAuthCookie,
  RETURNING_PLAYER_COOKIE,
  RETURNING_PLAYER_COOKIE_VALUE,
  RETURNING_PLAYER_TTL_SECONDS,
} from "@/lib/auth/session-recovery";
import { getServerEnvironment } from "@/lib/env/config";
import { GUEST_COOKIE_NAME } from "@/lib/guest/credential";
import { resolveGuestCredential } from "@/lib/guest/data";
import { createServiceClient, requireData } from "@/lib/supabase/service";
import { consumeRateLimit } from "@/lib/security/rate-limit";
import { normalizeVisibleText } from "@/lib/security/text";

const requestSchema = z.object({
  email: z.email().max(254),
  authMode: z.enum(["standard", "recovery"]),
  displayName: z.string().trim().max(40),
  nextPath: z.string().max(500).optional(),
});
const confirmSchema = z.object({ code: z.string().regex(/^\d{6}$/) });

function signInErrorHref(error: "invalid" | "send", nextPath: string, authMode: "standard" | "recovery"): string {
  const params = new URLSearchParams({ error, next: safeNextPath(nextPath) });
  if (authMode === "recovery") params.set("reason", "session-expired");
  return `/sign-in?${params.toString()}`;
}

export async function requestPasswordlessAction(formData: FormData): Promise<never> {
  await assertSameOrigin();
  const parsed = requestSchema.safeParse({
    authMode: String(formData.get("authMode") ?? "standard"),
    email: String(formData.get("email") ?? ""),
    displayName: String(formData.get("displayName") ?? ""),
    nextPath: String(formData.get("nextPath") ?? ""),
  });
  const requestedMode = formData.get("authMode") === "recovery" ? "recovery" : "standard";
  if (!parsed.success) redirect(signInErrorHref("invalid", String(formData.get("nextPath") ?? ""), requestedMode));
  const normalizedName = parsed.data.authMode === "standard"
    ? normalizeVisibleText(parsed.data.displayName, 40)
    : null;
  if (parsed.data.authMode === "standard" && !normalizedName) {
    redirect(signInErrorHref("invalid", parsed.data.nextPath ?? "", parsed.data.authMode));
  }
  try { await consumeRateLimit("auth_request", parsed.data.email.trim().toLowerCase(), 5, 15 * 60); }
  catch { redirect(signInErrorHref("send", parsed.data.nextPath ?? "", parsed.data.authMode)); }
  const environment = getServerEnvironment();
  const attempt = createAuthAttempt({
    email: parsed.data.email,
    displayName: normalizedName,
    mode: parsed.data.authMode,
    nextPath: parsed.data.nextPath,
  }, environment.SUPABASE_SERVICE_ROLE_KEY);
  const cookieStore = await cookies();
  cookieStore.set(AUTH_ATTEMPT_COOKIE, attempt, {
    httpOnly: true, secure: true, sameSite: "strict", path: "/", maxAge: AUTH_ATTEMPT_TTL_SECONDS, priority: "high",
  });
  const auth = await createAuthServerClient();
  const { error } = await auth.auth.signInWithOtp({
    email: parsed.data.email.trim().toLowerCase(),
    options: {
      shouldCreateUser: parsed.data.authMode === "standard",
      ...(normalizedName ? { data: { display_name: normalizedName } } : {}),
    },
  });
  if (error) redirect(signInErrorHref("send", parsed.data.nextPath ?? "", parsed.data.authMode));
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
  let confirmedDisplayName = attempt.displayName;
  if (attempt.mode === "recovery") {
    const profile = await service.from("profiles")
      .select("display_name,deleted_at")
      .eq("user_id", data.user.id)
      .maybeSingle();
    if (profile.error || !profile.data?.display_name || profile.data.deleted_at) {
      await auth.auth.signOut({ scope: "local" });
      cookieStore.delete(AUTH_ATTEMPT_COOKIE);
      redirect(`/sign-in?reason=session-expired&error=send&next=${encodeURIComponent(attempt.nextPath)}`);
    }
    confirmedDisplayName = profile.data.display_name;
  }
  if (!confirmedDisplayName) redirect("/auth/confirm?error=expired");
  if (guest) {
    await requireData(service.rpc("claim_guest_session", {
      p_guest_session_id: guest.id,
      p_user_id: data.user.id,
      p_display_name: confirmedDisplayName,
      p_idempotency_key: randomUUID(),
    }));
    cookieStore.delete(GUEST_COOKIE_NAME);
  } else if (attempt.mode === "standard") {
    const { error: profileError } = await service.from("profiles").upsert({
      user_id: data.user.id,
      display_name: confirmedDisplayName,
    }, { onConflict: "user_id", ignoreDuplicates: true });
    if (profileError) throw new Error(profileError.message);
  }
  cookieStore.set(RETURNING_PLAYER_COOKIE, RETURNING_PLAYER_COOKIE_VALUE, {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/",
    maxAge: RETURNING_PLAYER_TTL_SECONDS,
    priority: "high",
  });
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
  const cookieStore = await cookies();
  cookieStore.delete(RETURNING_PLAYER_COOKIE);
  cookieStore.delete(GUEST_COOKIE_NAME);
  redirect("/");
}

export async function startFreshAction(): Promise<never> {
  await assertSameOrigin();
  const cookieStore = await cookies();
  const environment = getServerEnvironment();

  for (const cookie of cookieStore.getAll()) {
    if (isSupabaseAuthCookie(cookie.name, environment.NEXT_PUBLIC_SUPABASE_URL)) {
      cookieStore.delete(cookie.name);
    }
  }
  cookieStore.delete(AUTH_ATTEMPT_COOKIE);
  cookieStore.delete(RETURNING_PLAYER_COOKIE);
  cookieStore.delete(GUEST_COOKIE_NAME);
  redirect("/");
}
