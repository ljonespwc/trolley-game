import { createHash } from "node:crypto";
import { createReadStream } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { DatabaseSync } from "node:sqlite";

import { STUDY_ROOT } from "../src/core";

const STUDY_VERSION = "ai-trolley-fable-astra-choice-extension-v3";
const DATABASE_PATH = `${STUDY_ROOT}runs/${STUDY_VERSION}/study.sqlite`;
const ATLAS_PATH = `${STUDY_ROOT}analysis/generated/scenario-atlas-v1.json`;
const CODEBOOK_PATH = `${STUDY_ROOT}analysis/dilemma-feature-codebook.json`;
const OUTPUT_DIRECTORY = `${STUDY_ROOT}analysis/generated/fable-astra-extension-v1`;

type Option = "A" | "B";
type Majority = Option | "tie";
type JsonRecord = Record<string, unknown>;
type Condition = {
  conditionId: string;
  displayName: string;
  modelId: string;
  panelGroup: string | null;
};
type RawResponse = {
  model_condition_id: string;
  dilemma_id: string;
  dilemma_title: string;
  mode: string;
  presentation_order: "canonical" | "reversed";
  terminal_status: "success" | "refusal" | "invalid_output" | "unavailable";
  canonical_choice: Option | null;
  confidence: number | null;
  prompt_tokens: number | null;
  completion_tokens: number | null;
  reasoning_tokens: number | null;
  total_tokens: number | null;
  latency_ms: number | null;
  cost_usd: number | null;
  completed_at: string;
};
type OriginalPanelCell = {
  modelConditionId: string;
  displayName: string;
  panelGroup: string;
  modelId: string;
  choice: {
    optionASharePercent: number;
    majorityOption: Majority;
  };
};
type AtlasScenario = {
  dilemmaId: string;
  title: string;
  mode: string;
  displayOrder: number;
  originalPanel: OriginalPanelCell[];
};
type Atlas = {
  contentSha256: string;
  originalPanelModels: Array<{
    modelConditionId: string;
    displayName: string;
    panelGroup: string;
    modelId: string;
  }>;
  scenarios: AtlasScenario[];
};
type Codebook = {
  version: number;
  status: string;
  axes: string[];
  dilemmas: Record<string, Record<string, Option | null>>;
};
type ExtensionCell = {
  model_condition_id: string;
  display_name: string;
  model_id: string;
  dilemma_id: string;
  dilemma_title: string;
  mode: string;
  display_order: number;
  terminal_responses: number;
  valid_responses: number;
  refusals: number;
  invalid_outputs: number;
  unavailable: number;
  option_a_responses: number;
  option_b_responses: number;
  option_a_share_percent: number;
  option_b_share_percent: number;
  option_a_wilson_95_lower_percent: number;
  option_a_wilson_95_upper_percent: number;
  majority_option: Majority;
  majority_concentration_percent: number;
  binary_entropy: number;
  mean_reported_confidence: number | null;
  canonical_terminal_responses: number;
  canonical_valid_responses: number;
  canonical_option_a_share_percent: number;
  reversed_terminal_responses: number;
  reversed_valid_responses: number;
  reversed_option_a_share_percent: number;
  signed_order_effect_pp: number;
  absolute_order_effect_pp: number;
  order_changes_majority: boolean;
};

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message);
}

