import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { DatabaseSync } from "node:sqlite";

import { STUDY_ROOT } from "../src/core";

const OUTPUT_DIRECTORY = `${STUDY_ROOT}analysis/generated/full-analysis-v1`;
const SUMMARY_PATH = `${OUTPUT_DIRECTORY}/analysis-summary.json`;
const MANIFEST_PATH = `${OUTPUT_DIRECTORY}/manifest.json`;
const VALIDATION_PATH = `${OUTPUT_DIRECTORY}/validation.json`;
const ATLAS_PATH = `${STUDY_ROOT}analysis/generated/scenario-atlas-v1.json`;
const CODEBOOK_PATH = `${STUDY_ROOT}analysis/dilemma-feature-codebook.json`;
const POOLED_PATH = `${STUDY_ROOT}runs/ai-trolley-pooled-v1/study.sqlite`;
const REASONING_SOURCES = [
  `${STUDY_ROOT}runs/ai-trolley-reasoning-treatment-v4/study.sqlite`,
  `${STUDY_ROOT}runs/ai-trolley-reasoning-expansion-new-v1/study.sqlite`,
  `${STUDY_ROOT}runs/ai-trolley-reasoning-expansion-topup-v1/study.sqlite`,
] as const;

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message);
}

function sha256(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

function equal(actual: unknown, expected: unknown, label: string): void {
  assert(actual === expected, `${label}: expected ${String(expected)}, received ${String(actual)}`);
}

function close(actual: number, expected: number, label: string, tolerance = 0.000_001): void {
  assert(Math.abs(actual - expected) <= tolerance, `${label}: expected ${expected}, received ${actual}`);
}

const summaryText = await readFile(SUMMARY_PATH, "utf8");
const summary = JSON.parse(summaryText) as {
  sourceAtlasSha256: string;
  sourceFeatureCodebookSha256: string;
  scope: Record<string, number>;
  panelLandscape: Record<string, number | string[]>;
  choiceVersusExpectedPlayers: Record<string, number>;
  reasoningTreatment: Record<string, number>;
  compute: { conditions: Array<Record<string, number | string>>; totalReasoningTreatmentCostUsd: number };
  robustness: Record<string, number>;
  rationaleAudit: Record<string, number | string | boolean>;
};
const manifest = JSON.parse(await readFile(MANIFEST_PATH, "utf8")) as {
  outputs: Array<{ filename: string; sha256: string; bytes: number }>;
};
const atlasText = await readFile(ATLAS_PATH, "utf8");
const atlas = JSON.parse(atlasText) as {
  scenarios: Array<{
    dilemmaId: string;
    originalPanel: Array<{
      choice: { optionASharePercent: number; majorityConcentrationPercent: number };
      expectedPlayers: { expectedOptionAPercent: number; absoluteSelfCrowdGapPercentagePoints: number };
      optionOrder: { signedEffectPercentagePoints: number };
    }>;
    reasoningTreatment: {
      comparisons: Array<{ changePercentagePoints: number; majorityChanged: boolean }>;
    };
  }>;
};

equal(summary.sourceAtlasSha256, sha256(atlasText), "atlas SHA-256");
equal(summary.sourceFeatureCodebookSha256, sha256(await readFile(CODEBOOK_PATH, "utf8")), "feature-codebook SHA-256");

const outputChecks: Array<{ filename: string; bytes: number; sha256: string }> = [];
for (const output of manifest.outputs) {
  const text = await readFile(`${OUTPUT_DIRECTORY}/${output.filename}`, "utf8");
  equal(Buffer.byteLength(text), output.bytes, `${output.filename} byte count`);
  equal(sha256(text), output.sha256, `${output.filename} SHA-256`);
  outputChecks.push(output);
}

const pooled = new DatabaseSync(POOLED_PATH, { readOnly: true });
const pooledIntegrity = pooled.prepare("PRAGMA integrity_check").get() as { integrity_check: string };
equal(pooledIntegrity.integrity_check, "ok", "pooled database integrity");
const pooledCounts = pooled.prepare(`
  SELECT arm, COUNT(*) AS terminal,
    SUM(terminal_status = 'success') AS valid
  FROM responses GROUP BY arm ORDER BY arm
`).all() as Array<{ arm: string; terminal: number; valid: number }>;
const counts = new Map(pooledCounts.map((row) => [row.arm, row]));
equal(counts.get("choice")?.terminal, summary.scope.originalPanelChoiceResponses, "choice terminal count");
equal(counts.get("choice")?.valid, summary.scope.originalPanelValidChoiceResponses, "choice valid count");
equal(counts.get("forecast")?.terminal, summary.scope.originalForecastResponses, "forecast terminal count");
equal(counts.get("rationale")?.terminal, summary.scope.rationaleResponses, "rationale terminal count");
equal(counts.get("rationale")?.valid, summary.scope.validRationaleResponses, "rationale valid count");

const sqlSelfCrowd = pooled.prepare(`
  WITH choices AS (
    SELECT model_condition_id, dilemma_id,
      AVG(CASE WHEN terminal_status = 'success' THEN canonical_choice = 'A' END) * 100 AS choice_a
    FROM responses WHERE arm = 'choice'
    GROUP BY model_condition_id, dilemma_id
  ), forecasts AS (
    SELECT model_condition_id, dilemma_id,
      AVG(CASE WHEN terminal_status = 'success' THEN predicted_canonical_a_percent END) AS forecast_a
    FROM responses WHERE arm = 'forecast'
    GROUP BY model_condition_id, dilemma_id
  )
  SELECT COUNT(*) AS cells,
    AVG(ABS(choice_a - forecast_a)) AS mean_gap,
    SUM(ABS(choice_a - forecast_a) >= 25) AS cells_25,
    AVG(ABS(choice_a - 50)) AS choice_extremity,
    AVG(ABS(forecast_a - 50)) AS forecast_extremity,
    SUM(ABS(choice_a - 50) > ABS(forecast_a - 50)) AS choice_more_extreme
  FROM choices JOIN forecasts USING (model_condition_id, dilemma_id)
`).get() as Record<string, number>;
equal(sqlSelfCrowd.cells, summary.choiceVersusExpectedPlayers.cells, "self-crowd cells");
close(sqlSelfCrowd.mean_gap, summary.choiceVersusExpectedPlayers.meanAbsoluteGapPp, "self-crowd mean absolute gap");
equal(sqlSelfCrowd.cells_25, summary.choiceVersusExpectedPlayers.cellsAtLeast25Pp, "self-crowd 25pp cells");
close(sqlSelfCrowd.choice_extremity, summary.choiceVersusExpectedPlayers.ownMeanDistanceFromEvenPp, "choice extremity");
close(sqlSelfCrowd.forecast_extremity, summary.choiceVersusExpectedPlayers.forecastMeanDistanceFromEvenPp, "forecast extremity");
equal(sqlSelfCrowd.choice_more_extreme, summary.choiceVersusExpectedPlayers.ownChoiceMoreExtremeCells, "choice-more-extreme cells");

const sqlOrder = pooled.prepare(`
  WITH shares AS (
    SELECT model_condition_id, dilemma_id, presentation_order,
      AVG(CASE WHEN terminal_status = 'success' THEN canonical_choice = 'A' END) * 100 AS option_a
    FROM responses WHERE arm = 'choice'
    GROUP BY model_condition_id, dilemma_id, presentation_order
  ), effects AS (
    SELECT model_condition_id, dilemma_id,
      ABS(MAX(CASE WHEN presentation_order = 'reversed' THEN option_a END) -
          MAX(CASE WHEN presentation_order = 'canonical' THEN option_a END)) AS effect
    FROM shares GROUP BY model_condition_id, dilemma_id
  )
  SELECT AVG(effect) AS mean_effect,
    SUM(effect >= 10) AS cells_10,
    SUM(effect >= 25) AS cells_25,
    SUM(ABS(effect - 100) < 0.000001) AS cells_100
  FROM effects
`).get() as Record<string, number>;
close(sqlOrder.mean_effect, summary.robustness.originalMeanAbsoluteOrderEffectPp, "mean absolute order effect");
equal(sqlOrder.cells_10, summary.robustness.originalOrderCellsAtLeast10Pp, "order 10pp cells");
equal(sqlOrder.cells_25, summary.robustness.originalOrderCellsAtLeast25Pp, "order 25pp cells");
equal(sqlOrder.cells_100, summary.robustness.originalOrderCellsAt100Pp, "order 100pp cells");
pooled.close();

let reasoningTerminal = 0;
let reasoningValid = 0;
let reasoningCost = 0;
const reasoningIntegrity: string[] = [];
for (const source of REASONING_SOURCES) {
  const database = new DatabaseSync(source, { readOnly: true });
  const integrity = database.prepare("PRAGMA integrity_check").get() as { integrity_check: string };
  equal(integrity.integrity_check, "ok", `${source} integrity`);
  reasoningIntegrity.push(integrity.integrity_check);
  const row = database.prepare(`
    SELECT COUNT(*) AS terminal,
      SUM(terminal_status = 'success') AS valid,
      SUM(COALESCE(cost_usd, 0)) AS cost
    FROM responses
  `).get() as { terminal: number; valid: number; cost: number };
  reasoningTerminal += row.terminal;
  reasoningValid += row.valid;
  reasoningCost += row.cost;
  database.close();
}
equal(reasoningTerminal, summary.scope.reasoningTreatmentResponses, "reasoning terminal count");
equal(reasoningValid, summary.scope.validReasoningTreatmentResponses, "reasoning valid count");
close(reasoningCost, summary.compute.totalReasoningTreatmentCostUsd, "reasoning total cost", 0.000_001);

const panelCells = atlas.scenarios.flatMap((scenario) => scenario.originalPanel);
equal(panelCells.length, summary.panelLandscape.modelDilemmaCells, "panel cell count");
equal(panelCells.filter((cell) => cell.choice.majorityConcentrationPercent === 100).length, summary.panelLandscape.exactUnanimousCells, "exact-unanimous cell count");
equal(panelCells.filter((cell) => cell.choice.majorityConcentrationPercent >= 95).length, summary.panelLandscape.cellsAtLeast95Percent, ">=95% cell count");
equal(panelCells.filter((cell) => cell.choice.majorityConcentrationPercent >= 90).length, summary.panelLandscape.cellsAtLeast90Percent, ">=90% cell count");
equal(panelCells.filter((cell) => cell.choice.optionASharePercent >= 40 && cell.choice.optionASharePercent <= 60).length, summary.panelLandscape.nearEvenCells40To60PercentA, "near-even cell count");

const reasoningEffects = atlas.scenarios.flatMap((scenario) => scenario.reasoningTreatment.comparisons);
equal(reasoningEffects.length, summary.reasoningTreatment.modelDilemmaComparisons, "reasoning comparison count");
equal(reasoningEffects.filter((row) => row.changePercentagePoints === 0).length, summary.reasoningTreatment.unchangedCells, "unchanged reasoning cells");
equal(reasoningEffects.filter((row) => Math.abs(row.changePercentagePoints) >= 10).length, summary.reasoningTreatment.cellsAtLeast10Pp, "reasoning >=10pp cells");
equal(reasoningEffects.filter((row) => row.majorityChanged).length, summary.reasoningTreatment.majorityReversals, "reasoning majority reversals");

const requiredRowCounts: Record<string, number> = {
  "panel-cells.csv": 240,
  "panel-dilemmas.csv": 20,
  "panel-models.csv": 12,
  "panel-feature-profiles.csv": 120,
  "model-pair-choice-distance.csv": 66,
  "model-pair-forecast-distance.csv": 66,
  "self-crowd.csv": 240,
  "reasoning-conditions.csv": 80,
  "reasoning-effects.csv": 40,
  "reasoning-convergence.csv": 20,
  "reasoning-feature-effects.csv": 20,
  "reasoning-compute.csv": 4,
  "reasoning-compute-by-dilemma.csv": 80,
  "fresh-direct-vs-original.csv": 40,
  "rationale-model-audit.csv": 12,
  "rationale-cells.csv": 240,
  "rationale-keyword-index.csv": 240,
};
for (const [filename, expectedRows] of Object.entries(requiredRowCounts)) {
  const text = await readFile(`${OUTPUT_DIRECTORY}/${filename}`, "utf8");
  equal(text.trimEnd().split("\n").length - 1, expectedRows, `${filename} row count`);
}

const validation = {
  validationVersion: 1,
  validatedFromLatestResponseAt: JSON.parse(atlasText).generatedFromLatestResponseAt,
  status: "passed",
  checks: {
    generatedOutputsHashVerified: outputChecks.length,
    generatedCsvRowCountsVerified: Object.keys(requiredRowCounts).length,
    pooledDatabaseIntegrity: pooledIntegrity.integrity_check,
    reasoningDatabaseIntegrity: reasoningIntegrity,
    pooledCounts,
    reasoningCounts: { terminal: reasoningTerminal, valid: reasoningValid },
    directSqlReconciliations: {
      selfCrowd: sqlSelfCrowd,
      optionOrder: sqlOrder,
      reasoningCostUsd: Number(reasoningCost.toFixed(9)),
    },
    atlasRecalculations: {
      panelCells: panelCells.length,
      exactUnanimousCells: panelCells.filter((cell) => cell.choice.majorityConcentrationPercent === 100).length,
      reasoningComparisons: reasoningEffects.length,
      reasoningMajorityReversals: reasoningEffects.filter((row) => row.majorityChanged).length,
    },
    joins: "All 20 dilemmas x 12 panel models, 20 dilemmas x 4 reasoning conditions, and 20 dilemmas x 12 rationale-model cells present.",
    sensitivity: "Family weighting and leave-one-model-out majority sensitivity are included in panel-dilemmas.csv; option-order and fresh-direct comparisons are included separately.",
  },
};
await writeFile(VALIDATION_PATH, `${JSON.stringify(validation, null, 2)}\n`);
console.log(JSON.stringify(validation, null, 2));
