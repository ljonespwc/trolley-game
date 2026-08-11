import { describe, expect, it } from "vitest";

import { parsePublicEnvironment, parseServerEnvironment } from "./config";

const validEnvironment = {
  APP_BASE_URL: "http://localhost:3000",
  NEXT_PUBLIC_SUPABASE_URL: "http://127.0.0.1:54321",
  NEXT_PUBLIC_SUPABASE_ANON_KEY: "test-anon-key",
  SUPABASE_SERVICE_ROLE_KEY: "test-service-key",
  EMAIL_PROVIDER: "local",
  EMAIL_FROM: "trolley@localhost",
  SUPPORT_EMAIL: "support@example.com",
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
      EMAIL_PROVIDER: "local",
      SUPPORT_EMAIL: "support@example.com",
      LOCAL_SMTP_HOST: "127.0.0.1",
      LOCAL_SMTP_PORT: 54325,
    });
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
});
