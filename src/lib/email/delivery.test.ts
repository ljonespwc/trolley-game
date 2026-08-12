import type { SupabaseClient } from "@supabase/supabase-js";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { EmailMessage, EmailProvider } from "./provider";
import { deliverReservedEmail } from "./delivery";

const message = {
  to: "player@example.com",
  subject: "Your Trolley invitation",
  text: "Play Trolley.",
};

beforeEach(() => {
  vi.stubEnv("APP_BASE_URL", "http://localhost:3000");
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "http://127.0.0.1:54321");
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "anon");
  vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "service-role-key");
  vi.stubEnv("APP_SESSION_SECRET", "test-app-session-secret-000000000001");
  vi.stubEnv("INVITE_TOKEN_PEPPER", "test-invite-token-pepper-0000000002");
  vi.stubEnv("RECIPIENT_EMAIL_SECRET", "test-recipient-email-secret-00000003");
  vi.stubEnv("RATE_LIMIT_PEPPER", "test-rate-limit-pepper-000000000004");
  vi.stubEnv("EMAIL_PROVIDER", "disabled");
  vi.stubEnv("EMAIL_FROM", "trolley@localhost");
  vi.stubEnv("SUPPORT_EMAIL", "support@example.com");
});

afterEach(() => vi.unstubAllEnvs());

function clientWithReservation() {
  const rpc = vi.fn()
    .mockResolvedValueOnce({
      data: [{
        email_event_id: "email-event-1",
        delivery_attempt: 1,
        idempotency_key: "trolley/invitation/example/1",
      }],
      error: null,
    })
    .mockResolvedValueOnce({ data: null, error: null });
  return { client: { rpc } as unknown as SupabaseClient, rpc };
}

describe("reserved email delivery", () => {
  it("retries a transport exception once with the identical provider idempotency key", async () => {
    const { client, rpc } = clientWithReservation();
    const sends: EmailMessage[] = [];
    const provider: EmailProvider = {
      send: vi.fn(async (providerMessage) => {
        sends.push(providerMessage);
        if (sends.length === 1) throw new Error("connection reset");
        return { status: "sent" as const, messageId: "resend-message-1" };
      }),
    };

    await expect(deliverReservedEmail(client, "email-event-1", message, provider)).resolves.toEqual({
      status: "sent",
      messageId: "resend-message-1",
    });
    expect(sends).toHaveLength(2);
    expect(sends[0]).toEqual(sends[1]);
    expect(sends[0].idempotencyKey).toBe("trolley/invitation/example/1");
    expect(rpc).toHaveBeenLastCalledWith("complete_email_delivery", expect.objectContaining({
      p_status: "sent",
      p_provider_message_id: "resend-message-1",
    }));
  });

  it("records a truthful failure after the bounded same-key retry also throws", async () => {
    const { client, rpc } = clientWithReservation();
    const provider: EmailProvider = { send: vi.fn(async () => { throw new Error("offline"); }) };

    await expect(deliverReservedEmail(client, "email-event-1", message, provider)).resolves.toEqual({
      status: "failed",
      messageId: null,
    });
    expect(provider.send).toHaveBeenCalledTimes(2);
    expect(rpc).toHaveBeenLastCalledWith("complete_email_delivery", expect.objectContaining({
      p_status: "failed",
      p_provider_message_id: null,
    }));
  });
});
