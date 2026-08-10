import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import { CONTENT_CATALOG } from "@/content/catalog";

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn() }) }));

import { DirectRoundReveal } from "./direct-round-reveal";

const dilemma = CONTENT_CATALOG.questionSets[0].dilemmas[0];

describe("direct progressive reveal", () => {
  it("renders the committed choice, sealed prediction, confidence, correctness, and odds fact", () => {
    const html = renderToStaticMarkup(
      <DirectRoundReveal
        aiConfidence="high"
        aiCorrect
        aiPrediction="B"
        chosenOption="B"
        current={5}
        dilemma={dilemma}
        modeTitle="High Stakes"
        oddsFact="against_crowd_right"
        presentationId="00000000-0000-4000-8000-000000000001"
        runId="00000000-0000-4000-8000-000000000002"
      />,
    );
    expect(html).toContain("You chose");
    expect(html).toContain(dilemma.options.B.shortLabel);
    expect(html).toContain(dilemma.options.B.fullLabel);
    if (dilemma.asset.kind === "placeholder") {
      expect(html).toContain('data-asset-kind="placeholder"');
      expect(html).toContain(`data-placeholder-version="${dilemma.asset.placeholderVersion}"`);
    } else {
      expect(html).toContain(encodeURIComponent(dilemma.asset.src));
    }
    expect(html).toContain("The AI was high confidence.");
    expect(html).toContain("The AI was right.");
    expect(html).toContain("The AI went against the crowd—and got you right.");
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
        oddsFact={null}
        presentationId="00000000-0000-4000-8000-000000000001"
        runId="00000000-0000-4000-8000-000000000002"
      />,
    );
    expect(html).toContain("The AI couldn’t lock a prediction for this round.");
    expect(html).toContain("See my results");
    expect(html).not.toContain("eligible choices so far");
  });
});
