import { describe, expect, it } from "vitest";

import { parsePublicEnvironment, parseServerEnvironment } from "./config";

const validEnvironment = {
  APP_BASE_URL: "http://localhost:3000",
  NEXT_PUBLIC_SUPABASE_URL: "http://127.0.0.1:54321",
  NEXT_PUBLIC_SUPABASE_ANON_KEY: "test-anon-key",
  SUPABASE_SERVICE_ROLE_KEY: "test-service-key",
  APP_SESSION_SECRET: "test-app-session-secret-000000000001",
  INVITE_TOKEN_PEPPER: "test-invite-token-pepper-0000000002",
  RECIPIENT_EMAIL_SECRET: "test-recipient-email-secret-00000003",
  RATE_LIMIT_PEPPER: "test-rate-limit-pepper-000000000004",
  EMAIL_PROVIDER: "local",
  EMAIL_FROM: "trolley@localhost",
  SUPPORT_EMAIL: "support@example.com",
  EMAIL_RECIPIENT_ALLOWLIST: "",
};

describe("environment boundaries", () => {
  it("exposes only explicitly public configuration", () => {
    expect(parsePublicEnvironment(validEnvironment)).toEqual({
      APP_BASE_URL: "http://localhost:3000",
      NEXT_PUBLIC_SUPABASE_URL: "http://127.0.0.1:54321",
      NEXT_PUBLIC_SUPABASE_ANON_KEY: "test-anon-key",
    });
  });

  it("requires the local server boundary and supplies SMTP defaults", () => {
    expect(parseServerEnvironment(validEnvironment)).toMatchObject({
      SUPABASE_SERVICE_ROLE_KEY: "test-service-key",
      APP_SESSION_SECRET: "test-app-session-secret-000000000001",
      INVITE_TOKEN_PEPPER: "test-invite-token-pepper-0000000002",
      RECIPIENT_EMAIL_SECRET: "test-recipient-email-secret-00000003",
      RATE_LIMIT_PEPPER: "test-rate-limit-pepper-000000000004",
      EMAIL_PROVIDER: "local",
      SUPPORT_EMAIL: "support@example.com",
      LOCAL_SMTP_HOST: "127.0.0.1",
      LOCAL_SMTP_PORT: 54325,
    });
  });

  it("requires independent application secrets", () => {
    expect(() => parseServerEnvironment({
      ...validEnvironment,
      RATE_LIMIT_PEPPER: validEnvironment.SUPABASE_SERVICE_ROLE_KEY,
    })).toThrow(/RATE_LIMIT_PEPPER/);
    expect(() => parseServerEnvironment({
      ...validEnvironment,
      APP_SESSION_SECRET: "too-short",
    })).toThrow(/APP_SESSION_SECRET/);
  });

  it("fails closed when a required server value is missing", () => {
    expect(() =>
      parseServerEnvironment({
        ...validEnvironment,
        SUPABASE_SERVICE_ROLE_KEY: "",
      }),
    ).toThrow(/SUPABASE_SERVICE_ROLE_KEY/);
  });

  it("keeps the support recipient out of public configuration", () => {
    expect(parsePublicEnvironment(validEnvironment)).not.toHaveProperty("SUPPORT_EMAIL");
    expect(() => parseServerEnvironment({ ...validEnvironment, SUPPORT_EMAIL: "not-an-email" })).toThrow(/SUPPORT_EMAIL/);
  });

  it("prevents hosted Mailpit fallback and requires safe Resend configuration", () => {
    expect(() => parseServerEnvironment({ ...validEnvironment, VERCEL_ENV: "production" })).toThrow(/local SMTP/i);
    expect(() => parseServerEnvironment({ ...validEnvironment, EMAIL_PROVIDER: "resend" })).toThrow(/RESEND_API_KEY/);
    expect(() => parseServerEnvironment({
      ...validEnvironment,
      EMAIL_PROVIDER: "resend",
      RESEND_API_KEY: "synthetic-resend-key",
      RESEND_WEBHOOK_SECRET: "synthetic-webhook-secret",
      VERCEL_ENV: "preview",
    })).toThrow(/EMAIL_RECIPIENT_ALLOWLIST/);
    expect(parseServerEnvironment({
      ...validEnvironment,
      EMAIL_PROVIDER: "resend",
      RESEND_API_KEY: "synthetic-resend-key",
      RESEND_WEBHOOK_SECRET: "synthetic-webhook-secret",
      EMAIL_RECIPIENT_ALLOWLIST: "reviewer@example.com",
      VERCEL_ENV: "preview",
    }).EMAIL_PROVIDER).toBe("resend");
  });
});
