import { describe, expect, it } from "vitest";

import {
  PLAYER_RESULTS_DEMO_PLAYER_COUNT,
  isPlayerResultsDemoRequest,
  playerResultsDemoGuestId,
  playerResultsDemoOption,
  playerResultsDemoOptionACount,
  playerResultsDemoResponseId,
} from "./demo";

describe("Personal result local demo data", () => {
  it("uses deterministic, non-overlapping identifiers", () => {
    expect(playerResultsDemoGuestId(0)).toBe("d3000000-0000-4000-8000-000000000001");
    expect(playerResultsDemoGuestId(119)).toBe("d3000000-0000-4000-8000-000000000120");
    expect(playerResultsDemoResponseId(0, 0)).not.toBe(playerResultsDemoResponseId(0, 1));
    expect(playerResultsDemoResponseId(0, 0)).not.toBe(playerResultsDemoResponseId(1, 0));
  });

  it("produces the intended player split for every dilemma", () => {
    for (let dilemmaIndex = 0; dilemmaIndex < 10; dilemmaIndex += 1) {
      const optionACount = Array.from({ length: PLAYER_RESULTS_DEMO_PLAYER_COUNT }, (_, playerIndex) =>
        playerResultsDemoOption(playerIndex, dilemmaIndex),
      ).filter((option) => option === "A").length;
      expect(optionACount).toBe(playerResultsDemoOptionACount(dilemmaIndex));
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
