import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { CONTENT_CATALOG } from "@/content/catalog";

import {
  SCENARIO_ENTRANCE_DOOR_SOUND_DELAY_MS,
  SCENARIO_ENTRANCE_DURATION_MS,
  SCENARIO_ENTRANCE_VARIANT,
  ScenarioEntrance,
} from "./scenario-entrance";

describe("global scenario entrance", () => {
  it("uses split-stage for all twenty direct-play scenarios", () => {
    const dilemmas = CONTENT_CATALOG.questionSets.flatMap((set) => set.dilemmas);

    expect(dilemmas).toHaveLength(20);
    for (const dilemma of dilemmas) {
      const html = renderToStaticMarkup(<ScenarioEntrance questionNumber={dilemma.order} />);
      expect(html).toContain(`data-entrance-variant="${SCENARIO_ENTRANCE_VARIANT}"`);
      expect(html).toContain(String(dilemma.order).padStart(2, "0"));
    }
  });

  it("uses the selected midpoint timing", () => {
    expect(SCENARIO_ENTRANCE_DURATION_MS).toBe(1_875);
    expect(SCENARIO_ENTRANCE_DOOR_SOUND_DELAY_MS).toBe(560);
  });
});
