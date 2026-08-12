import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";

import { deriveApplicationKey } from "@/lib/security/keys";

export const AUTH_ATTEMPT_COOKIE = "trolley_auth_attempt";
export const AUTH_ATTEMPT_TTL_SECONDS = 15 * 60;
export const AUTH_ATTEMPT_VERSION = "v1";

export type AuthMode = "standard" | "recovery";

export type AuthAttempt = Readonly<{
  email: string;
  displayName: string | null;
  mode: AuthMode;
  nextPath: string;
  expiresAt: number;
}>;

const encode = (value: string): string => Buffer.from(value, "utf8").toString("base64url");
const decode = (value: string): string => Buffer.from(value, "base64url").toString("utf8");
const signature = (payload: string, secret: string): string =>
  createHmac("sha256", deriveApplicationKey(secret, "auth-attempt-signing-v1"))
    .update(payload)
    .digest("base64url");

export function safeNextPath(value: string | null | undefined): string {
  if (!value || !value.startsWith("/") || value.startsWith("//") || value.includes("\\")) return "/results";
  try {
    const parsed = new URL(value, "http://local.invalid");
    return parsed.origin === "http://local.invalid" ? `${parsed.pathname}${parsed.search}${parsed.hash}` : "/results";
  } catch {
    return "/results";
  }
}

export function signInHref(nextPath: string): string {
  return `/sign-in?next=${encodeURIComponent(safeNextPath(nextPath))}`;
}

export function createAuthAttempt(
  input: Readonly<{ email: string; displayName?: string | null; mode?: AuthMode; nextPath?: string }>,
  secret: string,
  now = Date.now(),
): string {
  const mode = input.mode ?? "standard";
  const attempt: AuthAttempt = {
    email: input.email.trim().toLowerCase(),
    displayName: input.displayName?.trim() || null,
    mode,
    nextPath: safeNextPath(input.nextPath),
    expiresAt: now + AUTH_ATTEMPT_TTL_SECONDS * 1_000,
  };
  const payload = encode(JSON.stringify(attempt));
  const versionedPayload = `${AUTH_ATTEMPT_VERSION}.${payload}`;
  return `${versionedPayload}.${signature(versionedPayload, secret)}`;
}

export function verifyAuthAttempt(token: string | undefined, secret: string, now = Date.now()): AuthAttempt | null {
  if (!token) return null;
  const [version, payload, supplied, extra] = token.split(".");
  if (version !== AUTH_ATTEMPT_VERSION || !payload || !supplied || extra) return null;
  const expected = signature(`${version}.${payload}`, secret);
  const a = Buffer.from(supplied);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const parsed = JSON.parse(decode(payload)) as Partial<AuthAttempt> & { displayName?: string };
    const mode: AuthMode = parsed.mode === "recovery" ? "recovery" : "standard";
    if (!parsed.email || parsed.expiresAt === undefined || parsed.expiresAt <= now) return null;
    if (mode === "standard" && !parsed.displayName) return null;
    return {
      email: parsed.email,
      displayName: parsed.displayName ?? null,
      mode,
      nextPath: safeNextPath(parsed.nextPath),
      expiresAt: parsed.expiresAt,
    };
  } catch {
    return null;
  }
}

export function maskEmail(email: string): string {
  const [local = "", domain = ""] = email.split("@");
  const localHint = local.length <= 1 ? "*" : `${local[0]}${"*".repeat(Math.min(local.length - 1, 4))}`;
  const domainParts = domain.split(".");
  const host = domainParts[0] ?? "";
  const suffix = domainParts.slice(1).join(".");
  const domainHint = host ? `${host[0]}***${suffix ? `.${suffix}` : ""}` : "***";
  return `${localHint}@${domainHint}`;
}
