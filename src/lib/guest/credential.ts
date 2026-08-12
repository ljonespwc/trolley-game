import "server-only";

import {
  createHash,
  createHmac,
  randomBytes,
  randomUUID,
  timingSafeEqual,
} from "node:crypto";

import { deriveApplicationKey } from "@/lib/security/keys";

export const GUEST_COOKIE_NAME = "trolley_guest";
export const GUEST_RETENTION_SECONDS = 60 * 60 * 24 * 30;
export const GUEST_CREDENTIAL_VERSION = "v1";

function signature(payload: string, appSessionSecret: string): string {
  return createHmac(
    "sha256",
    deriveApplicationKey(appSessionSecret, "guest-credential-signing-v1"),
  ).update(payload).digest("base64url");
}

export function createGuestCredential(appSessionSecret: string): {
  sessionId: string;
  credential: string;
  credentialHash: string;
} {
  const sessionId = randomUUID();
  const secret = randomBytes(32).toString("base64url");
  const payload = `${GUEST_CREDENTIAL_VERSION}.${sessionId}.${secret}`;
  const credential = `${payload}.${signature(payload, appSessionSecret)}`;
  return { sessionId, credential, credentialHash: hashGuestCredential(credential) };
}

export function verifyGuestCredential(
  credential: string,
  appSessionSecret: string,
): { sessionId: string; credentialHash: string } | null {
  const parts = credential.split(".");
  if (
    parts.length !== 4
    || parts[0] !== GUEST_CREDENTIAL_VERSION
    || !/^[0-9a-f-]{36}$/i.test(parts[1])
    || parts[2].length < 40
  ) return null;
  const payload = `${parts[0]}.${parts[1]}.${parts[2]}`;
  const expected = Buffer.from(signature(payload, appSessionSecret));
  const supplied = Buffer.from(parts[3]);
  if (expected.length !== supplied.length || !timingSafeEqual(expected, supplied)) return null;
  return { sessionId: parts[1], credentialHash: hashGuestCredential(credential) };
}

export function hashGuestCredential(credential: string): string {
  return createHash("sha256").update(credential).digest("hex");
}
