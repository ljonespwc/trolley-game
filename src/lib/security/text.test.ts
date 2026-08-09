import { describe, expect, it } from "vitest";

import { normalizeVisibleText } from "./text";

describe("user-visible text normalization", () => {
  it("normalizes compatibility characters, removes controls, and collapses whitespace", () => {
    expect(normalizeVisibleText("  Ａlex\u202e\n  Player  ", 40)).toBe("Alex Player");
  });

  it("enforces the canonical maximum after normalization", () => {
    expect(normalizeVisibleText("x".repeat(80), 40)).toHaveLength(40);
  });
});
