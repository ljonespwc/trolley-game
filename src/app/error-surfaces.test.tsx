import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import ErrorPage from "./error";
import NotFound from "./not-found";

describe("Trolley-owned error surfaces", () => {
  it("renders a branded not-found recovery path", () => {
    const html = renderToStaticMarkup(<NotFound />);

    expect(html).toContain("Trolley Game");
    expect(html).toContain("This page isn’t here.");
    expect(html).toContain('href="/"');
    expect(html).toContain('href="/support"');
  });

  it("renders a safe retry without exposing the internal error", () => {
    const html = renderToStaticMarkup(<ErrorPage
      error={new Error("database password and provider response")}
      retry={() => undefined}
    />);

    expect(html).toContain("Your progress should still be here.");
    expect(html).toContain("Try again");
    expect(html).not.toContain("database password");
    expect(html).not.toContain("provider response");
  });
});
