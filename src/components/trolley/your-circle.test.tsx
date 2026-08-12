import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { CONTENT_CATALOG } from "@/content/catalog";

import { YourCircle } from "./your-circle";

describe("Your Friends email delivery states", () => {
  it("shows failed invitation and reminder delivery truthfully with the available retry", () => {
    const html = renderToStaticMarkup(<YourCircle
      dashboard={{
        set: CONTENT_CATALOG.questionSets[0],
        circleId: "circle-1",
        invitations: [{
          id: "invitation-1",
          channel: "email",
          state: "created",
          createdAt: "2026-08-01T00:00:00.000Z",
          expiresAt: "2026-09-01T00:00:00.000Z",
          acceptedUserId: null,
          acceptedName: null,
          recipientEmail: "friend@example.com",
          membershipStatus: null,
          emailStatus: "failed",
          shareAction: null,
          reminderEligible: false,
        }],
      }}
      flash="reminder-error"
    />);

    expect(html).toContain("The reminder could not be sent. You can try again.");
    expect(html).toContain("Not sent");
    expect(html).toContain("The email could not be sent. You can retry it below.");
    expect(html).toContain("Retry email");
    expect(html).not.toContain("Invitation sent.");
  });
});
