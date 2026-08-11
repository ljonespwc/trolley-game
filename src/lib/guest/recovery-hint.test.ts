import { describe, expect, it } from "vitest";

import { classifyGuestCredentialHint } from "./recovery-hint";

describe("guest credential recovery hint", () => {
  it("recognizes claimed and account-profile guest shells as returning players", () => {
    expect(classifyGuestCredentialHint({ claimedByUserId: "user-1", expiresAt: "2026-09-01T00:00:00Z" }, false, 0)).toBe("returning_account");
    expect(classifyGuestCredentialHint({ claimedByUserId: null, expiresAt: "2026-09-01T00:00:00Z" }, true, 0)).toBe("returning_account");
  });

  it("keeps a current anonymous game distinct from an inactive guest shell", () => {
    const now = Date.parse("2026-08-10T00:00:00Z");
    expect(classifyGuestCredentialHint({ claimedByUserId: null, expiresAt: "2026-09-01T00:00:00Z" }, false, now)).toBe("active_guest");
    expect(classifyGuestCredentialHint({ claimedByUserId: null, expiresAt: "2026-08-01T00:00:00Z" }, false, now)).toBe("inactive");
  });
});
