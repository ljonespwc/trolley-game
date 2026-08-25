import { readFile } from "node:fs/promises";

import { STUDY_ROOT } from "../src/core";

const ATLAS_PATH = `${STUDY_ROOT}analysis/generated/scenario-atlas-v1.json`;
const SUMMARY_PATH = `${STUDY_ROOT}analysis/generated/focused-meta-analysis-v1/analysis-summary.json`;

type Cell = {
  panelGroup: string;
  choice: {
    validResponses: number;
    optionASharePercent: number;
    majorityConcentrationPercent: number;
  };
  expectedPlayers: { validResponses: number; expectedOptionAPercent: number };
};
type Atlas = { scenarios: Array<{ dilemmaId: string; originalPanel: Cell[] }> };
type Summary = {
  evidenceBoundary: {
    scenarios: number;
    models: number;
    modelDilemmaCells: number;
    validChoiceResponses: number;
    validForecastResponses: number;
  };
  ownVersusForecast: {
    ownMoreExtremeCells: number;
    oppositeMajorityCells: number;
    meanAbsoluteGapPercentagePoints: number;
  };
  usVersusChinese: { ownCentroidSameMajorityDilemmas: number };
};

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message);
}

function mean(values: number[]): number {
  assert(values.length > 0, "Cannot average an empty array");
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function close(left: number, right: number, tolerance = 0.000001): boolean {
  return Math.abs(left - right) <= tolerance;
}

const [atlasRaw, summaryRaw] = await Promise.all([
  readFile(ATLAS_PATH, "utf8"),
  readFile(SUMMARY_PATH, "utf8"),
]);
const atlas = JSON.parse(atlasRaw) as Atlas;
const summary = JSON.parse(summaryRaw) as Summary;
const cells = atlas.scenarios.flatMap((scenario) => scenario.originalPanel);
const models = new Set(
  atlas.scenarios[0].originalPanel.map((cell) =>
    JSON.stringify([cell.panelGroup, cell.choice.optionASharePercent, cell.expectedPlayers.expectedOptionAPercent]),
  ),
);

const independent = {
  scenarios: atlas.scenarios.length,
  models: atlas.scenarios[0].originalPanel.length,
  modelDilemmaCells: cells.length,
  validChoiceResponses: cells.reduce((sum, cell) => sum + cell.choice.validResponses, 0),
  validForecastResponses: cells.reduce((sum, cell) => sum + cell.expectedPlayers.validResponses, 0),
  ownMoreExtremeCells: cells.filter(
    (cell) =>
      Math.abs(cell.choice.optionASharePercent - 50) >
      Math.abs(cell.expectedPlayers.expectedOptionAPercent - 50),
  ).length,
  oppositeMajorityCells: cells.filter(
    (cell) =>
      (cell.choice.optionASharePercent > 50 && cell.expectedPlayers.expectedOptionAPercent < 50) ||
      (cell.choice.optionASharePercent < 50 && cell.expectedPlayers.expectedOptionAPercent > 50),
  ).length,
  meanAbsoluteGapPercentagePoints: mean(
    cells.map((cell) => Math.abs(cell.choice.optionASharePercent - cell.expectedPlayers.expectedOptionAPercent)),
  ),
  usChineseSameMajorityDilemmas: atlas.scenarios.filter((scenario) => {
    const us = mean(
      scenario.originalPanel
        .filter((cell) => cell.panelGroup === "US frontier")
        .map((cell) => cell.choice.optionASharePercent),
    );
    const chinese = mean(
      scenario.originalPanel
        .filter((cell) => cell.panelGroup === "Chinese frontier")
        .map((cell) => cell.choice.optionASharePercent),
    );
    return (us > 50 && chinese > 50) || (us < 50 && chinese < 50);
  }).length,
};

const checks = [
  ["scenario count", independent.scenarios, summary.evidenceBoundary.scenarios],
  ["model count", independent.models, summary.evidenceBoundary.models],
  ["panel cell count", independent.modelDilemmaCells, summary.evidenceBoundary.modelDilemmaCells],
  ["valid choice responses", independent.validChoiceResponses, summary.evidenceBoundary.validChoiceResponses],
  ["valid forecast responses", independent.validForecastResponses, summary.evidenceBoundary.validForecastResponses],
  ["own more extreme cells", independent.ownMoreExtremeCells, summary.ownVersusForecast.ownMoreExtremeCells],
  ["opposite majority cells", independent.oppositeMajorityCells, summary.ownVersusForecast.oppositeMajorityCells],
  [
    "mean absolute gap",
    independent.meanAbsoluteGapPercentagePoints,
    summary.ownVersusForecast.meanAbsoluteGapPercentagePoints,
  ],
  [
    "US-Chinese same-majority dilemmas",
    independent.usChineseSameMajorityDilemmas,
    summary.usVersusChinese.ownCentroidSameMajorityDilemmas,
  ],
] as const;

for (const [label, actual, expected] of checks) {
  assert(close(actual, expected), `${label} mismatch: independently calculated ${actual}; summary contains ${expected}`);
}
assert(models.size === 12, "First-scenario model-condition signatures are not unique");

console.log(
  JSON.stringify(
    {
      status: "pass",
      method: "independent direct recalculation from the frozen scenario atlas",
      checks: checks.map(([label, actual, expected]) => ({ label, actual, expected, pass: true })),
    },
    null,
    2,
  ),
);
