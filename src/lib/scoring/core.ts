import type { SemanticOption } from "@/content/types";

export type DifficultyClass = "coin_flip" | "split" | "lopsided";
export type BaseRateSource = "fixture" | "pilot" | "production";
export type ContestWinner = "human" | "ai" | "tie" | "not_applicable";

export type BaseRate = Readonly<{
  dilemmaId: string;
  optionAShare: number;
  majorityOption: SemanticOption;
  majorityShare: number;
  difficultyClass: DifficultyClass;
  source?: BaseRateSource;
  sourceVersion?: string;
}>;

export type ScoreInput = Readonly<{
  dilemmaId: string;
  actualOption: SemanticOption;
  humanPrediction?: SemanticOption | null;
  aiPrediction?: SemanticOption | null;
  baseRate: BaseRate;
}>;

export type ScoreComponent = Readonly<{
  dilemmaId: string;
  actualOption: SemanticOption;
  humanPrediction: SemanticOption | null;
  aiPrediction: SemanticOption | null;
  humanCorrect: boolean | null;
  aiCorrect: boolean | null;
  humanWeight: number | null;
  aiWeight: number | null;
  aiFollowedMajority: boolean | null;
  difficultyClass: DifficultyClass;
}>;

export type ScoreResult = Readonly<{
  components: readonly ScoreComponent[];
  humanRawCorrect: number;
  humanRawEligible: number;
  aiRawCorrect: number;
  aiRawEligible: number;
  sharedEligible: number;
  difficultHumanCorrect: number;
  difficultAiCorrect: number;
  difficultSharedEligible: number;
  weightedHumanScore: number;
  weightedAiScore: number;
  winner: ContestWinner;
}>;

const round6 = (value: number): number => Math.round((value + Number.EPSILON) * 1_000_000) / 1_000_000;

export function classifyDifficulty(majorityShare: number): DifficultyClass {
  if (!Number.isFinite(majorityShare) || majorityShare < 0.5 || majorityShare > 1) {
    throw new Error("Majority share must be between 0.5 and 1.");
  }
  if (majorityShare < 0.55) return "coin_flip";
  if (majorityShare <= 0.7) return "split";
  return "lopsided";
}

export function baseRateFromOptionAShare(dilemmaId: string, optionAShare: number): BaseRate {
  if (!Number.isFinite(optionAShare) || optionAShare < 0 || optionAShare > 1) {
    throw new Error("Option A share must be between 0 and 1.");
  }
  const majorityOption: SemanticOption = optionAShare >= 0.5 ? "A" : "B";
  const majorityShare = Math.max(optionAShare, 1 - optionAShare);
  return { dilemmaId, optionAShare, majorityOption, majorityShare, difficultyClass: classifyDifficulty(majorityShare) };
}

export function surpriseWeight(baseRate: BaseRate, actualOption: SemanticOption): number {
  const actualShare = actualOption === "A" ? baseRate.optionAShare : 1 - baseRate.optionAShare;
  return round6(1 - actualShare);
}

export function scorePredictions(inputs: readonly ScoreInput[]): ScoreResult {
  const components = inputs.map<ScoreComponent>((input) => {
    const humanPrediction = input.humanPrediction ?? null;
    const aiPrediction = input.aiPrediction ?? null;
    const humanCorrect = humanPrediction === null ? null : humanPrediction === input.actualOption;
    const aiCorrect = aiPrediction === null ? null : aiPrediction === input.actualOption;
    const weight = surpriseWeight(input.baseRate, input.actualOption);
    return {
      dilemmaId: input.dilemmaId,
      actualOption: input.actualOption,
      humanPrediction,
      aiPrediction,
      humanCorrect,
      aiCorrect,
      humanWeight: humanCorrect === null ? null : humanCorrect ? weight : 0,
      aiWeight: aiCorrect === null ? null : aiCorrect ? weight : 0,
      aiFollowedMajority: aiPrediction === null ? null : aiPrediction === input.baseRate.majorityOption,
      difficultyClass: input.baseRate.difficultyClass,
    };
  });
  const shared = components.filter((item) => item.humanPrediction !== null && item.aiPrediction !== null);
  const difficult = shared.filter((item) => item.difficultyClass !== "lopsided");
  const weightedHumanScore = round6(shared.reduce((sum, item) => sum + (item.humanWeight ?? 0), 0));
  const weightedAiScore = round6(shared.reduce((sum, item) => sum + (item.aiWeight ?? 0), 0));
  const winner: ContestWinner = shared.length === 0
    ? "not_applicable"
    : Math.abs(weightedHumanScore - weightedAiScore) < 0.05
      ? "tie"
      : weightedHumanScore > weightedAiScore ? "human" : "ai";
  return {
    components,
    humanRawCorrect: components.filter((item) => item.humanCorrect).length,
    humanRawEligible: components.filter((item) => item.humanCorrect !== null).length,
    aiRawCorrect: components.filter((item) => item.aiCorrect).length,
    aiRawEligible: components.filter((item) => item.aiCorrect !== null).length,
    sharedEligible: shared.length,
    difficultHumanCorrect: difficult.filter((item) => item.humanCorrect).length,
    difficultAiCorrect: difficult.filter((item) => item.aiCorrect).length,
    difficultSharedEligible: difficult.length,
    weightedHumanScore,
    weightedAiScore,
    winner,
  };
}

