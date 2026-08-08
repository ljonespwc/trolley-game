import "server-only";

import {
  createHash,
  createHmac,
  randomBytes,
  randomUUID,
  timingSafeEqual,
} from "node:crypto";

export const GUEST_COOKIE_NAME = "trolley_guest";
export const GUEST_RETENTION_SECONDS = 60 * 60 * 24 * 30;

function signingKey(serviceRoleKey: string): Buffer {
  return createHash("sha256")
    .update("trolley-guest-cookie-v1\0")
    .update(serviceRoleKey)
    .digest();
}

function signature(payload: string, serviceRoleKey: string): string {
  return createHmac("sha256", signingKey(serviceRoleKey)).update(payload).digest("base64url");
}

export function createGuestCredential(serviceRoleKey: string): {
  sessionId: string;
  credential: string;
  credentialHash: string;
} {
  const sessionId = randomUUID();
  const secret = randomBytes(32).toString("base64url");
  const payload = `${sessionId}.${secret}`;
  const credential = `${payload}.${signature(payload, serviceRoleKey)}`;
  return { sessionId, credential, credentialHash: hashGuestCredential(credential) };
}

export function verifyGuestCredential(
  credential: string,
  serviceRoleKey: string,
): { sessionId: string; credentialHash: string } | null {
  const parts = credential.split(".");
  if (parts.length !== 3 || !/^[0-9a-f-]{36}$/i.test(parts[0]) || parts[1].length < 40) return null;
  const payload = `${parts[0]}.${parts[1]}`;
  const expected = Buffer.from(signature(payload, serviceRoleKey));
  const supplied = Buffer.from(parts[2]);
  if (expected.length !== supplied.length || !timingSafeEqual(expected, supplied)) return null;
  return { sessionId: parts[0], credentialHash: hashGuestCredential(credential) };
}

export function hashGuestCredential(credential: string): string {
  return createHash("sha256").update(credential).digest("hex");
}
