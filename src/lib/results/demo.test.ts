import { describe, expect, it } from "vitest";

import {
  PLAYER_RESULTS_DEMO_PLAYER_COUNT,
  PLAYER_RESULTS_DEMO_SET_SLUGS,
  isPlayerResultsDemoRequest,
  playerResultsDemoGuestId,
  playerResultsDemoOption,
  playerResultsDemoOptionACount,
  playerResultsDemoResponseId,
} from "./demo";

describe("Personal result local review seed", () => {
  it("uses deterministic, non-overlapping identifiers", () => {
    expect(playerResultsDemoGuestId(0)).toBe("d3000000-0000-4000-8000-000000000001");
    expect(playerResultsDemoGuestId(24)).toBe("d3000000-0000-4000-8000-000000000025");
    expect(playerResultsDemoResponseId(0, 0)).not.toBe(playerResultsDemoResponseId(0, 1));
    expect(playerResultsDemoResponseId(0, 0)).not.toBe(playerResultsDemoResponseId(1, 0));
    expect(playerResultsDemoGuestId(0, "social-stakes-v1"))
      .toBe("d8000000-0000-4000-8000-000000000001");
    expect(playerResultsDemoGuestId(0, "social-stakes-v1")).not.toBe(playerResultsDemoGuestId(0));
    expect(playerResultsDemoResponseId(0, 0, "social-stakes-v1")).not.toBe(playerResultsDemoResponseId(0, 0));
  });

  it("produces the intended player split for every dilemma in both modes", () => {
    const expectedCounts = {
      "high-stakes-v1": [17, 11, 15, 10, 18, 12, 15, 8, 13, 19],
      "social-stakes-v1": [16, 12, 17, 11, 18, 13, 17, 10, 14, 7],
    } as const;
    for (const setSlug of PLAYER_RESULTS_DEMO_SET_SLUGS) {
      expect(Array.from({ length: 10 }, (_, dilemmaIndex) => playerResultsDemoOptionACount(dilemmaIndex, setSlug)))
        .toEqual(expectedCounts[setSlug]);
      for (let dilemmaIndex = 0; dilemmaIndex < 10; dilemmaIndex += 1) {
        const optionACount = Array.from({ length: PLAYER_RESULTS_DEMO_PLAYER_COUNT }, (_, playerIndex) =>
          playerResultsDemoOption(playerIndex, dilemmaIndex, setSlug),
        ).filter((option) => option === "A").length;
        expect(optionACount).toBe(playerResultsDemoOptionACount(dilemmaIndex, setSlug));
      }
    }
  });

  it("enables the query switch only outside production", () => {
    expect(isPlayerResultsDemoRequest("1", "development")).toBe(true);
    expect(isPlayerResultsDemoRequest("1", "test")).toBe(true);
    expect(isPlayerResultsDemoRequest("1", "production")).toBe(false);
    expect(isPlayerResultsDemoRequest("0", "development")).toBe(false);
    expect(isPlayerResultsDemoRequest(["1"], "development")).toBe(false);
  });
});
