import { createHmac, randomBytes } from "node:crypto";
import { describe, expect, it } from "vitest";

import { verifyResendWebhook } from "./webhook";

describe("Resend webhook verification", () => {
  it("verifies the unchanged raw body and returns the delivery event", () => {
    const fixture = signedFixture();
    expect(verifyResendWebhook(fixture.payload, fixture.headers, fixture.secret)).toMatchObject({
      type: "email.delivered",
      data: { email_id: "resend-message-1" },
    });
  });

  it("rejects a changed body or invalid signature", () => {
    const fixture = signedFixture();
    expect(() => verifyResendWebhook(`${fixture.payload} `, fixture.headers, fixture.secret)).toThrow();
    expect(() => verifyResendWebhook(fixture.payload, { ...fixture.headers, signature: "v1,invalid" }, fixture.secret)).toThrow();
  });

  it("rejects a correctly signed event outside the replay window", () => {
    const fixture = signedFixture(Date.now() - 10 * 60 * 1000);
    expect(() => verifyResendWebhook(fixture.payload, fixture.headers, fixture.secret)).toThrow();
  });
});

function signedFixture(now = Date.now()) {
  const key = randomBytes(32);
  const secret = `whsec_${key.toString("base64")}`;
  const id = "webhook-fixture-1";
  const timestamp = Math.floor(now / 1000).toString();
  const payload = JSON.stringify({
    type: "email.delivered",
    created_at: new Date().toISOString(),
    data: {
      created_at: new Date().toISOString(),
      email_id: "resend-message-1",
      message_id: "smtp-message-1",
      from: "Trolley <trolley@example.com>",
      to: ["player@example.com"],
      subject: "Your Trolley invitation",
    },
  });
  const signature = createHmac("sha256", key).update(`${id}.${timestamp}.${payload}`).digest("base64");
  return { payload, secret, headers: { id, timestamp, signature: `v1,${signature}` } };
}
