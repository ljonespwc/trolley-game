import "server-only";

import { createHmac } from "node:crypto";

export type ApplicationKeyPurpose =
  | "auth-attempt-signing-v1"
  | "guest-credential-signing-v1"
  | "invitation-token-hashing-v1"
  | "rate-limit-pseudonymization-v1"
  | "recipient-email-encryption-v1"
  | "recipient-email-hashing-v1";

export function deriveApplicationKey(secret: string, purpose: ApplicationKeyPurpose): Buffer {
  if (secret.length < 32) throw new Error("Application secrets must contain at least 32 characters.");
  return createHmac("sha256", secret)
    .update(`trolley-application-key:${purpose}`)
    .digest();
}
