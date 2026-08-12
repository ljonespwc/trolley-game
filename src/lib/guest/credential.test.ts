import { describe, expect, it } from "vitest";

import {
  createGuestCredential,
  GUEST_RETENTION_SECONDS,
  verifyGuestCredential,
} from "./credential";

describe("guest credentials", () => {
  const appSessionSecret = "test-app-session-secret-000000000001";

  it("creates a high-entropy signed credential and stores only its hash contract", () => {
    const created = createGuestCredential(appSessionSecret);
    expect(created.credential.startsWith("v1.")).toBe(true);
    expect(created.credential).not.toContain(created.credentialHash);
    expect(created.credentialHash).toMatch(/^[0-9a-f]{64}$/);
    expect(verifyGuestCredential(created.credential, appSessionSecret)).toEqual({
      sessionId: created.sessionId,
      credentialHash: created.credentialHash,
    });
  });

  it("rejects tampering and pins the 30-day retention window", () => {
    const created = createGuestCredential(appSessionSecret);
    expect(verifyGuestCredential(`${created.credential}x`, appSessionSecret)).toBeNull();
    expect(verifyGuestCredential(created.credential, "different-test-secret-000000000000001")).toBeNull();
    expect(GUEST_RETENTION_SECONDS).toBe(2_592_000);
  });
});
