import { describe, expect, it } from "vitest";

import { CONTENT_CATALOG } from "@/content/catalog";

import { assertSafeObservation, buildLiteralPersonalObservations, FORBIDDEN_INFERENCE_PATTERN } from "./observations";

describe("deterministic observations", () => {
  it("emits at most four literal, evidence-linked, within-mode observations", () => {
    const set = CONTENT_CATALOG.questionSets[0];
    const answers = new Map(set.dilemmas.map((dilemma, index) => [dilemma.id, index % 2 === 0 ? "A" as const : "B" as const]));
    const observations = buildLiteralPersonalObservations(set.dilemmas, answers);
    expect(observations).toHaveLength(4);
    for (const observation of observations) {
      expect(() => assertSafeObservation(observation)).not.toThrow();
      expect(observation.ruleId).toMatch(/^personal_literal_choice:/);
      expect(observation.evidence).toHaveLength(1);
      expect(observation.evidenceLabel).toBe("Why am I seeing this?");
      expect(observation.text).not.toMatch(FORBIDDEN_INFERENCE_PATTERN);
    }
  });

  it("rejects personality, morality, compatibility, and unsupported psychology copy", () => {
    for (const text of [
      "You are the cautious personality type.",
      "Your morality score is 82%.",
      "You two are compatible.",
      "You felt anxious and conflicted.",
      "Sarah does not understand you.",
    ]) {
      expect(() => assertSafeObservation({
        ruleId: "unsafe", ruleVersion: 1, text,
        evidenceLabel: "Why am I seeing this?", evidence: [{ dilemmaId: "d1", question: "Q", answer: "A" }],
      })).toThrow(/forbidden inference/i);
    }
  });

  it("rejects claims without exact evidence", () => {
    expect(() => assertSafeObservation({
      ruleId: "empty", ruleVersion: 1, text: "You chose A.",
      evidenceLabel: "Why am I seeing this?", evidence: [],
    })).toThrow(/requires evidence/i);
  });
});
