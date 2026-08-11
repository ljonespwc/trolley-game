import { describe, expect, it } from "vitest";

import { DECISION_COUNTDOWN_MS, getDecisionTimerDisplay } from "./direct-dilemma-flow";

describe("decision countdown display", () => {
  it("starts at thirty seconds and stays calm above ten seconds", () => {
    expect(getDecisionTimerDisplay(0)).toEqual({
      label: "Time to decide",
      value: "0:30",
      tone: "steady",
      overtime: false,
    });
    expect(getDecisionTimerDisplay(19_001).value).toBe("0:11");
  });

  it("intensifies through the final ten seconds", () => {
    expect(getDecisionTimerDisplay(20_000).tone).toBe("urgent");
    expect(getDecisionTimerDisplay(25_000)).toMatchObject({ value: "0:05", tone: "critical" });
    expect(getDecisionTimerDisplay(29_999)).toMatchObject({ value: "0:01", tone: "critical" });
  });

  it("counts overtime upward without selecting or ending the decision", () => {
    expect(getDecisionTimerDisplay(DECISION_COUNTDOWN_MS)).toEqual({
      label: "Time’s up. Make the call.",
      value: "+0:00",
      tone: "overtime",
      overtime: true,
    });
    expect(getDecisionTimerDisplay(31_001).value).toBe("+0:02");
  });
});
