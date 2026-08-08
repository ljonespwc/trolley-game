import { describe, expect, it } from "vitest";

import { buildPairObservations } from "./pair-observations";

describe("pair observations", () => {
  it("emits only evidence-linked factual rules with exact answer evidence", () => {
    const rows = Array.from({ length: 10 }, (_, index) => ({
      dilemmaId: `d${index}`,
      title: `Question ${index + 1}`,
      subjectOption: "A" as const,
      subjectLabel: "Subject answer",
      predictorSelfOption: index < 7 ? "A" as const : "B" as const,
      predictorSelfLabel: index < 7 ? "Subject answer" : "Other answer",
      friendPrediction: index === 0 ? "B" as const : "A" as const,
      predictionLabel: index === 0 ? "Other answer" : "Subject answer",
      confidence: index === 0 ? "sure" as const : null,
      actualShare: 0.4,
      aiPrediction: index === 1 ? "B" as const : "A" as const,
    }));
    const output = buildPairObservations(rows, "Alex", "Jordan");
    expect(output).toHaveLength(3);
    expect(output[0]!.text).toContain("was sure");
    expect(output.every((item) => item.evidence.every((line) => line.includes("Alex chose") && line.includes("Jordan chose")))).toBe(true);
    expect(output.map((item) => item.text).join(" ")).not.toMatch(/compatible|relationship|personality|moral/i);
  });
});
