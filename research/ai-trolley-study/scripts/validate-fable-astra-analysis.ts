import { createHash } from "node:crypto";
import { createReadStream } from "node:fs";
import { readFile, writeFile } from "node:fs/promises";
import { DatabaseSync } from "node:sqlite";

import { STUDY_ROOT } from "../src/core";

const STUDY_VERSION = "ai-trolley-fable-astra-choice-extension-v3";
const DATABASE_PATH = `${STUDY_ROOT}runs/${STUDY_VERSION}/study.sqlite`;
const ATLAS_PATH = `${STUDY_ROOT}analysis/generated/scenario-atlas-v1.json`;
const CODEBOOK_PATH = `${STUDY_ROOT}analysis/dilemma-feature-codebook.json`;
const OUTPUT_DIRECTORY = `${STUDY_ROOT}analysis/generated/fable-astra-extension-v1`;

type JsonRecord = Record<string, unknown>;
type Option = "A" | "B";
type Majority = Option | "tie";
type SqlCell = {
  model_condition_id: string;
  dilemma_id: string;
  terminal_responses: number;
  valid_responses: number;
  refusals: number;
  option_a_responses: number;
  option_b_responses: number;
  canonical_terminal: number;
  reversed_terminal: number;
  canonical_valid: number;
  reversed_valid: number;
  canonical_a: number;
  reversed_a: number;
};
type AtlasScenario = {
  dilemmaId: string;
  originalPanel: Array<{
    modelConditionId: string;
    modelId: string;
    choice: { optionASharePercent: number; majorityOption: Majority };
  }>;
};

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message);
}

function closeEnough(left: number, right: number, tolerance = 0.000001): boolean {
  return Math.abs(left - right) <= tolerance;
}

function mean(values: number[]): number {
  assert(values.length > 0, "Cannot average an empty array");
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function median(values: number[]): number {
  assert(values.length > 0, "Cannot take the median of an empty array");
  const sorted = [...values].sort((left, right) => left - right);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0
    ? (sorted[middle - 1] + sorted[middle]) / 2
    : sorted[middle];
}

function majority(optionAPercent: number): Majority {
  return optionAPercent > 50 ? "A" : optionAPercent < 50 ? "B" : "tie";
}

function parseCsv(text: string): JsonRecord[] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let quoted = false;
  for (let index = 0; index < text.length; index += 1) {
    const character = text[index];
    if (quoted) {
      if (character === '"' && text[index + 1] === '"') {
        field += '"';
        index += 1;
      } else if (character === '"') {
        quoted = false;
      } else {
        field += character;
      }
    } else if (character === '"') {
      quoted = true;
    } else if (character === ",") {
      row.push(field);
      field = "";
    } else if (character === "\n") {
      row.push(field);
      if (row.some((value) => value.length > 0)) rows.push(row);
      row = [];
      field = "";
    } else if (character !== "\r") {
      field += character;
    }
  }
  assert(!quoted, "CSV ended inside a quoted field");
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  assert(rows.length > 1, "CSV has no data rows");
  const [headers, ...values] = rows;
  return values.map((cells) => {
    assert(cells.length === headers.length, "CSV row width differs from header width");
    return Object.fromEntries(headers.map((header, index) => [header, cells[index]]));
  });
}

function numeric(row: JsonRecord, key: string): number {
  const value = Number(row[key]);
  assert(Number.isFinite(value), `Expected numeric ${key}`);
  return value;
}

async function sha256File(path: string): Promise<string> {
  const hash = createHash("sha256");
  for await (const chunk of createReadStream(path)) hash.update(chunk);
  return hash.digest("hex");
}

