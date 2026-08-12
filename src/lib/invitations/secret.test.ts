import { describe, expect, it } from "vitest";

import { createInvitationToken, decryptEmail, encryptEmail, hashEmail, hashInvitationToken } from "./secret";

describe("invitation secrets", () => {
  const secret = "test-only-secret-with-enough-entropy";
  it("creates high-entropy non-repeating bearer tokens and one-way hashes", () => {
    const a = createInvitationToken(); const b = createInvitationToken();
    expect(a).toHaveLength(43); expect(b).not.toBe(a);
    expect(hashInvitationToken(a, secret)).toMatch(/^[a-f0-9]{64}$/);
    expect(hashInvitationToken(a, secret)).not.toContain(a);
  });
  it("normalizes hashes and encrypts recipient email at rest", () => {
    expect(hashEmail(" Person@Example.COM ", secret)).toBe(hashEmail("person@example.com", secret));
    const encrypted = encryptEmail("Person@example.com", secret);
    expect(encrypted.startsWith("v1.")).toBe(true);
    expect(encrypted).not.toContain("Person");
    expect(decryptEmail(encrypted, secret)).toBe("person@example.com");
  });
  it("domain-separates token, email-hash, and email-encryption keys", () => {
    expect(hashInvitationToken("person@example.com", secret)).not.toBe(hashEmail("person@example.com", secret));
    expect(() => decryptEmail(encryptEmail("person@example.com", secret), `${secret}-different`)).toThrow();
  });
});
