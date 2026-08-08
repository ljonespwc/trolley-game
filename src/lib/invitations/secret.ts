import "server-only";

import { createCipheriv, createDecipheriv, createHmac, createHash, randomBytes } from "node:crypto";

import { getServerEnvironment } from "@/lib/env/config";

function secret(): string { return getServerEnvironment().SUPABASE_SERVICE_ROLE_KEY; }
function key(secretValue: string): Buffer { return createHash("sha256").update(secretValue).digest(); }

export function normalizeEmail(value: string): string { return value.trim().toLowerCase().normalize("NFKC"); }
export function hashEmail(value: string, secretValue = secret()): string {
  return createHmac("sha256", secretValue).update(`email:${normalizeEmail(value)}`).digest("hex");
}
export function createInvitationToken(): string { return randomBytes(32).toString("base64url"); }
export function hashInvitationToken(value: string, secretValue = secret()): string {
  return createHmac("sha256", secretValue).update(`invite:${value}`).digest("hex");
}
export function encryptEmail(value: string, secretValue = secret()): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key(secretValue), iv);
  const encrypted = Buffer.concat([cipher.update(normalizeEmail(value), "utf8"), cipher.final()]);
  return [iv, cipher.getAuthTag(), encrypted].map((part) => part.toString("base64url")).join(".");
}
export function decryptEmail(value: string, secretValue = secret()): string {
  const [ivPart, tagPart, encryptedPart] = value.split(".");
  if (!ivPart || !tagPart || !encryptedPart) throw new Error("Encrypted recipient is invalid.");
  const decipher = createDecipheriv("aes-256-gcm", key(secretValue), Buffer.from(ivPart, "base64url"));
  decipher.setAuthTag(Buffer.from(tagPart, "base64url"));
  return Buffer.concat([decipher.update(Buffer.from(encryptedPart, "base64url")), decipher.final()]).toString("utf8");
}