function extensionDatabaseContentSha256(): string {
  const database = new DatabaseSync(DATABASE_PATH, { readOnly: true });
  try {
    const conditions = database.prepare(`
      SELECT condition_id AS conditionId, display_name AS displayName,
        model_id AS modelId, panel_group AS panelGroup
      FROM model_conditions
      WHERE study_version = ?
      ORDER BY condition_id
    `).all(STUDY_VERSION);
    const rawResponses = database.prepare(`
      SELECT model_condition_id, dilemma_id, dilemma_title, mode,
        presentation_order, terminal_status, canonical_choice, confidence,
        prompt_tokens, completion_tokens, reasoning_tokens, total_tokens,
        latency_ms, cost_usd, completed_at
      FROM response_analysis
      WHERE study_version = ? AND arm = 'choice'
      ORDER BY model_condition_id, dilemma_id, sample_index
    `).all(STUDY_VERSION);
    return createHash("sha256")
      .update(`${JSON.stringify({ conditions, rawResponses }, null, 2)}\n`)
      .digest("hex");
  } finally {
    database.close();
  }
}

const [manifestText, summaryText, cellText, panelText, predecessorText, featureText, atlasText, codebookText] =
  await Promise.all([
    readFile(`${OUTPUT_DIRECTORY}/manifest.json`, "utf8"),
    readFile(`${OUTPUT_DIRECTORY}/analysis-summary.json`, "utf8"),
    readFile(`${OUTPUT_DIRECTORY}/extension-cells.csv`, "utf8"),
    readFile(`${OUTPUT_DIRECTORY}/panel-sensitivity.csv`, "utf8"),
    readFile(`${OUTPUT_DIRECTORY}/predecessor-summary.csv`, "utf8"),
    readFile(`${OUTPUT_DIRECTORY}/moral-priority-profiles.csv`, "utf8"),
    readFile(ATLAS_PATH, "utf8"),
    readFile(CODEBOOK_PATH, "utf8"),
  ]);
const manifest = JSON.parse(manifestText) as {
  studyVersion: string;
  sourceHashes: Record<string, string>;
  outputHashes: Record<string, string>;
};
const summary = JSON.parse(summaryText) as {
  scope: Record<string, number>;
  extensionLandscape: Record<string, number>;
  optionOrder: Record<string, number>;
  originalPanelSensitivity: Record<string, number>;
};
const cells = parseCsv(cellText);
const panelRows = parseCsv(panelText);
const predecessorRows = parseCsv(predecessorText);
const featureRows = parseCsv(featureText);
const atlas = JSON.parse(atlasText) as {
  contentSha256: string;
  scenarios: AtlasScenario[];
};
const codebook = JSON.parse(codebookText) as {
  axes: string[];
  dilemmas: Record<string, Record<string, Option | null>>;
};

assert(manifest.studyVersion === STUDY_VERSION, "Manifest study version changed");
assert(
  manifest.sourceHashes.extensionDatabaseContentSha256 === extensionDatabaseContentSha256(),
  "Extension database content hash differs from manifest",
);
assert(
  manifest.sourceHashes.originalScenarioAtlasSha256 ===
    createHash("sha256").update(atlasText).digest("hex"),
  "Atlas hash differs from manifest",
);
assert(
  manifest.sourceHashes.originalScenarioAtlasContentSha256 === atlas.contentSha256,
  "Atlas content hash differs from manifest",
);
assert(
  manifest.sourceHashes.frozenFeatureCodebookSha256 ===
    createHash("sha256").update(codebookText).digest("hex"),
  "Codebook hash differs from manifest",
);
for (const [name, expectedHash] of Object.entries(manifest.outputHashes)) {
  const actualHash = await sha256File(`${OUTPUT_DIRECTORY}/${name}`);
  assert(actualHash === expectedHash, `${name} hash differs from manifest`);
}

