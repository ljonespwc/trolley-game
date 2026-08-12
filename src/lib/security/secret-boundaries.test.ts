import { describe, expect, it } from "vitest";

import { createAuthAttempt, verifyAuthAttempt } from "@/lib/auth/attempt";
import { parseServerEnvironment } from "@/lib/env/config";
import { createGuestCredential, verifyGuestCredential } from "@/lib/guest/credential";
import { decryptEmail, encryptEmail, hashEmail, hashInvitationToken } from "@/lib/invitations/secret";
import { hashRateLimitSubject } from "@/lib/security/rate-limit";

const environment = {
  APP_BASE_URL: "http://localhost:3000",
  NEXT_PUBLIC_SUPABASE_URL: "http://127.0.0.1:54321",
  NEXT_PUBLIC_SUPABASE_ANON_KEY: "test-anon-key",
  SUPABASE_SERVICE_ROLE_KEY: "test-service-role-key-one",
  APP_SESSION_SECRET: "test-app-session-secret-000000000001",
  INVITE_TOKEN_PEPPER: "test-invite-token-pepper-0000000002",
  RECIPIENT_EMAIL_SECRET: "test-recipient-email-secret-00000003",
  RATE_LIMIT_PEPPER: "test-rate-limit-pepper-000000000004",
  EMAIL_PROVIDER: "disabled",
  EMAIL_FROM: "trolley@localhost",
  SUPPORT_EMAIL: "support@example.com",
} as const;

describe("dedicated application secret boundaries", () => {
  it("survives a Supabase service-role rotation", () => {
    const before = parseServerEnvironment(environment);
    const after = parseServerEnvironment({
      ...environment,
      SUPABASE_SERVICE_ROLE_KEY: "test-service-role-key-two",
    });

    const authAttempt = createAuthAttempt({
      email: "player@example.com",
      displayName: "Player",
      nextPath: "/results",
    }, before.APP_SESSION_SECRET, 1_000);
    expect(verifyAuthAttempt(authAttempt, after.APP_SESSION_SECRET, 2_000)?.email)
      .toBe("player@example.com");

    const guest = createGuestCredential(before.APP_SESSION_SECRET);
    expect(verifyGuestCredential(guest.credential, after.APP_SESSION_SECRET)?.sessionId)
      .toBe(guest.sessionId);

    const invitationToken = "synthetic-invitation-token";
    expect(hashInvitationToken(invitationToken, before.INVITE_TOKEN_PEPPER))
      .toBe(hashInvitationToken(invitationToken, after.INVITE_TOKEN_PEPPER));
    expect(hashEmail("player@example.com", before.RECIPIENT_EMAIL_SECRET))
      .toBe(hashEmail("player@example.com", after.RECIPIENT_EMAIL_SECRET));

    const encryptedEmail = encryptEmail("player@example.com", before.RECIPIENT_EMAIL_SECRET);
    expect(decryptEmail(encryptedEmail, after.RECIPIENT_EMAIL_SECRET)).toBe("player@example.com");
    expect(hashRateLimitSubject("synthetic-subject", before.RATE_LIMIT_PEPPER))
      .toBe(hashRateLimitSubject("synthetic-subject", after.RATE_LIMIT_PEPPER));
  });
});
