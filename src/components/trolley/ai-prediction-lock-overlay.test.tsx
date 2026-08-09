import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { AiPredictionLockOverlay } from "./ai-prediction-lock-overlay";

describe("AI prediction lock overlay", () => {
  it("names and scopes the first prediction checkpoint", () => {
    const html = renderToStaticMarkup(<AiPredictionLockOverlay checkpoint="A" state="locking" />);

    expect(html).toContain("AI is locking in its predictions");
    expect(html).toContain("Questions 1–5");
    expect(html).toContain("Sealing its first five answers before your first dilemma.");
    expect(html).toContain('role="status"');
  });

  it("shows the final checkpoint and the honest unavailable state", () => {
    const html = renderToStaticMarkup(<AiPredictionLockOverlay checkpoint="B" state="unavailable" />);

    expect(html).toContain("AI predictions unavailable");
    expect(html).toContain("Questions 6–10");
    expect(html).toContain("continue without AI scoring");
  });
});
