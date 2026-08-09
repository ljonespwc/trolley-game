import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { CONTENT_CATALOG } from "@/content/catalog";

import {
  ScenarioEntrancePreview,
  scenarioEntranceDurationMs,
  scenarioEntranceVariant,
} from "./scenario-entrance-preview";

const dilemma = CONTENT_CATALOG.questionSets[0].dilemmas[0];

describe("scenario entrance comparison", () => {
  it("maps only the first three scenarios to the temporary comparison variants", () => {
    expect(scenarioEntranceVariant(1)).toBe("split-stage");
    expect(scenarioEntranceVariant(2)).toBe("projector-strike");
    expect(scenarioEntranceVariant(3)).toBe("signal-shutters");
    expect(scenarioEntranceVariant(4)).toBeNull();
  });

  it.each([
    ["split-stage", "01"],
    ["projector-strike", dilemma.title],
    ["signal-shutters", "01"],
  ] as const)("renders the %s comparison entrance", (variant, expectedText) => {
    const html = renderToStaticMarkup(
      <ScenarioEntrancePreview
        asset={dilemma.asset}
        questionNumber={1}
        title={dilemma.title}
        variant={variant}
      />,
    );

    expect(html).toContain(`data-entrance-variant="${variant}"`);
    expect(html).toContain(expectedText);
    expect(scenarioEntranceDurationMs(variant)).toBeGreaterThan(1_000);
  });

  it("reuses the scenario asset in the projector entrance", () => {
    const html = renderToStaticMarkup(
      <ScenarioEntrancePreview
        asset={dilemma.asset}
        questionNumber={1}
        title={dilemma.title}
        variant="projector-strike"
      />,
    );

    if (dilemma.asset.kind === "placeholder") {
      expect(html).toContain(`data-placeholder-version="${dilemma.asset.placeholderVersion}"`);
    } else {
      expect(html).toContain(encodeURIComponent(dilemma.asset.src));
    }
  });
});
