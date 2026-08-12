import "server-only";

import { createCipheriv, createDecipheriv, createHmac, randomBytes } from "node:crypto";

import { getServerEnvironment } from "@/lib/env/config";
import { deriveApplicationKey } from "@/lib/security/keys";

const RECIPIENT_EMAIL_FORMAT_VERSION = "v1";
const RECIPIENT_EMAIL_AAD = Buffer.from("trolley-recipient-email:v1", "utf8");

function invitationTokenSecret(): string { return getServerEnvironment().INVITE_TOKEN_PEPPER; }
function recipientEmailSecret(): string { return getServerEnvironment().RECIPIENT_EMAIL_SECRET; }

export function normalizeEmail(value: string): string { return value.trim().toLowerCase().normalize("NFKC"); }
export function hashEmail(value: string, secretValue = recipientEmailSecret()): string {
  return createHmac("sha256", deriveApplicationKey(secretValue, "recipient-email-hashing-v1"))
    .update(normalizeEmail(value))
    .digest("hex");
}
export function createInvitationToken(): string { return randomBytes(32).toString("base64url"); }
export function hashInvitationToken(value: string, secretValue = invitationTokenSecret()): string {
  return createHmac("sha256", deriveApplicationKey(secretValue, "invitation-token-hashing-v1"))
    .update(value)
    .digest("hex");
}
export function encryptEmail(value: string, secretValue = recipientEmailSecret()): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv(
    "aes-256-gcm",
    deriveApplicationKey(secretValue, "recipient-email-encryption-v1"),
    iv,
  );
  cipher.setAAD(RECIPIENT_EMAIL_AAD);
  const encrypted = Buffer.concat([cipher.update(normalizeEmail(value), "utf8"), cipher.final()]);
  return [RECIPIENT_EMAIL_FORMAT_VERSION, iv, cipher.getAuthTag(), encrypted]
    .map((part) => typeof part === "string" ? part : part.toString("base64url"))
    .join(".");
}
export function decryptEmail(value: string, secretValue = recipientEmailSecret()): string {
  const [version, ivPart, tagPart, encryptedPart, extra] = value.split(".");
  if (version !== RECIPIENT_EMAIL_FORMAT_VERSION || !ivPart || !tagPart || !encryptedPart || extra) {
    throw new Error("Encrypted recipient is invalid.");
  }
  const decipher = createDecipheriv(
    "aes-256-gcm",
    deriveApplicationKey(secretValue, "recipient-email-encryption-v1"),
    Buffer.from(ivPart, "base64url"),
  );
  decipher.setAAD(RECIPIENT_EMAIL_AAD);
  decipher.setAuthTag(Buffer.from(tagPart, "base64url"));
  return Buffer.concat([decipher.update(Buffer.from(encryptedPart, "base64url")), decipher.final()]).toString("utf8");
}
