import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";

export const AUTH_ATTEMPT_COOKIE = "trolley_auth_attempt";
export const AUTH_ATTEMPT_TTL_SECONDS = 15 * 60;

export type AuthAttempt = Readonly<{
  email: string;
  displayName: string;
  nextPath: string;
  expiresAt: number;
}>;

const encode = (value: string): string => Buffer.from(value, "utf8").toString("base64url");
const decode = (value: string): string => Buffer.from(value, "base64url").toString("utf8");
const signature = (payload: string, secret: string): string =>
  createHmac("sha256", secret).update(payload).digest("base64url");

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
  input: Readonly<{ email: string; displayName: string; nextPath?: string }>,
  secret: string,
  now = Date.now(),
): string {
  const attempt: AuthAttempt = {
    email: input.email.trim().toLowerCase(),
    displayName: input.displayName.trim(),
    nextPath: safeNextPath(input.nextPath),
    expiresAt: now + AUTH_ATTEMPT_TTL_SECONDS * 1_000,
  };
  const payload = encode(JSON.stringify(attempt));
  return `${payload}.${signature(payload, secret)}`;
}

export function verifyAuthAttempt(token: string | undefined, secret: string, now = Date.now()): AuthAttempt | null {
  if (!token) return null;
  const [payload, supplied, extra] = token.split(".");
  if (!payload || !supplied || extra) return null;
  const expected = signature(payload, secret);
  const a = Buffer.from(supplied);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const parsed = JSON.parse(decode(payload)) as AuthAttempt;
    if (!parsed.email || !parsed.displayName || parsed.expiresAt <= now) return null;
    return { ...parsed, nextPath: safeNextPath(parsed.nextPath) };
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