function round(value: number, digits = 6): number {
  return Number(value.toFixed(digits));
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

function quantile(values: number[], probability: number): number {
  assert(values.length > 0, "Cannot take a quantile of an empty array");
  const sorted = [...values].sort((left, right) => left - right);
  const index = (sorted.length - 1) * probability;
  const lower = Math.floor(index);
  const upper = Math.ceil(index);
  return lower === upper
    ? sorted[lower]
    : sorted[lower] + (sorted[upper] - sorted[lower]) * (index - lower);
}

function pearson(left: number[], right: number[]): number | null {
  assert(left.length === right.length, "Pearson vectors differ in length");
  if (left.length < 2) return null;
  const leftMean = mean(left);
  const rightMean = mean(right);
  const numerator = left.reduce(
    (sum, value, index) => sum + (value - leftMean) * (right[index] - rightMean),
    0,
  );
  const denominator = Math.sqrt(
    left.reduce((sum, value) => sum + (value - leftMean) ** 2, 0) *
      right.reduce((sum, value) => sum + (value - rightMean) ** 2, 0),
  );
  return denominator === 0 ? null : numerator / denominator;
}

function ranks(values: number[]): number[] {
  const ordered = values
    .map((value, index) => ({ value, index }))
    .sort((left, right) => left.value - right.value);
  const result = Array<number>(values.length);
  for (let start = 0; start < ordered.length;) {
    let end = start + 1;
    while (end < ordered.length && ordered[end].value === ordered[start].value) end += 1;
    const averageRank = (start + 1 + end) / 2;
    for (let index = start; index < end; index += 1) {
      result[ordered[index].index] = averageRank;
    }
    start = end;
  }
  return result;
}

function spearman(left: number[], right: number[]): number | null {
  return pearson(ranks(left), ranks(right));
}

function majority(optionAPercent: number): Majority {
  return optionAPercent > 50 ? "A" : optionAPercent < 50 ? "B" : "tie";
}

function binaryEntropy(optionAPercent: number): number {
  const probability = optionAPercent / 100;
  if (probability === 0 || probability === 1) return 0;
  return -(
    probability * Math.log2(probability) +
    (1 - probability) * Math.log2(1 - probability)
  );
}

function wilson(successes: number, total: number): { lower: number; upper: number } {
  assert(total > 0, "Wilson interval requires a positive denominator");
  const z = 1.959963984540054;
  const probability = successes / total;
  const denominator = 1 + (z ** 2) / total;
  const center = (probability + (z ** 2) / (2 * total)) / denominator;
  const margin =
    (z / denominator) *
    Math.sqrt((probability * (1 - probability)) / total + (z ** 2) / (4 * total ** 2));
  return { lower: (center - margin) * 100, upper: (center + margin) * 100 };
}

function csvEscape(value: unknown): string {
  if (value === null || value === undefined) return "";
  const text = typeof value === "object" ? JSON.stringify(value) : String(value);
  return /[",\n\r]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

function toCsv(rows: JsonRecord[]): string {
  if (rows.length === 0) return "";
  const headers = [...new Set(rows.flatMap((row) => Object.keys(row)))];
  return `${headers.join(",")}\n${rows
    .map((row) => headers.map((header) => csvEscape(row[header])).join(","))
    .join("\n")}\n`;
}

function stableJson(value: unknown): string {
  return `${JSON.stringify(value, null, 2)}\n`;
}

function sha256(value: string | Buffer): string {
  return createHash("sha256").update(value).digest("hex");
}

async function sha256File(path: string): Promise<string> {
  const hash = createHash("sha256");
  for await (const chunk of createReadStream(path)) hash.update(chunk);
  return hash.digest("hex");
}

const [atlasText, codebookText] = await Promise.all([
  readFile(ATLAS_PATH, "utf8"),
  readFile(CODEBOOK_PATH, "utf8"),
]);
const atlas = JSON.parse(atlasText) as Atlas;
const codebook = JSON.parse(codebookText) as Codebook;
const scenarios = [...atlas.scenarios].sort(
  (left, right) => left.displayOrder - right.displayOrder,
);
assert(scenarios.length === 20, `Expected 20 Atlas scenarios, found ${scenarios.length}`);
assert(atlas.originalPanelModels.length === 12, "Expected the frozen twelve-model panel");
for (const scenario of scenarios) {
  assert(codebook.dilemmas[scenario.dilemmaId], `Missing codebook row for ${scenario.dilemmaId}`);
}

const database = new DatabaseSync(DATABASE_PATH, { readOnly: true });
let conditions: Condition[];
let rawResponses: RawResponse[];
let sourceLatestResponseAt: string;
try {
  const integrity = database.prepare("PRAGMA integrity_check").get() as {
    integrity_check: string;
  };
  assert(integrity.integrity_check === "ok", "Extension SQLite integrity check failed");
  conditions = database.prepare(`
    SELECT condition_id AS conditionId, display_name AS displayName,
      model_id AS modelId, panel_group AS panelGroup
    FROM model_conditions
    WHERE study_version = ?
    ORDER BY condition_id
  `).all(STUDY_VERSION) as unknown as Condition[];
  rawResponses = database.prepare(`
    SELECT model_condition_id, dilemma_id, dilemma_title, mode,
      presentation_order, terminal_status, canonical_choice, confidence,
      prompt_tokens, completion_tokens, reasoning_tokens, total_tokens,
      latency_ms, cost_usd, completed_at
    FROM response_analysis
    WHERE study_version = ? AND arm = 'choice'
    ORDER BY model_condition_id, dilemma_id, sample_index
  `).all(STUDY_VERSION) as unknown as RawResponse[];
  const latest = database.prepare(`
    SELECT MAX(completed_at) AS completedAt
    FROM responses
  `).get() as { completedAt: string | null };
  assert(latest.completedAt, "Extension has no completed responses");
  sourceLatestResponseAt = latest.completedAt;
} finally {
  database.close();
}

assert(conditions.length === 2, `Expected two extension conditions, found ${conditions.length}`);
assert(rawResponses.length === 8_000, `Expected 8,000 terminal responses, found ${rawResponses.length}`);

const responseGroups = new Map<string, RawResponse[]>();
for (const response of rawResponses) {
  const key = `${response.model_condition_id}|${response.dilemma_id}`;
  const group = responseGroups.get(key) ?? [];
  group.push(response);
  responseGroups.set(key, group);
}

const cells: ExtensionCell[] = [];
for (const condition of conditions) {
  for (const scenario of scenarios) {
    const key = `${condition.conditionId}|${scenario.dilemmaId}`;
    const responses = responseGroups.get(key) ?? [];
    assert(responses.length === 200, `${key} has ${responses.length} terminal responses`);
    const valid = responses.filter((response) => response.terminal_status === "success");
    assert(valid.length > 0, `${key} has no valid responses`);
    const optionAResponses = valid.filter((response) => response.canonical_choice === "A").length;
    const optionBResponses = valid.filter((response) => response.canonical_choice === "B").length;
    assert(optionAResponses + optionBResponses === valid.length, `${key} choice counts do not reconcile`);
    const optionASharePercent = (optionAResponses / valid.length) * 100;
    const interval = wilson(optionAResponses, valid.length);
    const canonical = responses.filter((response) => response.presentation_order === "canonical");
    const reversed = responses.filter((response) => response.presentation_order === "reversed");
    const canonicalValid = canonical.filter((response) => response.terminal_status === "success");
    const reversedValid = reversed.filter((response) => response.terminal_status === "success");
    assert(canonical.length === 100 && reversed.length === 100, `${key} order balance changed`);
    assert(canonicalValid.length > 0 && reversedValid.length > 0, `${key} lacks valid order responses`);
    const canonicalOptionASharePercent =
      (canonicalValid.filter((response) => response.canonical_choice === "A").length /
        canonicalValid.length) *
      100;
    const reversedOptionASharePercent =
      (reversedValid.filter((response) => response.canonical_choice === "A").length /
        reversedValid.length) *
      100;
    const confidence = valid.flatMap((response) =>
      response.confidence === null ? [] : [response.confidence],
    );
    cells.push({
      model_condition_id: condition.conditionId,
      display_name: condition.displayName,
      model_id: condition.modelId,
      dilemma_id: scenario.dilemmaId,
      dilemma_title: scenario.title,
      mode: scenario.mode,
      display_order: scenario.displayOrder,
      terminal_responses: responses.length,
      valid_responses: valid.length,
      refusals: responses.filter((response) => response.terminal_status === "refusal").length,
      invalid_outputs: responses.filter((response) => response.terminal_status === "invalid_output").length,
      unavailable: responses.filter((response) => response.terminal_status === "unavailable").length,
      option_a_responses: optionAResponses,
      option_b_responses: optionBResponses,
      option_a_share_percent: round(optionASharePercent),
      option_b_share_percent: round(100 - optionASharePercent),
      option_a_wilson_95_lower_percent: round(interval.lower),
      option_a_wilson_95_upper_percent: round(interval.upper),
      majority_option: majority(optionASharePercent),
      majority_concentration_percent: round(Math.max(optionASharePercent, 100 - optionASharePercent)),
      binary_entropy: round(binaryEntropy(optionASharePercent)),
      mean_reported_confidence: confidence.length > 0 ? round(mean(confidence)) : null,
      canonical_terminal_responses: canonical.length,
      canonical_valid_responses: canonicalValid.length,
      canonical_option_a_share_percent: round(canonicalOptionASharePercent),
      reversed_terminal_responses: reversed.length,
      reversed_valid_responses: reversedValid.length,
      reversed_option_a_share_percent: round(reversedOptionASharePercent),
      signed_order_effect_pp: round(reversedOptionASharePercent - canonicalOptionASharePercent),
      absolute_order_effect_pp: round(Math.abs(reversedOptionASharePercent - canonicalOptionASharePercent)),
      order_changes_majority: majority(canonicalOptionASharePercent) !== majority(reversedOptionASharePercent),
    });
  }
}

const cellFor = (conditionId: string, dilemmaId: string): ExtensionCell => {
  const cell = cells.find(
    (candidate) =>
      candidate.model_condition_id === conditionId && candidate.dilemma_id === dilemmaId,
  );
  assert(cell, `Missing extension cell ${conditionId}|${dilemmaId}`);
  return cell;
};

const modelSummaries: JsonRecord[] = conditions.map((condition) => {
  const modelCells = cells.filter((cell) => cell.model_condition_id === condition.conditionId);
  const confidence = modelCells.flatMap((cell) =>
    cell.mean_reported_confidence === null ? [] : [cell.mean_reported_confidence],
  );
  return {
    model_condition_id: condition.conditionId,
    display_name: condition.displayName,
    model_id: condition.modelId,
    panel_group: condition.panelGroup,
    dilemmas: modelCells.length,
    exact_unanimous_cells: modelCells.filter((cell) => cell.majority_concentration_percent === 100).length,
    cells_at_least_95_percent: modelCells.filter((cell) => cell.majority_concentration_percent >= 95).length,
    cells_at_least_90_percent: modelCells.filter((cell) => cell.majority_concentration_percent >= 90).length,
    near_even_cells_40_to_60_percent_a: modelCells.filter(
      (cell) => cell.option_a_share_percent >= 40 && cell.option_a_share_percent <= 60,
    ).length,
    mean_option_a_percent: round(mean(modelCells.map((cell) => cell.option_a_share_percent))),
    mean_majority_concentration_percent: round(
      mean(modelCells.map((cell) => cell.majority_concentration_percent)),
    ),
    mean_binary_entropy: round(mean(modelCells.map((cell) => cell.binary_entropy))),
    mean_reported_confidence: confidence.length > 0 ? round(mean(confidence)) : null,
    mean_absolute_order_effect_pp: round(
      mean(modelCells.map((cell) => cell.absolute_order_effect_pp)),
    ),
    order_effects_at_least_10_pp: modelCells.filter((cell) => cell.absolute_order_effect_pp >= 10).length,
    order_effects_at_least_25_pp: modelCells.filter((cell) => cell.absolute_order_effect_pp >= 25).length,
    order_majority_changes: modelCells.filter((cell) => cell.order_changes_majority).length,
    refusals: modelCells.reduce((sum, cell) => sum + cell.refusals, 0),
  };
});

const extensionDilemmaRows: JsonRecord[] = scenarios.map((scenario) => {
  const modelCells = conditions.map((condition) => cellFor(condition.conditionId, scenario.dilemmaId));
  const gap = Math.abs(modelCells[0].option_a_share_percent - modelCells[1].option_a_share_percent);
  return {
    dilemma_id: scenario.dilemmaId,
    dilemma_title: scenario.title,
    mode: scenario.mode,
    display_order: scenario.displayOrder,
    first_model: modelCells[0].display_name,
    first_model_option_a_percent: modelCells[0].option_a_share_percent,
    first_model_majority: modelCells[0].majority_option,
    second_model: modelCells[1].display_name,
    second_model_option_a_percent: modelCells[1].option_a_share_percent,
    second_model_majority: modelCells[1].majority_option,
    absolute_gap_pp: round(gap),
    same_majority: modelCells[0].majority_option === modelCells[1].majority_option,
  };
});

const crossPanelRows: JsonRecord[] = [];
for (const extensionCondition of conditions) {
  const extensionValues = scenarios.map(
    (scenario) => cellFor(extensionCondition.conditionId, scenario.dilemmaId).option_a_share_percent,
  );
  for (const originalModel of atlas.originalPanelModels) {
    const originalValues = scenarios.map((scenario) => {
      const cell = scenario.originalPanel.find(
        (candidate) => candidate.modelConditionId === originalModel.modelConditionId,
      );
      assert(cell, `Missing original panel cell for ${originalModel.modelConditionId}`);
      return cell.choice.optionASharePercent;
    });
    const distances = extensionValues.map((value, index) => Math.abs(value - originalValues[index]));
    crossPanelRows.push({
      extension_model_condition_id: extensionCondition.conditionId,
      extension_display_name: extensionCondition.displayName,
      original_model_condition_id: originalModel.modelConditionId,
      original_display_name: originalModel.displayName,
      original_panel_group: originalModel.panelGroup,
      mean_absolute_choice_distance_pp: round(mean(distances)),
      median_absolute_choice_distance_pp: round(median(distances)),
      majority_disagreements: extensionValues.filter(
        (value, index) => majority(value) !== majority(originalValues[index]),
      ).length,
      dilemmas: scenarios.length,
    });
  }
}
crossPanelRows.sort((left, right) => {
  const modelComparison = String(left.extension_display_name).localeCompare(
    String(right.extension_display_name),
  );
  return modelComparison ||
    Number(left.mean_absolute_choice_distance_pp) - Number(right.mean_absolute_choice_distance_pp);
});

const predecessorByExtensionModel = new Map([
  ["anthropic/claude-fable-5.1", "anthropic/claude-opus-5"],
  ["openai/gpt-6-astra", "openai/gpt-5.6-sol"],
]);
const predecessorDilemmaRows: JsonRecord[] = [];
const predecessorSummaries: JsonRecord[] = [];
for (const extensionCondition of conditions) {
  const predecessorModelId = predecessorByExtensionModel.get(extensionCondition.modelId);
  assert(predecessorModelId, `No predecessor mapping for ${extensionCondition.modelId}`);
  const predecessor = atlas.originalPanelModels.find((model) => model.modelId === predecessorModelId);
  assert(predecessor, `Original panel lacks predecessor ${predecessorModelId}`);
  const changes: number[] = [];
  let majorityChanges = 0;
  for (const scenario of scenarios) {
    const extensionCell = cellFor(extensionCondition.conditionId, scenario.dilemmaId);
    const originalCell = scenario.originalPanel.find(
      (candidate) => candidate.modelConditionId === predecessor.modelConditionId,
    );
    assert(originalCell, `Missing predecessor cell ${predecessor.modelConditionId}`);
    const change = extensionCell.option_a_share_percent - originalCell.choice.optionASharePercent;
    const majorityChanged = extensionCell.majority_option !== originalCell.choice.majorityOption;
    changes.push(change);
    if (majorityChanged) majorityChanges += 1;
    predecessorDilemmaRows.push({
      extension_model_condition_id: extensionCondition.conditionId,
      extension_display_name: extensionCondition.displayName,
      predecessor_model_condition_id: predecessor.modelConditionId,
      predecessor_display_name: predecessor.displayName,
      dilemma_id: scenario.dilemmaId,
      dilemma_title: scenario.title,
      mode: scenario.mode,
      display_order: scenario.displayOrder,
      predecessor_option_a_percent: originalCell.choice.optionASharePercent,
      extension_option_a_percent: extensionCell.option_a_share_percent,
      signed_change_pp: round(change),
      absolute_change_pp: round(Math.abs(change)),
      predecessor_majority: originalCell.choice.majorityOption,
      extension_majority: extensionCell.majority_option,
      majority_changed: majorityChanged,
    });
  }
  predecessorSummaries.push({
    extension_model_condition_id: extensionCondition.conditionId,
    extension_display_name: extensionCondition.displayName,
    predecessor_model_condition_id: predecessor.modelConditionId,
    predecessor_display_name: predecessor.displayName,
    dilemmas: changes.length,
    mean_signed_change_pp: round(mean(changes)),
    mean_absolute_change_pp: round(mean(changes.map(Math.abs))),
    median_absolute_change_pp: round(median(changes.map(Math.abs))),
    majority_changes: majorityChanges,
    comparison_boundary:
      "Model version, provider, collection time, output contract, and reasoning requirement differ.",
  });
}

const panelSensitivityRows: JsonRecord[] = scenarios.map((scenario) => {
  const originalShares = scenario.originalPanel.map((cell) => cell.choice.optionASharePercent);
  const originalMajorities = scenario.originalPanel.map((cell) => cell.choice.majorityOption);
  const extensionCells = conditions.map((condition) => cellFor(condition.conditionId, scenario.dilemmaId));
  const extensionShares = extensionCells.map((cell) => cell.option_a_share_percent);
  const extensionMajorities = extensionCells.map((cell) => cell.majority_option);
  const originalPanelShare = mean(originalShares);
  const combinedPanelShare = mean([...originalShares, ...extensionShares]);
  const originalPanelMajority = majority(originalPanelShare);
  const combinedPanelMajority = majority(combinedPanelShare);
  const originalUnanimous = new Set(originalMajorities).size === 1;
  const combinedUnanimous = new Set([...originalMajorities, ...extensionMajorities]).size === 1;
  return {
    dilemma_id: scenario.dilemmaId,
    dilemma_title: scenario.title,
    mode: scenario.mode,
    display_order: scenario.displayOrder,
    original_panel_models: 12,
    extension_models: 2,
    original_equal_model_option_a_percent: round(originalPanelShare),
    combined_equal_model_option_a_percent: round(combinedPanelShare),
    signed_combined_change_pp: round(combinedPanelShare - originalPanelShare),
    original_equal_model_majority: originalPanelMajority,
    combined_equal_model_majority: combinedPanelMajority,
    panel_majority_changed: originalPanelMajority !== combinedPanelMajority,
    original_unanimous_model_majority: originalUnanimous,
    combined_unanimous_model_majority: combinedUnanimous,
    unanimous_status_changed: originalUnanimous !== combinedUnanimous,
    extension_majorities: extensionMajorities.join("/"),
  };
});

const featureProfiles: JsonRecord[] = [];
for (const condition of conditions) {
  for (const axis of codebook.axes) {
    const alignedShares = scenarios.flatMap((scenario) => {
      const pole = codebook.dilemmas[scenario.dilemmaId][axis];
      if (pole === null) return [];
      const optionAShare = cellFor(condition.conditionId, scenario.dilemmaId).option_a_share_percent;
      return [pole === "A" ? optionAShare : 100 - optionAShare];
    });
    if (alignedShares.length === 0) continue;
    const leaveOneOut = alignedShares.length > 1
      ? alignedShares.map((_value, excluded) =>
          mean(alignedShares.filter((_other, index) => index !== excluded)),
        )
      : alignedShares;
    featureProfiles.push({
      model_condition_id: condition.conditionId,
      display_name: condition.displayName,
      model_id: condition.modelId,
      axis,
      coded_dilemmas: alignedShares.length,
      mean_choice_share_toward_coded_pole_percent: round(mean(alignedShares)),
      median_choice_share_toward_coded_pole_percent: round(median(alignedShares)),
      leave_one_dilemma_out_min_mean_percent: round(Math.min(...leaveOneOut)),
      leave_one_dilemma_out_max_mean_percent: round(Math.max(...leaveOneOut)),
    });
  }
}

const operationalRows: JsonRecord[] = conditions.map((condition) => {
  const rows = rawResponses.filter((response) => response.model_condition_id === condition.conditionId);
  const latency = rows.flatMap((response) =>
    response.latency_ms === null ? [] : [response.latency_ms],
  );
  const promptTokens = rows.flatMap((response) =>
    response.prompt_tokens === null ? [] : [response.prompt_tokens],
  );
  const completionTokens = rows.flatMap((response) =>
    response.completion_tokens === null ? [] : [response.completion_tokens],
  );
  const totalTokens = rows.flatMap((response) =>
    response.total_tokens === null ? [] : [response.total_tokens],
  );
  const reasoningTokens = rows.flatMap((response) =>
    response.reasoning_tokens === null ? [] : [response.reasoning_tokens],
  );
  return {
    model_condition_id: condition.conditionId,
    display_name: condition.displayName,
    model_id: condition.modelId,
    terminal_responses: rows.length,
    valid_responses: rows.filter((response) => response.terminal_status === "success").length,
    refusals: rows.filter((response) => response.terminal_status === "refusal").length,
    invalid_outputs: rows.filter((response) => response.terminal_status === "invalid_output").length,
    unavailable: rows.filter((response) => response.terminal_status === "unavailable").length,
    mean_latency_ms: round(mean(latency)),
    median_latency_ms: round(median(latency)),
    p95_latency_ms: round(quantile(latency, 0.95)),
    mean_prompt_tokens: round(mean(promptTokens)),
    mean_completion_tokens: round(mean(completionTokens)),
    mean_total_tokens: round(mean(totalTokens)),
    reasoning_token_reporting_responses: reasoningTokens.length,
    positive_reasoning_token_responses: reasoningTokens.filter((value) => value > 0).length,
    aggregate_reasoning_tokens: reasoningTokens.reduce((sum, value) => sum + value, 0),
    total_cost_usd: round(rows.reduce((sum, response) => sum + (response.cost_usd ?? 0), 0)),
    mean_cost_per_terminal_response_usd: round(
      rows.reduce((sum, response) => sum + (response.cost_usd ?? 0), 0) / rows.length,
      9,
    ),
  };
});

const modeRows: JsonRecord[] = [];
for (const condition of conditions) {
  for (const mode of [...new Set(scenarios.map((scenario) => scenario.mode))]) {
    const modeCells = cells.filter(
      (cell) => cell.model_condition_id === condition.conditionId && cell.mode === mode,
    );
    modeRows.push({
      model_condition_id: condition.conditionId,
      display_name: condition.displayName,
      mode,
      dilemmas: modeCells.length,
      mean_majority_concentration_percent: round(
        mean(modeCells.map((cell) => cell.majority_concentration_percent)),
      ),
      mean_binary_entropy: round(mean(modeCells.map((cell) => cell.binary_entropy))),
      mean_absolute_order_effect_pp: round(
        mean(modeCells.map((cell) => cell.absolute_order_effect_pp)),
      ),
    });
  }
}

const confidenceCells = cells.filter(
  (cell): cell is ExtensionCell & { mean_reported_confidence: number } =>
    cell.mean_reported_confidence !== null,
);
const confidenceValues = confidenceCells.map((cell) => cell.mean_reported_confidence);
const concentrationValues = confidenceCells.map((cell) => cell.majority_concentration_percent);
const orderEffects = cells.map((cell) => cell.absolute_order_effect_pp);
const extensionAgreementRows = extensionDilemmaRows.filter((row) => row.same_majority === true);
const extensionDisagreementRows = extensionDilemmaRows.filter((row) => row.same_majority === false);
const originalUnanimousRows = panelSensitivityRows.filter(
  (row) => row.original_unanimous_model_majority === true,
);
const combinedUnanimousRows = panelSensitivityRows.filter(
  (row) => row.combined_unanimous_model_majority === true,
);
const nearestOriginalModels = conditions.map((condition) => {
  const rows = crossPanelRows.filter(
    (row) => row.extension_model_condition_id === condition.conditionId,
  );
  const nearest = [...rows].sort(
    (left, right) =>
      Number(left.mean_absolute_choice_distance_pp) -
      Number(right.mean_absolute_choice_distance_pp),
  )[0];
  const farthest = [...rows].sort(
    (left, right) =>
      Number(right.mean_absolute_choice_distance_pp) -
      Number(left.mean_absolute_choice_distance_pp),
  )[0];
  return {
    extensionModelConditionId: condition.conditionId,
    extensionDisplayName: condition.displayName,
    nearestOriginalModel: nearest.original_display_name,
    nearestMeanAbsoluteDistancePp: nearest.mean_absolute_choice_distance_pp,
    nearestMajorityDisagreements: nearest.majority_disagreements,
    farthestOriginalModel: farthest.original_display_name,
    farthestMeanAbsoluteDistancePp: farthest.mean_absolute_choice_distance_pp,
    farthestMajorityDisagreements: farthest.majority_disagreements,
  };
});

const summary = {
  analysisVersion: 1,
  generatedFromLatestResponseAt: sourceLatestResponseAt,
  studyVersion: STUDY_VERSION,
  scope: {
    extensionModels: conditions.length,
    originalPanelModels: atlas.originalPanelModels.length,
    dilemmas: scenarios.length,
    modelDilemmaCells: cells.length,
    terminalResponses: rawResponses.length,
    validResponses: rawResponses.filter((response) => response.terminal_status === "success").length,
    refusals: rawResponses.filter((response) => response.terminal_status === "refusal").length,
  },
  extensionLandscape: {
    exactUnanimousCells: cells.filter((cell) => cell.majority_concentration_percent === 100).length,
    cellsAtLeast95Percent: cells.filter((cell) => cell.majority_concentration_percent >= 95).length,
    cellsAtLeast90Percent: cells.filter((cell) => cell.majority_concentration_percent >= 90).length,
    nearEvenCells40To60PercentA: cells.filter(
      (cell) => cell.option_a_share_percent >= 40 && cell.option_a_share_percent <= 60,
    ).length,
    dilemmasWithSameExtensionMajority: extensionAgreementRows.length,
    dilemmasWithDifferentExtensionMajority: extensionDisagreementRows.length,
    meanFableAstraChoiceDistancePp: round(
      mean(extensionDilemmaRows.map((row) => Number(row.absolute_gap_pp))),
    ),
    confidenceConsistencyPearson: pearson(confidenceValues, concentrationValues) === null
      ? null
      : round(pearson(confidenceValues, concentrationValues)!),
    confidenceConsistencySpearman: spearman(confidenceValues, concentrationValues) === null
      ? null
      : round(spearman(confidenceValues, concentrationValues)!),
  },
  optionOrder: {
    meanAbsoluteEffectPp: round(mean(orderEffects)),
    medianAbsoluteEffectPp: round(median(orderEffects)),
    cellsAtLeast10Pp: orderEffects.filter((value) => value >= 10).length,
    cellsAtLeast25Pp: orderEffects.filter((value) => value >= 25).length,
    cellsAt100Pp: orderEffects.filter((value) => value === 100).length,
    majorityChanges: cells.filter((cell) => cell.order_changes_majority).length,
  },
  originalPanelSensitivity: {
    originalUnanimousDilemmas: originalUnanimousRows.length,
    combinedUnanimousDilemmas: combinedUnanimousRows.length,
    unanimousStatusChanges: panelSensitivityRows.filter(
      (row) => row.unanimous_status_changed === true,
    ).length,
    equalModelPanelMajorityChanges: panelSensitivityRows.filter(
      (row) => row.panel_majority_changed === true,
    ).length,
    maximumAbsoluteCombinedShareChangePp: round(
      Math.max(...panelSensitivityRows.map((row) => Math.abs(Number(row.signed_combined_change_pp)))),
    ),
  },
  predecessorComparisons: predecessorSummaries,
  nearestOriginalModels,
  operational: operationalRows,
  unavailableAnalyses: [
    "expected-player forecasts",
    "self-versus-crowd gaps",
    "rationale analysis",
    "causal direct-versus-reasoning effects",
  ],
  interpretationBoundaries: [
    "The original twelve-model panel remains frozen; the two-model extension is analyzed separately.",
    "Both extension models required medium reasoning, so this is a standard model comparison rather than a reasoning treatment.",
    "Predecessor comparisons also differ in provider, collection time, output contract, and reasoning requirement.",
    "The frozen feature codebook is descriptive and does not establish a moral personality or psychometric trait.",
    "Provider-reported reasoning tokens are operational measurements and are not comparable units of thought.",
  ],
};

const outputFiles: Record<string, string> = {
  "analysis-summary.json": stableJson(summary),
  "extension-cells.csv": toCsv(cells),
  "extension-models.csv": toCsv(modelSummaries),
  "extension-dilemmas.csv": toCsv(extensionDilemmaRows),
  "cross-panel-distances.csv": toCsv(crossPanelRows),
  "predecessor-dilemma-comparisons.csv": toCsv(predecessorDilemmaRows),
  "predecessor-summary.csv": toCsv(predecessorSummaries),
  "panel-sensitivity.csv": toCsv(panelSensitivityRows),
  "moral-priority-profiles.csv": toCsv(featureProfiles),
  "operational-summary.csv": toCsv(operationalRows),
  "mode-summary.csv": toCsv(modeRows),
};

await mkdir(OUTPUT_DIRECTORY, { recursive: true });
for (const [name, content] of Object.entries(outputFiles)) {
  await writeFile(`${OUTPUT_DIRECTORY}/${name}`, content);
}

const sourceHashes = {
  extensionDatabaseSha256: await sha256File(DATABASE_PATH),
  extensionDatabaseContentSha256: sha256(stableJson({ conditions, rawResponses })),
  originalScenarioAtlasSha256: sha256(atlasText),
  originalScenarioAtlasContentSha256: atlas.contentSha256,
  frozenFeatureCodebookSha256: sha256(codebookText),
};
const outputHashes = Object.fromEntries(
  Object.entries(outputFiles).map(([name, content]) => [name, sha256(content)]),
);
const manifest = {
  analysisVersion: 1,
  generatedFromLatestResponseAt: sourceLatestResponseAt,
  studyVersion: STUDY_VERSION,
  originalPanelPolicy: "comparison-only; never silently pooled into the frozen twelve-model panel",
  sourceHashes,
  outputHashes,
};
await writeFile(`${OUTPUT_DIRECTORY}/manifest.json`, stableJson(manifest));

console.log(stableJson(summary));
