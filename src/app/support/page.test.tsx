import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import SupportPage from "./page";

describe("support delivery state", () => {
  it("does not report success when transport is unavailable", async () => {
    const page = await SupportPage({ searchParams: Promise.resolve({ error: "unavailable" }) });
    const html = renderToStaticMarkup(page);

    expect(html).toContain("That didn’t go through. Please try again.");
    expect(html).not.toContain("Thanks—your message is on its way.");
  });
});
