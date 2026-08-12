import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import { CONTENT_CATALOG } from "@/content/catalog";

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn() }) }));

import { DirectRoundReveal } from "./direct-round-reveal";

const dilemma = CONTENT_CATALOG.questionSets[0].dilemmas[0];

describe("direct progressive reveal", () => {
  it("renders the committed choice, sealed prediction, correctness, and matching player comparison", () => {
    const html = renderToStaticMarkup(
      <DirectRoundReveal
        aiConfidence="high"
        aiCorrect
        aiPrediction="B"
        chosenOption="B"
        current={5}
        dilemma={dilemma}
        modeTitle="High Stakes"
        playerComparison={{ optionACount: 67, optionBCount: 53, eligibleCount: 120 }}
        presentationId="00000000-0000-4000-8000-000000000001"
        runId="00000000-0000-4000-8000-000000000002"
      />,
    );
    expect(html).toContain("You chose");
    expect(html).toContain(dilemma.options.B.shortLabel);
    expect(html).toContain(dilemma.options.B.fullLabel);
    expect(html).not.toContain("data-asset-kind");
    expect(html).toContain('data-ai-result="right"');
    expect(html).toContain("The AI was high confidence.");
    expect(html).toContain("The AI was right.");
    expect(html).toContain("44%");
    expect(html).toContain("chose as you did");
    expect(html).toContain("(120 responses)");
    expect(html).not.toContain("The AI played the odds.");
    expect(html).not.toContain("The AI went against the crowd");
    expect(html).not.toContain("eligible choices so far");
    expect(html).not.toContain("Choice locked");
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
        modeTitle="High Stakes"
        playerComparison={null}
        presentationId="00000000-0000-4000-8000-000000000001"
        runId="00000000-0000-4000-8000-000000000002"
      />,
    );
    expect(html).toContain("The AI couldn’t lock a prediction for this round.");
    expect(html).toContain("Not enough answers yet");
    expect(html).toContain("Player comparisons appear after 20 people finish this set.");
    expect(html).toContain("See my results");
    expect(html).not.toContain("eligible choices so far");
  });
});
