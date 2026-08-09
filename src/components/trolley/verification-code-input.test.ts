import { describe, expect, it } from "vitest";

import { distributeVerificationDigits } from "./verification-code-input";

describe("verification code digit distribution", () => {
  it("fills all six positions when a formatted code is pasted into the first box", () => {
    expect(distributeVerificationDigits([], 0, "12 34-56")).toEqual(["1", "2", "3", "4", "5", "6"]);
  });

  it("fills from the selected position without overflowing the six-digit code", () => {
    expect(distributeVerificationDigits(["1", "2", "", "", "", ""], 2, "345678")).toEqual(["1", "2", "3", "4", "5", "6"]);
  });
});
