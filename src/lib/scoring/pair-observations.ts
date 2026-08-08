import type { SemanticOption } from "@/content/types";

export type PairObservationInput = Readonly<{
  dilemmaId: string;
  title: string;
  subjectOption: SemanticOption;
  subjectLabel: string;
  predictorSelfOption: SemanticOption;
  predictorSelfLabel: string;
  friendPrediction: SemanticOption;
  predictionLabel: string;
  confidence: "sure" | "not_sure" | null;
  actualShare: number;
  aiPrediction: SemanticOption | null;
}>;
export type PairObservation = Readonly<{ ruleId: string; text: string; evidence: readonly string[] }>;

export function buildPairObservations(rows: readonly PairObservationInput[], subjectName: string, predictorName: string): readonly PairObservation[] {
  const evidenceFor = (row: PairObservationInput) =>
    `${row.title}: ${subjectName} chose ${row.subjectLabel}; ${predictorName} chose ${row.predictorSelfLabel} and predicted ${row.predictionLabel}.`;
  const agreementRows = rows.filter((row) => row.subjectOption === row.predictorSelfOption);
  const expectedAgreement = agreementRows.filter((row) => row.friendPrediction === row.subjectOption).length;
  const observations: PairObservation[] = [{
    ruleId: "pair_agreement_v1",
    text: `${subjectName} and ${predictorName} made the same choice on ${agreementRows.length} of 10. ${predictorName} correctly expected ${expectedAgreement} of those agreements.`,
    evidence: agreementRows.map(evidenceFor),
  }];
  const sureMiss = rows.find((row) => row.confidence === "sure" && row.friendPrediction !== row.subjectOption);
  if (sureMiss) observations.unshift({
    ruleId: `pair_sure_miss:${sureMiss.dilemmaId}`,
    text: `${predictorName} was sure about ${sureMiss.title} and predicted the other choice.`,
    evidence: [evidenceFor(sureMiss)],
  });
  const misses = rows.filter((row) => row.friendPrediction !== row.subjectOption);
  if (misses.length === 1) {
    observations.push({
      ruleId: `pair_only_miss:${misses[0]!.dilemmaId}`,
      text: `${misses[0]!.title} was the only answer ${predictorName} misread.`,
      evidence: [evidenceFor(misses[0]!)],
    });
  } else {
    const minorityMiss = misses.find((row) => row.actualShare <= 0.5);
    if (minorityMiss) observations.push({
      ruleId: `pair_minority_miss:${minorityMiss.dilemmaId}`,
      text: `${minorityMiss.title} was a less-common choice that ${predictorName} missed.`,
      evidence: [evidenceFor(minorityMiss)],
    });
  }
  if (observations.length < 3) {
    const difference = rows.find((row) => row.aiPrediction !== null &&
      (row.friendPrediction === row.subjectOption) !== (row.aiPrediction === row.subjectOption));
    if (difference) observations.push({
      ruleId: `pair_model_difference:${difference.dilemmaId}`,
      text: `On ${difference.title}, only ${difference.friendPrediction === difference.subjectOption ? predictorName : "the AI"} predicted ${subjectName}.`,
      evidence: [evidenceFor(difference)],
    });
  }
  return observations.slice(0, 3);
}