export function oddsLabel(
  prediction: SemanticOption | null,
  actual: SemanticOption,
  majority: SemanticOption,
): "played_the_odds" | "against_crowd_right" | null {
  if (!prediction) return null;
  if (prediction === majority) return "played_the_odds";
  return prediction === actual ? "against_crowd_right" : null;
}

export const populationThreshold = (eligibleCount: number): "ready" | "not_enough_answers" =>
  eligibleCount >= 20 ? "ready" : "not_enough_answers";

export const segmentThreshold = (
  totalEligible: number,
  optionACell: number,
  optionBCell: number,
): "ready" | "not_enough_answers" =>
  totalEligible >= 100 && optionACell >= 20 && optionBCell >= 20 ? "ready" : "not_enough_answers";

export type CircleDilemmaResult = Readonly<{
  humanModelPrediction: SemanticOption | null;
  humanModelCorrect: boolean | null;
  aiCorrect: boolean | null;
  predictorCount: number;
  correctPredictorCount: number;
  label: "everyone_knew_this" | "nobody_saw_this_coming" | "nobody_including_ai" |
    "humans_beat_ai" | "ai_beat_circle" | "circle_split" | null;
}>;

export function scoreCircleDilemma(
  actual: SemanticOption,
  predictorGuesses: readonly SemanticOption[],
  aiPrediction: SemanticOption | null,
): CircleDilemmaResult {
  const predictorCount = predictorGuesses.length;
  const correctPredictorCount = predictorGuesses.filter((guess) => guess === actual).length;
  const aCount = predictorGuesses.filter((guess) => guess === "A").length;
  const bCount = predictorCount - aCount;
  const humanModelPrediction = predictorCount < 3 || aCount === bCount ? null : aCount > bCount ? "A" : "B";
  const humanModelCorrect = humanModelPrediction === null ? null : humanModelPrediction === actual;
  const aiCorrect = aiPrediction === null ? null : aiPrediction === actual;
  let label: CircleDilemmaResult["label"] = null;
  if (predictorCount >= 3) {
    if (aCount === bCount) label = "circle_split";
    else if (correctPredictorCount === predictorCount) label = "everyone_knew_this";
    else if (correctPredictorCount === 0) label = aiCorrect ? "nobody_saw_this_coming" : "nobody_including_ai";
    else if (humanModelCorrect && aiCorrect === false) label = "humans_beat_ai";
    else if (humanModelCorrect === false && aiCorrect) label = "ai_beat_circle";
  }
  return { humanModelPrediction, humanModelCorrect, aiCorrect, predictorCount, correctPredictorCount, label };
}

export type HumanityForecastResult = Readonly<{
  status: "not_enough_answers" | "still_gathering" | "scored";
  eligibleCount: number;
  actualOptionAShare: number | null;
  forecastOptionAShare: number;
  error: number | null;
  winner: "ai" | "humanity" | null;
}>;

export function scoreHumanityForecast(
  optionACount: number,
  optionBCount: number,
  forecastOptionAShare: number,
): HumanityForecastResult {
  const eligibleCount = optionACount + optionBCount;
  if (optionACount < 0 || optionBCount < 0 || forecastOptionAShare < 0 || forecastOptionAShare > 1) {
    throw new Error("Humanity forecast inputs are invalid.");
  }
  if (eligibleCount < 20) {
    return { status: "not_enough_answers", eligibleCount, actualOptionAShare: null, forecastOptionAShare, error: null, winner: null };
  }
  const actualOptionAShare = round6(optionACount / eligibleCount);
  const error = round6(Math.abs(forecastOptionAShare - actualOptionAShare));
  if (eligibleCount < 100) {
    return { status: "still_gathering", eligibleCount, actualOptionAShare, forecastOptionAShare, error, winner: null };
  }
  return {
    status: "scored", eligibleCount, actualOptionAShare, forecastOptionAShare, error,
    winner: error <= 0.07 ? "ai" : "humanity",
  };
}
