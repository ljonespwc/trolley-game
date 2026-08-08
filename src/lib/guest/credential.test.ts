import { describe, expect, it } from "vitest";

import {
  createGuestCredential,
  GUEST_RETENTION_SECONDS,
  verifyGuestCredential,
} from "./credential";

describe("guest credentials", () => {
  it("creates a high-entropy signed credential and stores only its hash contract", () => {
    const created = createGuestCredential("local-service-role-test-key");
    expect(created.credential).not.toContain(created.credentialHash);
    expect(created.credentialHash).toMatch(/^[0-9a-f]{64}$/);
    expect(verifyGuestCredential(created.credential, "local-service-role-test-key")).toEqual({
      sessionId: created.sessionId,
      credentialHash: created.credentialHash,
    });
  });

  it("rejects tampering and pins the 30-day retention window", () => {
    const created = createGuestCredential("local-service-role-test-key");
    expect(verifyGuestCredential(`${created.credential}x`, "local-service-role-test-key")).toBeNull();
    expect(verifyGuestCredential(created.credential, "different-key")).toBeNull();
    expect(GUEST_RETENTION_SECONDS).toBe(2_592_000);
  });
});
