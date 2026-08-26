import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";

import { STUDY_ROOT } from "../src/core";

const ATLAS_PATH = `${STUDY_ROOT}analysis/generated/scenario-atlas-v1.json`;
const OUTPUT_DIRECTORY = `${STUDY_ROOT}analysis/generated/report-evidence-map-v1`;

type Option = "A" | "B";
type Cell = {
  modelConditionId: string;
  choice: { validResponses: number; optionASharePercent: number; majorityOption: Option };
  expectedPlayers: { validResponses: number; expectedOptionAPercent: number };
};
type Scenario = { dilemmaId: string; originalPanel: Cell[] };
type Atlas = { contentSha256: string; scenarios: Scenario[] };
type Summary = {
  evidenceBoundary: { scenarios: number; modelConditions: number; modelDilemmaCells: number; validDirectChoices: number; validHumanChoiceForecasts: number; frozenAtlasSha256: string };
  forecastDivergence: { selectedDilemmas: number };
  frontierFour: { conditionIds: Array<{ id: string }>; sharedMajorityDilemmas: number; splitDilemmas: number; profileCount: number };
  evidenceNavigation: { findings: number; charts: number; atlasRoutes: number };
};

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message);
}

function mean(values: number[]): number {
  assert(values.length > 0, "Cannot average an empty array");
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function majority(value: number): "A" | "B" | "tie" {
  return value > 50 ? "A" : value < 50 ? "B" : "tie";
}

function opposite(left: number, right: number): boolean {
  return (left > 50 && right < 50) || (left < 50 && right > 50);
}

function sha256(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

const [atlasRaw, summaryRaw, profilesRaw, forecastRaw, matrixRaw, chartsRaw, manifestRaw] = await Promise.all([
  readFile(ATLAS_PATH, "utf8"),
  readFile(`${OUTPUT_DIRECTORY}/analysis-summary.json`, "utf8"),
  readFile(`${OUTPUT_DIRECTORY}/frontier-four-profiles.json`, "utf8"),
  readFile(`${OUTPUT_DIRECTORY}/forecast-divergence-ranking.csv`, "utf8"),
  readFile(`${OUTPUT_DIRECTORY}/evidence-navigation-matrix.csv`, "utf8"),
  readFile(`${OUTPUT_DIRECTORY}/chart-map.csv`, "utf8"),
  readFile(`${OUTPUT_DIRECTORY}/manifest.json`, "utf8"),
]);
const atlas = JSON.parse(atlasRaw) as Atlas;
const summary = JSON.parse(summaryRaw) as Summary;
const profiles = JSON.parse(profilesRaw) as Array<{ model_condition_id: string; direct_choice_denominator: number; forecast_denominator: number }>;
const manifest = JSON.parse(manifestRaw) as { outputs: Array<{ name: string; sha256: string }> };
const cells = atlas.scenarios.flatMap((scenario) => scenario.originalPanel);
const frontierIds = new Set(summary.frontierFour.conditionIds.map((model) => model.id));

const selectedDilemmas = atlas.scenarios.filter((scenario) => {
  const ownMean = mean(scenario.originalPanel.map((cell) => cell.choice.optionASharePercent));
  const forecastMean = mean(scenario.originalPanel.map((cell) => cell.expectedPlayers.expectedOptionAPercent));
  const crossed = majority(ownMean) !== "tie" && majority(forecastMean) !== "tie" && majority(ownMean) !== majority(forecastMean);
  const oppositeCells = scenario.originalPanel.filter((cell) => opposite(cell.choice.optionASharePercent, cell.expectedPlayers.expectedOptionAPercent)).length;
  return crossed || oppositeCells >= 4;
}).length;
const frontierAgreement = atlas.scenarios.map((scenario) => new Set(
  scenario.originalPanel.filter((cell) => frontierIds.has(cell.modelConditionId)).map((cell) => cell.choice.majorityOption),
));
const lineCount = (value: string) => value.trim().split("\n").length - 1;

const checks = [
  ["scenario count", atlas.scenarios.length, summary.evidenceBoundary.scenarios],
  ["model count", new Set(cells.map((cell) => cell.modelConditionId)).size, summary.evidenceBoundary.modelConditions],
  ["panel cell count", cells.length, summary.evidenceBoundary.modelDilemmaCells],
  ["valid direct choices", cells.reduce((sum, cell) => sum + cell.choice.validResponses, 0), summary.evidenceBoundary.validDirectChoices],
  ["valid forecasts", cells.reduce((sum, cell) => sum + cell.expectedPlayers.validResponses, 0), summary.evidenceBoundary.validHumanChoiceForecasts],
  ["forecast selection", selectedDilemmas, summary.forecastDivergence.selectedDilemmas],
  ["Frontier Four shared dilemmas", frontierAgreement.filter((set) => set.size === 1).length, summary.frontierFour.sharedMajorityDilemmas],
  ["Frontier Four split dilemmas", frontierAgreement.filter((set) => set.size > 1).length, summary.frontierFour.splitDilemmas],
  ["profile count", profiles.length, summary.frontierFour.profileCount],
  ["forecast ranking rows", lineCount(forecastRaw), 20],
  ["evidence matrix rows", lineCount(matrixRaw), summary.evidenceNavigation.findings],
  ["chart contract rows", lineCount(chartsRaw), summary.evidenceNavigation.charts],
  ["Atlas route count", summary.evidenceNavigation.atlasRoutes, 20],
] as const;
for (const [label, actual, expected] of checks) assert(actual === expected, `${label} mismatch: ${actual} versus ${expected}`);
assert(summary.evidenceBoundary.frozenAtlasSha256 === atlas.contentSha256, "Frozen Atlas content hash mismatch");
assert(profiles.every((profile) => profile.direct_choice_denominator >= 3990 && profile.direct_choice_denominator <= 4000), "Unexpected profile direct-choice denominator");
assert(profiles.every((profile) => profile.forecast_denominator >= 490 && profile.forecast_denominator <= 500), "Unexpected profile forecast denominator");

for (const output of manifest.outputs) {
  const contents = await readFile(`${OUTPUT_DIRECTORY}/${output.name}`, "utf8");
  assert(output.sha256 === sha256(contents), `${output.name} manifest hash mismatch`);
}

console.log(JSON.stringify({
  status: "pass",
  method: "independent recalculation from the frozen Scenario Atlas plus generated-file hash checks",
  checks: checks.map(([label, actual, expected]) => ({ label, actual, expected, pass: true })),
}, null, 2));
