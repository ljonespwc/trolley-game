import { describe, expect, it } from "vitest";

import { directModeState, hasRenderableCompletedResult, preferredDirectRunsByQuestionSet, type DirectRunSummary } from "./run-status";

const completedRun: DirectRunSummary = {
  id: "run-1",
  question_set_id: "set-1",
  status: "completed",
  current_position: 10,
};

describe("completed result evidence", () => {
  it("requires both a score snapshot and ten canonical answers", () => {
    expect(hasRenderableCompletedResult(completedRun, new Set(["run-1"]), new Map([["run-1", 10]]))).toBe(true);
    expect(hasRenderableCompletedResult(completedRun, new Set(), new Map([["run-1", 10]]))).toBe(false);
    expect(hasRenderableCompletedResult(completedRun, new Set(["run-1"]), new Map([["run-1", 0]]))).toBe(false);
  });

  it("prefers a completed account result over a newer in-progress guest run", () => {
    const accidentalRestart: DirectRunSummary = {
      id: "run-2",
      question_set_id: "set-1",
      status: "playing",
      current_position: 0,
    };
    const preferred = preferredDirectRunsByQuestionSet([completedRun, accidentalRestart]);

    expect(preferred.get("set-1")).toBe(completedRun);
    expect(directModeState(preferred.get("set-1"))).toBe("completed");
    expect(directModeState(undefined)).toBe("not_started");
  });
});
