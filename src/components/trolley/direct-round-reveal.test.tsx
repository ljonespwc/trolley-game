import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import { CONTENT_CATALOG } from "@/content/catalog";

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn() }) }));

import { DirectRoundReveal } from "./direct-round-reveal";

const dilemma = CONTENT_CATALOG.questionSets[0].dilemmas[0];

describe("direct progressive reveal", () => {
  it("renders the committed choice, sealed prediction, confidence, correctness, odds fact, and running denominator", () => {
    const html = renderToStaticMarkup(
      <DirectRoundReveal
        aiConfidence="high"
        aiCorrect
        aiPrediction="B"
        chosenOption="B"
        current={5}
        dilemma={dilemma}
        oddsFact="against_crowd_right"
        presentationId="00000000-0000-4000-8000-000000000001"
        runningAiCorrect={3}
        runningAiEligible={5}
      />,
    );
    expect(html).toContain(`You chose ${dilemma.options.B.shortLabel}.`);
    expect(html).toContain(`The AI was high confidence: ${dilemma.options.B.shortLabel}.`);
    expect(html).toContain("The AI was right.");
    expect(html).toContain("The AI went against the crowd—and got you right.");
    expect(html).toContain("AI knows 3 of your 5 eligible choices so far.");
    expect(html).toContain("Next dilemma");
  });

  it("uses the exact honest unavailable state without an invented score", () => {
    const html = renderToStaticMarkup(
      <DirectRoundReveal
        aiConfidence={null}
        aiCorrect={null}
        aiPrediction={null}
        chosenOption="A"
        current={10}
        dilemma={dilemma}
        oddsFact={null}
        presentationId="00000000-0000-4000-8000-000000000001"
        runningAiCorrect={0}
        runningAiEligible={0}
      />,
    );
    expect(html).toContain("The AI couldn’t lock a prediction for this round.");
    expect(html).toContain("No eligible AI predictions so far.");
    expect(html).toContain("See my results");
    expect(html).not.toMatch(/\d+ of your \d+ eligible/);
  });
});
