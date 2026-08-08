import type { DilemmaDefinition, SemanticOption } from "@/content/types";

export const OBSERVATION_RULE_VERSION = 1;
export const FORBIDDEN_INFERENCE_PATTERN = /\b(?:type|personality|moral(?:ity)?|compatible|compatibility|anxious|conflicted|deserve|ambitious|loyal|kind(?:ness)?|predictable|inscrutable|understand you)\b/i;

export type ObservationEvidence = Readonly<{
  dilemmaId: string;
  question: string;
  answer: string;
}>;

export type DeterministicObservation = Readonly<{
  ruleId: string;
  ruleVersion: number;
  text: string;
  evidenceLabel: "Why am I seeing this?";
  evidence: readonly ObservationEvidence[];
}>;

export function buildLiteralPersonalObservations(
  dilemmas: readonly DilemmaDefinition[],
  answers: ReadonlyMap<string, SemanticOption>,
  limit = 4,
): readonly DeterministicObservation[] {
  return dilemmas.flatMap((dilemma) => {
    const answer = answers.get(dilemma.id);
    if (!answer) return [];
    const selected = dilemma.options[answer];
    const text = `On ${dilemma.title}, you chose: ${selected.shortLabel}.`;
    if (FORBIDDEN_INFERENCE_PATTERN.test(text)) throw new Error("Observation copy contains forbidden inference language.");
    return [{
      ruleId: `personal_literal_choice:${dilemma.id}:${answer}`,
      ruleVersion: OBSERVATION_RULE_VERSION,
      text,
      evidenceLabel: "Why am I seeing this?" as const,
      evidence: [{ dilemmaId: dilemma.id, question: dilemma.title, answer: selected.fullLabel }],
    }];
  }).slice(0, Math.max(0, Math.min(limit, 4)));
}

export function assertSafeObservation(observation: DeterministicObservation): void {
  if (FORBIDDEN_INFERENCE_PATTERN.test(observation.text)) throw new Error("Observation copy contains forbidden inference language.");
  if (observation.evidence.length === 0) throw new Error("Every observation requires evidence.");
  if (observation.evidenceLabel !== "Why am I seeing this?") throw new Error("Observation evidence label is required.");
}