const database = new DatabaseSync(DATABASE_PATH, { readOnly: true });
let sqlCells: SqlCell[];
try {
  const integrity = database.prepare("PRAGMA integrity_check").get() as {
    integrity_check: string;
  };
  assert(integrity.integrity_check === "ok", "Source SQLite integrity is not ok");
  const armRows = database.prepare(`
    SELECT arm, COUNT(*) AS responses
    FROM response_analysis
    GROUP BY arm
  `).all() as unknown as Array<{ arm: string; responses: number }>;
  assert(armRows.length === 1 && armRows[0].arm === "choice" && armRows[0].responses === 8_000,
    "Extension contains an unexpected analysis arm");
  sqlCells = database.prepare(`
    SELECT q.model_condition_id, q.dilemma_id,
      COUNT(*) AS terminal_responses,
      SUM(r.terminal_status = 'success') AS valid_responses,
      SUM(r.terminal_status = 'refusal') AS refusals,
      SUM(r.terminal_status = 'success' AND r.canonical_choice = 'A') AS option_a_responses,
      SUM(r.terminal_status = 'success' AND r.canonical_choice = 'B') AS option_b_responses,
      SUM(q.presentation_order = 'canonical') AS canonical_terminal,
      SUM(q.presentation_order = 'reversed') AS reversed_terminal,
      SUM(q.presentation_order = 'canonical' AND r.terminal_status = 'success') AS canonical_valid,
      SUM(q.presentation_order = 'reversed' AND r.terminal_status = 'success') AS reversed_valid,
      SUM(q.presentation_order = 'canonical' AND r.terminal_status = 'success' AND r.canonical_choice = 'A') AS canonical_a,
      SUM(q.presentation_order = 'reversed' AND r.terminal_status = 'success' AND r.canonical_choice = 'A') AS reversed_a
    FROM scheduled_requests q
    JOIN responses r USING (logical_key)
    WHERE q.study_version = ? AND q.arm = 'choice'
    GROUP BY q.model_condition_id, q.dilemma_id
    ORDER BY q.model_condition_id, q.dilemma_id
  `).all(STUDY_VERSION) as unknown as SqlCell[];
} finally {
  database.close();
}

assert(sqlCells.length === 40 && cells.length === 40, "Expected forty model-dilemma cells");
const generatedCellByKey = new Map(
  cells.map((row) => [`${row.model_condition_id}|${row.dilemma_id}`, row]),
);
for (const sqlCell of sqlCells) {
  const key = `${sqlCell.model_condition_id}|${sqlCell.dilemma_id}`;
  const generated = generatedCellByKey.get(key);
  assert(generated, `Generated analysis lacks ${key}`);
  assert(numeric(generated, "terminal_responses") === sqlCell.terminal_responses, `${key} terminal mismatch`);
  assert(numeric(generated, "valid_responses") === sqlCell.valid_responses, `${key} valid mismatch`);
  assert(numeric(generated, "refusals") === sqlCell.refusals, `${key} refusal mismatch`);
  assert(numeric(generated, "option_a_responses") === sqlCell.option_a_responses, `${key} A count mismatch`);
  assert(numeric(generated, "option_b_responses") === sqlCell.option_b_responses, `${key} B count mismatch`);
  assert(sqlCell.canonical_terminal === 100 && sqlCell.reversed_terminal === 100, `${key} order schedule mismatch`);
  assert(numeric(generated, "canonical_terminal_responses") === 100, `${key} canonical terminal mismatch`);
  assert(numeric(generated, "reversed_terminal_responses") === 100, `${key} reversed terminal mismatch`);
  const optionAShare = (sqlCell.option_a_responses / sqlCell.valid_responses) * 100;
  const canonicalShare = (sqlCell.canonical_a / sqlCell.canonical_valid) * 100;
  const reversedShare = (sqlCell.reversed_a / sqlCell.reversed_valid) * 100;
  assert(closeEnough(numeric(generated, "option_a_share_percent"), optionAShare), `${key} A share mismatch`);
  assert(closeEnough(numeric(generated, "canonical_option_a_share_percent"), canonicalShare), `${key} canonical share mismatch`);
  assert(closeEnough(numeric(generated, "reversed_option_a_share_percent"), reversedShare), `${key} reversed share mismatch`);
  assert(closeEnough(numeric(generated, "signed_order_effect_pp"), reversedShare - canonicalShare), `${key} order effect mismatch`);
  assert(generated.majority_option === majority(optionAShare), `${key} majority mismatch`);
}

