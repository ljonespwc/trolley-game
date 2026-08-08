import { describe, expect, it } from "vitest";

import { isSameOrigin } from "./csrf";

describe("same-origin mutation guard", () => {
  it("accepts the exact request host", () => {
    expect(isSameOrigin("http://localhost:3000", "localhost:3000")).toBe(true);
  });

  it("rejects cross-origin, port, and malformed values", () => {
    expect(isSameOrigin("https://evil.example", "localhost:3000")).toBe(false);
    expect(isSameOrigin("http://localhost:3001", "localhost:3000")).toBe(false);
    expect(isSameOrigin("not-a-url", "localhost:3000")).toBe(false);
  });
});
