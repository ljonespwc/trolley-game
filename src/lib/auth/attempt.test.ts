import { describe, expect, it } from "vitest";

import { createAuthAttempt, maskEmail, safeNextPath, signInHref, verifyAuthAttempt } from "./attempt";

const secret = "test-auth-attempt-secret-000000000001";

describe("server-held passwordless attempt", () => {
  it("normalizes and verifies a signed short-lived attempt", () => {
    const token = createAuthAttempt({ email: " USER@Example.COM ", displayName: " Lance ", nextPath: "/results?from=save" }, secret, 1_000);
    expect(token.startsWith("v1.")).toBe(true);
    expect(verifyAuthAttempt(token, secret, 2_000)).toEqual({
      email: "user@example.com", displayName: "Lance", mode: "standard", nextPath: "/results?from=save", expiresAt: 901_000,
    });
  });

  it("supports an email-only returning-player recovery attempt", () => {
    const token = createAuthAttempt({ email: " USER@Example.COM ", mode: "recovery", nextPath: "/circles" }, secret, 1_000);
    expect(verifyAuthAttempt(token, secret, 2_000)).toEqual({
      email: "user@example.com", displayName: null, mode: "recovery", nextPath: "/circles", expiresAt: 901_000,
    });
  });

  it("rejects tampering, expiry, and external redirects", () => {
    const token = createAuthAttempt({ email: "user@example.com", displayName: "Lance", nextPath: "https://evil.test" }, secret, 1_000);
    expect(verifyAuthAttempt(`${token}x`, secret, 2_000)).toBeNull();
    expect(verifyAuthAttempt(token, secret, 902_000)).toBeNull();
    expect(safeNextPath("//evil.test/path")).toBe("/results");
    expect(safeNextPath("/play/high-stakes-v1")).toBe("/play/high-stakes-v1");
  });

  it("preserves a safe destination in the sign-in URL", () => {
    expect(signInHref("/invite/new/high-stakes-v1")).toBe("/sign-in?next=%2Finvite%2Fnew%2Fhigh-stakes-v1");
    expect(signInHref("https://evil.test/path")).toBe("/sign-in?next=%2Fresults");
  });

  it("masks email without returning the complete address", () => {
    expect(maskEmail("lance@example.com")).toBe("l****@e***.com");
    expect(maskEmail("lance@example.com")).not.toContain("example");
  });
});
