import { describe, expect, it } from "vitest";

import { hasRenderableCompletedResult, type DirectRunSummary } from "./run-status";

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
});