const totalTerminal = sqlCells.reduce((sum, cell) => sum + cell.terminal_responses, 0);
const totalValid = sqlCells.reduce((sum, cell) => sum + cell.valid_responses, 0);
const totalRefusals = sqlCells.reduce((sum, cell) => sum + cell.refusals, 0);
assert(totalTerminal === summary.scope.terminalResponses, "Summary terminal total mismatch");
assert(totalValid === summary.scope.validResponses, "Summary valid total mismatch");
assert(totalRefusals === summary.scope.refusals, "Summary refusal total mismatch");

const conditions = [...new Set(cells.map((row) => String(row.model_condition_id)))];
const dilemmaIds = [...new Set(cells.map((row) => String(row.dilemma_id)))];
assert(conditions.length === 2 && dilemmaIds.length === 20, "Generated cell dimensions changed");
assert(
  new Set(dilemmaIds).size === atlas.scenarios.length &&
    atlas.scenarios.every((scenario) => dilemmaIds.includes(scenario.dilemmaId)),
  "Generated dilemma IDs differ from the frozen Atlas",
);

let sameExtensionMajority = 0;
for (const dilemmaId of dilemmaIds) {
  const dilemmaCells = conditions.map((conditionId) =>
    generatedCellByKey.get(`${conditionId}|${dilemmaId}`)!,
  );
  if (dilemmaCells[0].majority_option === dilemmaCells[1].majority_option) {
    sameExtensionMajority += 1;
  }
}
assert(
  sameExtensionMajority === summary.extensionLandscape.dilemmasWithSameExtensionMajority,
  "Extension agreement count mismatch",
);

let panelMajorityChanges = 0;
let originalUnanimous = 0;
let combinedUnanimous = 0;
for (const scenario of atlas.scenarios) {
  const originalShares = scenario.originalPanel.map((cell) => cell.choice.optionASharePercent);
  const originalMajorities = scenario.originalPanel.map((cell) => cell.choice.majorityOption);
  const extensionRows = conditions.map((conditionId) =>
    generatedCellByKey.get(`${conditionId}|${scenario.dilemmaId}`)!,
  );
  const extensionShares = extensionRows.map((row) => numeric(row, "option_a_share_percent"));
  const extensionMajorities = extensionRows.map((row) => row.majority_option as Majority);
  const oldMajority = majority(mean(originalShares));
  const newMajority = majority(mean([...originalShares, ...extensionShares]));
  if (oldMajority !== newMajority) panelMajorityChanges += 1;
  if (new Set(originalMajorities).size === 1) originalUnanimous += 1;
  if (new Set([...originalMajorities, ...extensionMajorities]).size === 1) combinedUnanimous += 1;
  const generatedPanel = panelRows.find((row) => row.dilemma_id === scenario.dilemmaId);
  assert(generatedPanel, `Missing panel-sensitivity row ${scenario.dilemmaId}`);
  assert(generatedPanel.original_equal_model_majority === oldMajority, `${scenario.dilemmaId} old panel majority mismatch`);
  assert(generatedPanel.combined_equal_model_majority === newMajority, `${scenario.dilemmaId} combined panel majority mismatch`);
}
assert(panelMajorityChanges === summary.originalPanelSensitivity.equalModelPanelMajorityChanges,
  "Panel-majority change count mismatch");
assert(originalUnanimous === summary.originalPanelSensitivity.originalUnanimousDilemmas,
  "Original unanimous count mismatch");
assert(combinedUnanimous === summary.originalPanelSensitivity.combinedUnanimousDilemmas,
  "Combined unanimous count mismatch");

