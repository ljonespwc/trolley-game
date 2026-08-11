import { describe, expect, it } from "vitest";

import { buildSupportEmail, parseSupportRequest, supportReasons } from "./support-request";

describe("support requests", () => {
  it("accepts each fixed support reason with an optional message", () => {
    for (const reason of supportReasons) {
      expect(parseSupportRequest({ reason, details: "" })).toEqual({ reason, details: "" });
    }
  });

  it("trims the optional message and rejects oversized text", () => {
    expect(parseSupportRequest({ reason: "gameplay", details: "  Something broke.  " })).toEqual({
      reason: "gameplay",
      details: "Something broke.",
    });
    expect(() => parseSupportRequest({ reason: "gameplay", details: "x".repeat(2_001) })).toThrow();
  });

  it("builds a readable message without gameplay or invitation data", () => {
    expect(
      buildSupportEmail({
        request: { reason: "results", details: "My comparison did not open." },
        reporterEmail: "player@example.com",
        submittedAt: new Date("2026-08-11T19:00:00.000Z"),
      }),
    ).toEqual({
      subject: "Trolley support: Results or comparisons",
      text: [
        "New Trolley support request",
        "",
        "Reason: Results or comparisons",
        "From: player@example.com",
        "Submitted: 2026-08-11T19:00:00.000Z",
        "",
        "Message:",
        "My comparison did not open.",
      ].join("\n"),
    });
  });
});
