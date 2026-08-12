import { describe, expect, it } from "vitest";

import { createEmailProvider } from "./provider";

const runLiveSmoke = process.env.RUN_LIVE_EMAIL_SMOKE === "1";
const expectedStatus =
  process.env.EMAIL_PROVIDER === "disabled" ? "disabled" : "sent";

describe.skipIf(!runLiveSmoke)("local email provider smoke", () => {
  it("delivers one non-sensitive smoke message to local Mailpit", async () => {
    const result = await createEmailProvider().send({
      to: "reviewer@trolley.local",
      subject: "Trolley local email smoke",
      text: "Local foundation email adapter is available.",
      idempotencyKey: "local-email-smoke",
    });

    expect(result.status).toBe(expectedStatus);
    expect(result.messageId === null).toBe(expectedStatus === "disabled");
  });
});