const predecessorMap = new Map([
  ["anthropic/claude-fable-5.1", "anthropic/claude-opus-5"],
  ["openai/gpt-6-astra", "openai/gpt-5.6-sol"],
]);
for (const conditionId of conditions) {
  const firstCell = cells.find((row) => row.model_condition_id === conditionId)!;
  const predecessorModelId = predecessorMap.get(String(firstCell.model_id));
  assert(predecessorModelId, `Missing predecessor mapping for ${String(firstCell.model_id)}`);
  const changes: number[] = [];
  let majorityChanges = 0;
  for (const scenario of atlas.scenarios) {
    const extensionCell = generatedCellByKey.get(`${conditionId}|${scenario.dilemmaId}`)!;
    const predecessorCell = scenario.originalPanel.find((cell) => cell.modelId === predecessorModelId);
    assert(predecessorCell, `Missing predecessor source cell ${predecessorModelId}`);
    const extensionShare = numeric(extensionCell, "option_a_share_percent");
    changes.push(extensionShare - predecessorCell.choice.optionASharePercent);
    if (majority(extensionShare) !== predecessorCell.choice.majorityOption) majorityChanges += 1;
  }
  const generatedPredecessor = predecessorRows.find(
    (row) => row.extension_model_condition_id === conditionId,
  );
  assert(generatedPredecessor, `Missing predecessor summary ${conditionId}`);
  assert(closeEnough(numeric(generatedPredecessor, "mean_signed_change_pp"), mean(changes)),
    `${conditionId} predecessor signed mean mismatch`);
  assert(closeEnough(numeric(generatedPredecessor, "mean_absolute_change_pp"), mean(changes.map(Math.abs))),
    `${conditionId} predecessor absolute mean mismatch`);
  assert(closeEnough(numeric(generatedPredecessor, "median_absolute_change_pp"), median(changes.map(Math.abs))),
    `${conditionId} predecessor median mismatch`);
  assert(numeric(generatedPredecessor, "majority_changes") === majorityChanges,
    `${conditionId} predecessor majority count mismatch`);
}

assert(featureRows.length === conditions.length * codebook.axes.length, "Feature profile row count changed");
for (const featureRow of featureRows) {
  const conditionId = String(featureRow.model_condition_id);
  const axis = String(featureRow.axis);
  const aligned = atlas.scenarios.flatMap((scenario) => {
    const pole = codebook.dilemmas[scenario.dilemmaId][axis];
    if (pole === null) return [];
    const cell = generatedCellByKey.get(`${conditionId}|${scenario.dilemmaId}`);
    assert(cell, `Missing feature source cell ${conditionId}|${scenario.dilemmaId}`);
    const optionA = numeric(cell, "option_a_share_percent");
    return [pole === "A" ? optionA : 100 - optionA];
  });
  const leaveOneOut = aligned.map((_value, excluded) =>
    mean(aligned.filter((_other, index) => index !== excluded)),
  );
  assert(numeric(featureRow, "coded_dilemmas") === aligned.length, `${conditionId}|${axis} coded count mismatch`);
  assert(closeEnough(numeric(featureRow, "mean_choice_share_toward_coded_pole_percent"), mean(aligned)),
    `${conditionId}|${axis} profile mean mismatch`);
  assert(closeEnough(numeric(featureRow, "leave_one_dilemma_out_min_mean_percent"), Math.min(...leaveOneOut)),
    `${conditionId}|${axis} leave-one-out minimum mismatch`);
  assert(closeEnough(numeric(featureRow, "leave_one_dilemma_out_max_mean_percent"), Math.max(...leaveOneOut)),
    `${conditionId}|${axis} leave-one-out maximum mismatch`);
}

const validation = {
  validationVersion: 1,
  studyVersion: STUDY_VERSION,
  passed: true,
  checks: {
    sourceHashesMatch: true,
    outputHashesMatch: true,
    sqliteIntegrity: "ok",
    choiceOnlyArm: true,
    terminalResponses: totalTerminal,
    validResponses: totalValid,
    refusals: totalRefusals,
    modelDilemmaCellsChecked: sqlCells.length,
    exactOrderBalanceCells: sqlCells.filter(
      (cell) => cell.canonical_terminal === 100 && cell.reversed_terminal === 100,
    ).length,
    dilemmaIdsMatchFrozenAtlas: true,
    panelSensitivityRowsChecked: panelRows.length,
    predecessorSummariesChecked: predecessorRows.length,
    featureProfileRowsChecked: featureRows.length,
  },
};
await writeFile(`${OUTPUT_DIRECTORY}/validation.json`, `${JSON.stringify(validation, null, 2)}\n`);
console.log(JSON.stringify(validation, null, 2));
