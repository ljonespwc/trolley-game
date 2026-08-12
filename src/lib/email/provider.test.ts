import { describe, expect, it } from "vitest";

import { createEmailProvider, DisabledEmailProvider, ResendEmailProvider } from "./provider";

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
        EMAIL_RECIPIENT_ALLOWLIST: "",
      }),
    ).toBeInstanceOf(DisabledEmailProvider);
  });

  it("passes a deterministic idempotency key to Resend", async () => {
    const sends: Array<{ options: { idempotencyKey: string } }> = [];
    const provider = new ResendEmailProvider(
      "synthetic-key",
      "Trolley <trolley@example.com>",
      "player@example.com",
      { emails: { send: async (_message, options) => {
        sends.push({ options });
        return { data: { id: "resend-message-1" }, error: null };
      } } },
    );
    await expect(provider.send({
      to: "player@example.com",
      subject: "Your Trolley invitation",
      text: "Play Trolley.",
      idempotencyKey: "trolley/invitation/example/1",
    })).resolves.toEqual({ status: "sent", messageId: "resend-message-1" });
    expect(sends).toEqual([{ options: { idempotencyKey: "trolley/invitation/example/1" } }]);
  });

  it("fails closed before Resend when a preview recipient is not allowlisted", async () => {
    let calls = 0;
    const provider = new ResendEmailProvider(
      "synthetic-key",
      "Trolley <trolley@example.com>",
      "reviewer@example.com",
      { emails: { send: async () => {
        calls += 1;
        return { data: { id: "unexpected" }, error: null };
      } } },
    );
    await expect(provider.send({
      to: "someone-else@example.com",
      subject: "Your Trolley invitation",
      text: "Play Trolley.",
      idempotencyKey: "trolley/invitation/example/1",
    })).resolves.toEqual({ status: "failed", messageId: null });
    expect(calls).toBe(0);
  });
});
