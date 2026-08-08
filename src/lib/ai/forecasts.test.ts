import { describe, expect, it } from "vitest";

import { CONTENT_CATALOG } from "@/content/catalog";

import { buildGlobalForecastInput } from "./forecasts";

describe("global AI forecast isolation", () => {
  it("contains exact neutral mode content and no pilot or production distribution", () => {
    const set = CONTENT_CATALOG.questionSets[0];
    const input = buildGlobalForecastInput(set, "prompt-v1");
    expect(input.targets).toHaveLength(10);
    expect(input.targets.map((target) => target.dilemmaId)).toEqual(set.dilemmas.map((dilemma) => dilemma.id));
    expect(JSON.stringify(input)).not.toMatch(/pilot|base.?rate|percentage|response.?count|option.?share/i);
  });

  it("keeps the two mode forecast payloads disjoint", () => {
    const high = buildGlobalForecastInput(CONTENT_CATALOG.questionSets[0], "prompt-v1");
    const social = buildGlobalForecastInput(CONTENT_CATALOG.questionSets[1], "prompt-v1");
    expect(new Set(high.targets.map((target) => target.dilemmaId))).not.toEqual(new Set(social.targets.map((target) => target.dilemmaId)));
    expect(high.mode).not.toBe(social.mode);
  });
});
