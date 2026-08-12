import { describe, expect, it } from "vitest";

import { createEmailProvider, DisabledEmailProvider } from "./provider";

describe("email provider boundary", () => {
  it("supports an explicit disabled state without pretending to send", async () => {
    await expect(new DisabledEmailProvider().send()).resolves.toEqual({
      status: "disabled",
      messageId: null,
    });
  });

  it("selects the disabled adapter from typed environment", () => {
    expect(
      createEmailProvider({
        APP_BASE_URL: "http://localhost:3000",
        NEXT_PUBLIC_SUPABASE_URL: "http://127.0.0.1:54321",
        NEXT_PUBLIC_SUPABASE_ANON_KEY: "anon",
        SUPABASE_SERVICE_ROLE_KEY: "service",
        APP_SESSION_SECRET: "test-app-session-secret-000000000001",
        INVITE_TOKEN_PEPPER: "test-invite-token-pepper-0000000002",
        RECIPIENT_EMAIL_SECRET: "test-recipient-email-secret-00000003",
        RATE_LIMIT_PEPPER: "test-rate-limit-pepper-000000000004",
        EMAIL_PROVIDER: "disabled",
        EMAIL_FROM: "trolley@localhost",
        SUPPORT_EMAIL: "support@example.com",
        LOCAL_SMTP_HOST: "127.0.0.1",
        LOCAL_SMTP_PORT: 54325,
      }),
    ).toBeInstanceOf(DisabledEmailProvider);
  });
});
