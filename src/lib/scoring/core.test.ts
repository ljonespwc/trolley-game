import { describe, expect, it } from "vitest";

import {
  baseRateFromOptionAShare,
  classifyDifficulty,
  oddsLabel,
  populationThreshold,
  scorePredictions,
  scoreCircleDilemma,
  scoreHumanityForecast,
  segmentThreshold,
  surpriseWeight,
} from "./core";

describe("frozen scoring contract", () => {
  it("classifies exact difficulty boundaries", () => {
    expect(classifyDifficulty(0.549999)).toBe("coin_flip");
    expect(classifyDifficulty(0.55)).toBe("split");
    expect(classifyDifficulty(0.7)).toBe("split");
    expect(classifyDifficulty(0.700001)).toBe("lopsided");
  });

  it("weights a correct minority choice by its surprise", () => {
    const rate = baseRateFromOptionAShare("d1", 0.8);
    expect(surpriseWeight(rate, "A")).toBe(0.2);
    expect(surpriseWeight(rate, "B")).toBe(0.8);
  });

  it("produces a clear weighted human win using only shared eligible rows", () => {
    const result = scorePredictions([
      { dilemmaId: "d1", actualOption: "B", humanPrediction: "B", aiPrediction: "A", baseRate: baseRateFromOptionAShare("d1", 0.8) },
      { dilemmaId: "d2", actualOption: "A", humanPrediction: "A", aiPrediction: "A", baseRate: baseRateFromOptionAShare("d2", 0.52) },
      { dilemmaId: "d3", actualOption: "B", humanPrediction: "B", aiPrediction: null, baseRate: baseRateFromOptionAShare("d3", 0.6) },
    ]);
    expect(result).toMatchObject({
      humanRawCorrect: 3,
      humanRawEligible: 3,
      aiRawCorrect: 1,
      aiRawEligible: 2,
      sharedEligible: 2,
      weightedHumanScore: 1.28,
      weightedAiScore: 0.48,
      winner: "human",
    });
  });

  it("keeps the weighted tie band and never uses raw count as a tiebreaker", () => {
    const result = scorePredictions([
      { dilemmaId: "d1", actualOption: "A", humanPrediction: "A", aiPrediction: "B", baseRate: baseRateFromOptionAShare("d1", 0.98) },
      { dilemmaId: "d2", actualOption: "B", humanPrediction: "A", aiPrediction: "B", baseRate: baseRateFromOptionAShare("d2", 0.02) },
    ]);
    expect(result.humanRawCorrect).toBe(1);
    expect(result.aiRawCorrect).toBe(1);
    expect(result.weightedHumanScore).toBe(0.02);
    expect(result.weightedAiScore).toBe(0.02);
    expect(result.winner).toBe("tie");
  });

  it("excludes lopsided rows from the difficult subtotal", () => {
    const result = scorePredictions([
      { dilemmaId: "coin", actualOption: "A", humanPrediction: "A", aiPrediction: "B", baseRate: baseRateFromOptionAShare("coin", 0.54) },
      { dilemmaId: "split", actualOption: "A", humanPrediction: "B", aiPrediction: "A", baseRate: baseRateFromOptionAShare("split", 0.7) },
      { dilemmaId: "lop", actualOption: "A", humanPrediction: "A", aiPrediction: "A", baseRate: baseRateFromOptionAShare("lop", 0.71) },
    ]);
    expect(result).toMatchObject({ difficultSharedEligible: 2, difficultHumanCorrect: 1, difficultAiCorrect: 1 });
  });

  it("uses only factual odds labels", () => {
    expect(oddsLabel("A", "B", "A")).toBe("played_the_odds");
    expect(oddsLabel("B", "B", "A")).toBe("against_crowd_right");
    expect(oddsLabel("B", "A", "A")).toBeNull();
    expect(oddsLabel(null, "A", "A")).toBeNull();
  });

  it("applies global and per-cell segment thresholds exactly", () => {
    expect(populationThreshold(19)).toBe("not_enough_answers");
    expect(populationThreshold(20)).toBe("ready");
    expect(segmentThreshold(99, 49, 50)).toBe("not_enough_answers");
    expect(segmentThreshold(100, 19, 81)).toBe("not_enough_answers");
    expect(segmentThreshold(100, 20, 80)).toBe("ready");
  });

  it("builds the Circle model only from three or more completed guesses", () => {
    expect(scoreCircleDilemma("A", ["A", "A"], "B").humanModelPrediction).toBeNull();
    expect(scoreCircleDilemma("A", ["A", "A", "B"], "B")).toMatchObject({
      humanModelPrediction: "A", humanModelCorrect: true, aiCorrect: false, label: "humans_beat_ai",
    });
    expect(scoreCircleDilemma("B", ["A", "A", "B", "B"], "A").label).toBe("circle_split");
    expect(scoreCircleDilemma("B", ["A", "A", "A"], "B").label).toBe("nobody_saw_this_coming");
    expect(scoreCircleDilemma("B", ["A", "A", "A"], "A").label).toBe("nobody_including_ai");
  });

  it("scores sealed Humanity forecasts only at the exact threshold and frozen seven-point rule", () => {
    expect(scoreHumanityForecast(10, 9, 0.5).status).toBe("not_enough_answers");
    expect(scoreHumanityForecast(50, 49, 0.5)).toMatchObject({ status: "still_gathering", winner: null });
    expect(scoreHumanityForecast(57, 43, 0.5)).toMatchObject({ status: "scored", error: 0.07, winner: "ai" });
    expect(scoreHumanityForecast(58, 42, 0.5)).toMatchObject({ status: "scored", error: 0.08, winner: "humanity" });
  });
});
