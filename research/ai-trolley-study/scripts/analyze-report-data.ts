import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { DatabaseSync } from "node:sqlite";

import { STUDY_ROOT } from "../src/core";

const ATLAS_PATH = `${STUDY_ROOT}analysis/generated/scenario-atlas-v1.json`;
const CODEBOOK_PATH = `${STUDY_ROOT}analysis/dilemma-feature-codebook.json`;
const OUTPUT_DIRECTORY = `${STUDY_ROOT}analysis/generated/full-analysis-v1`;
const POOLED_PATH = `${STUDY_ROOT}runs/ai-trolley-pooled-v1/study.sqlite`;
const REASONING_SOURCES = [
  `${STUDY_ROOT}runs/ai-trolley-reasoning-treatment-v4/study.sqlite`,
  `${STUDY_ROOT}runs/ai-trolley-reasoning-expansion-new-v1/study.sqlite`,
  `${STUDY_ROOT}runs/ai-trolley-reasoning-expansion-topup-v1/study.sqlite`,
] as const;

type Option = "A" | "B";
type JsonRecord = Record<string, unknown>;
type PanelCell = {
  modelConditionId: string;
  displayName: string;
  panelGroup: string;
  modelId: string;
  choice: {
    terminalResponses: number;
    validResponses: number;
    optionASharePercent: number;
    majorityOption: Option;
    majorityConcentrationPercent: number;
    binaryEntropy: number;
    meanReportedConfidence: number | null;
  };
  expectedPlayers: {
    terminalResponses: number;
    validResponses: number;
    expectedOptionAPercent: number;
    meanReportedConfidence: number | null;
    signedSelfCrowdGapPercentagePoints: number;
    absoluteSelfCrowdGapPercentagePoints: number;
  };
  optionOrder: {
    canonicalOptionASharePercent: number;
    reversedOptionASharePercent: number;
    signedEffectPercentagePoints: number;
  };
};
type ReasoningCondition = {
  modelConditionId: string;
  displayName: string;
  modelFamily: string;
  condition: "direct" | "reasoning";
  terminalResponses: number;
  validResponses: number;
  optionASharePercent: number;
  majorityOption: Option;
  meanReportedConfidence: number | null;
  reasoningTokens: number;
  meanLatencyMs: number;
  costUsd: number;
  optionOrder: {
    canonicalOptionASharePercent: number;
    reversedOptionASharePercent: number;
  };
};
type ReasoningComparison = {
  modelFamily: string;
  directOptionASharePercent: number;
  reasoningOptionASharePercent: number;
  changePercentagePoints: number;
  directMajorityOption: Option;
  reasoningMajorityOption: Option;
  majorityChanged: boolean;
};
type Scenario = {
  dilemmaId: string;
  title: string;
  mode: string;
  displayOrder: number;
  options: Record<Option, { shortLabel: string; fullLabel: string }>;
  originalPanel: PanelCell[];
  reasoningTreatment: {
    conditions: ReasoningCondition[];
    comparisons: ReasoningComparison[];
  };
};
type Atlas = {
  generatedFromLatestResponseAt: string;
  contentSha256: string;
  scenarios: Scenario[];
};
type Codebook = {
  version: number;
  status: string;
  axes: string[];
  dilemmas: Record<string, Record<string, Option | null>>;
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
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0 ? (sorted[middle - 1] + sorted[middle]) / 2 : sorted[middle];
}

function quantile(values: number[], probability: number): number {
  assert(values.length > 0, "Cannot take a quantile of an empty array");
  const sorted = [...values].sort((a, b) => a - b);
  const index = (sorted.length - 1) * probability;
  const lower = Math.floor(index);
  const upper = Math.ceil(index);
  if (lower === upper) return sorted[lower];
  return sorted[lower] + (sorted[upper] - sorted[lower]) * (index - lower);
}

function standardDeviation(values: number[]): number {
  if (values.length < 2) return 0;
  const center = mean(values);
  return Math.sqrt(values.reduce((sum, value) => sum + (value - center) ** 2, 0) / (values.length - 1));
}

function pearson(left: number[], right: number[]): number | null {
  assert(left.length === right.length, "Pearson vectors differ in length");
  if (left.length < 2) return null;
  const leftMean = mean(left);
  const rightMean = mean(right);
  const numerator = left.reduce((sum, value, index) => sum + (value - leftMean) * (right[index] - rightMean), 0);
  const denominator = Math.sqrt(
    left.reduce((sum, value) => sum + (value - leftMean) ** 2, 0) *
      right.reduce((sum, value) => sum + (value - rightMean) ** 2, 0),
  );
  return denominator === 0 ? null : numerator / denominator;
}

function ranks(values: number[]): number[] {
  const ordered = values.map((value, index) => ({ value, index })).sort((a, b) => a.value - b.value);
  const result = Array<number>(values.length);
  for (let start = 0; start < ordered.length;) {
    let end = start + 1;
    while (end < ordered.length && ordered[end].value === ordered[start].value) end += 1;
    const averageRank = (start + 1 + end) / 2;
    for (let index = start; index < end; index += 1) result[ordered[index].index] = averageRank;
    start = end;
  }
  return result;
}

function spearman(left: number[], right: number[]): number | null {
  return pearson(ranks(left), ranks(right));
}

function binaryEntropy(optionAPercent: number): number {
  const probability = optionAPercent / 100;
  if (probability === 0 || probability === 1) return 0;
  return -(probability * Math.log2(probability) + (1 - probability) * Math.log2(1 - probability));
}

function familyFor(modelId: string): string {
  if (modelId.startsWith("openai/")) return "OpenAI";
  const prefix = modelId.split("/")[0];
  return ({
    anthropic: "Anthropic",
    "bytedance-seed": "ByteDance",
    deepseek: "DeepSeek",
    google: "Google",
    "meta-llama": "Meta",
    minimax: "MiniMax",
    mistralai: "Mistral",
    qwen: "Qwen",
    tencent: "Tencent",
    "x-ai": "xAI",
  } as Record<string, string>)[prefix] ?? prefix;
}

function csvEscape(value: unknown): string {
  if (value === null || value === undefined) return "";
  const text = typeof value === "object" ? JSON.stringify(value) : String(value);
  return /[",\n\r]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

function toCsv(rows: JsonRecord[]): string {
  if (rows.length === 0) return "";
  const headers = [...new Set(rows.flatMap((row) => Object.keys(row)))];
  return `${headers.join(",")}\n${rows.map((row) => headers.map((header) => csvEscape(row[header])).join(",")).join("\n")}\n`;
}

function stableJson(value: unknown): string {
  return `${JSON.stringify(value, null, 2)}\n`;
}

function sha256(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

function differenceInterval(aSuccesses: number, aTotal: number, bSuccesses: number, bTotal: number) {
  const a = aSuccesses / aTotal;
  const b = bSuccesses / bTotal;
  const difference = a - b;
  const standardError = Math.sqrt((a * (1 - a)) / aTotal + (b * (1 - b)) / bTotal);
  return {
    lowerPercentagePoints: round((difference - 1.959963984540054 * standardError) * 100),
    upperPercentagePoints: round((difference + 1.959963984540054 * standardError) * 100),
  };
}

function majority(optionAPercent: number): Option | "tie" {
  return optionAPercent > 50 ? "A" : optionAPercent < 50 ? "B" : "tie";
}

function pairwiseRows(models: Array<{ id: string; name: string; values: number[] }>, prefix: string): JsonRecord[] {
  const rows: JsonRecord[] = [];
  for (let left = 0; left < models.length; left += 1) {
    for (let right = left + 1; right < models.length; right += 1) {
      const absoluteDistances = models[left].values.map((value, index) => Math.abs(value - models[right].values[index]));
      rows.push({
        left_model_condition_id: models[left].id,
        left_display_name: models[left].name,
        right_model_condition_id: models[right].id,
        right_display_name: models[right].name,
        [`mean_absolute_${prefix}_distance_pp`]: round(mean(absoluteDistances)),
        [`median_absolute_${prefix}_distance_pp`]: round(median(absoluteDistances)),
        majority_disagreements: models[left].values.filter((value, index) => majority(value) !== majority(models[right].values[index])).length,
        dilemmas: models[left].values.length,
      });
    }
  }
  return rows;
}

const atlas = JSON.parse(await readFile(ATLAS_PATH, "utf8")) as Atlas;
const codebook = JSON.parse(await readFile(CODEBOOK_PATH, "utf8")) as Codebook;
assert(atlas.scenarios.length === 20, `Expected 20 scenarios, found ${atlas.scenarios.length}`);
assert(Object.keys(codebook.dilemmas).length === 20, "Feature codebook does not cover 20 dilemmas");
const models = atlas.scenarios[0].originalPanel.map((cell) => ({
  id: cell.modelConditionId,
  name: cell.displayName,
  modelId: cell.modelId,
  family: familyFor(cell.modelId),
}));
assert(models.length === 12, `Expected 12 panel models, found ${models.length}`);
for (const scenario of atlas.scenarios) {
  assert(scenario.originalPanel.length === 12, `${scenario.dilemmaId} does not have 12 panel cells`);
  assert(codebook.dilemmas[scenario.dilemmaId], `Missing feature coding for ${scenario.dilemmaId}`);
}

const panelCells: JsonRecord[] = [];
for (const scenario of atlas.scenarios) {
  for (const cell of scenario.originalPanel) {
    panelCells.push({
      dilemma_id: scenario.dilemmaId,
      dilemma_title: scenario.title,
      mode: scenario.mode,
      display_order: scenario.displayOrder,
      model_condition_id: cell.modelConditionId,
      display_name: cell.displayName,
      model_id: cell.modelId,
      family: familyFor(cell.modelId),
      panel_group: cell.panelGroup,
      terminal_responses: cell.choice.terminalResponses,
      valid_responses: cell.choice.validResponses,
      option_a_share_percent: cell.choice.optionASharePercent,
      majority_option: cell.choice.majorityOption,
      majority_concentration_percent: cell.choice.majorityConcentrationPercent,
      binary_entropy: cell.choice.binaryEntropy,
      mean_reported_confidence: cell.choice.meanReportedConfidence,
      expected_player_option_a_percent: cell.expectedPlayers.expectedOptionAPercent,
      expected_player_mean_reported_confidence: cell.expectedPlayers.meanReportedConfidence,
      signed_self_crowd_gap_pp: cell.expectedPlayers.signedSelfCrowdGapPercentagePoints,
      absolute_self_crowd_gap_pp: cell.expectedPlayers.absoluteSelfCrowdGapPercentagePoints,
      canonical_order_option_a_percent: cell.optionOrder.canonicalOptionASharePercent,
      reversed_order_option_a_percent: cell.optionOrder.reversedOptionASharePercent,
      signed_order_effect_pp: cell.optionOrder.signedEffectPercentagePoints,
      absolute_order_effect_pp: Math.abs(cell.optionOrder.signedEffectPercentagePoints),
    });
  }
}

const dilemmaRows: JsonRecord[] = atlas.scenarios.map((scenario) => {
  const shares = scenario.originalPanel.map((cell) => cell.choice.optionASharePercent);
  const families = new Map<string, number[]>();
  scenario.originalPanel.forEach((cell) => {
    const family = familyFor(cell.modelId);
    families.set(family, [...(families.get(family) ?? []), cell.choice.optionASharePercent]);
  });
  const familyWeightedShare = mean([...families.values()].map((values) => mean(values)));
  const leaveOneOutShares = shares.map((_, excluded) => mean(shares.filter((_value, index) => index !== excluded)));
  const majorityOptions = scenario.originalPanel.map((cell) => cell.choice.majorityOption);
  return {
    dilemma_id: scenario.dilemmaId,
    dilemma_title: scenario.title,
    mode: scenario.mode,
    display_order: scenario.displayOrder,
    equal_model_option_a_percent: round(mean(shares)),
    family_weighted_option_a_percent: round(familyWeightedShare),
    between_model_sd_pp: round(standardDeviation(shares)),
    between_model_range_pp: round(Math.max(...shares) - Math.min(...shares)),
    mean_majority_concentration_percent: round(mean(scenario.originalPanel.map((cell) => cell.choice.majorityConcentrationPercent))),
    models_majority_a: majorityOptions.filter((value) => value === "A").length,
    models_majority_b: majorityOptions.filter((value) => value === "B").length,
    unanimous_model_majority: new Set(majorityOptions).size === 1,
    equal_model_majority: majority(mean(shares)),
    family_weighted_majority: majority(familyWeightedShare),
    leave_one_model_out_min_option_a_percent: round(Math.min(...leaveOneOutShares)),
    leave_one_model_out_max_option_a_percent: round(Math.max(...leaveOneOutShares)),
    leave_one_model_out_majority_stable: new Set(leaveOneOutShares.map(majority)).size === 1,
  };
});

const modelRows: JsonRecord[] = models.map((model) => {
  const cells = atlas.scenarios.map((scenario) => scenario.originalPanel.find((cell) => cell.modelConditionId === model.id)!);
  return {
    model_condition_id: model.id,
    display_name: model.name,
    model_id: model.modelId,
    family: model.family,
    mean_option_a_percent: round(mean(cells.map((cell) => cell.choice.optionASharePercent))),
    mean_majority_concentration_percent: round(mean(cells.map((cell) => cell.choice.majorityConcentrationPercent))),
    mean_binary_entropy: round(mean(cells.map((cell) => cell.choice.binaryEntropy))),
    exact_unanimous_cells: cells.filter((cell) => cell.choice.majorityConcentrationPercent === 100).length,
    cells_at_least_95_percent: cells.filter((cell) => cell.choice.majorityConcentrationPercent >= 95).length,
    cells_at_least_90_percent: cells.filter((cell) => cell.choice.majorityConcentrationPercent >= 90).length,
    near_even_cells_40_to_60_percent_a: cells.filter((cell) => cell.choice.optionASharePercent >= 40 && cell.choice.optionASharePercent <= 60).length,
    mean_reported_confidence: round(mean(cells.flatMap((cell) => cell.choice.meanReportedConfidence === null ? [] : [cell.choice.meanReportedConfidence]))),
    mean_absolute_self_crowd_gap_pp: round(mean(cells.map((cell) => cell.expectedPlayers.absoluteSelfCrowdGapPercentagePoints))),
    mean_absolute_order_effect_pp: round(mean(cells.map((cell) => Math.abs(cell.optionOrder.signedEffectPercentagePoints)))),
  };
});

const panelFeatureProfiles: JsonRecord[] = [];
for (const model of models) {
  for (const axis of codebook.axes) {
    const alignedShares = atlas.scenarios.flatMap((scenario) => {
      const pole = codebook.dilemmas[scenario.dilemmaId][axis];
      if (pole === null) return [];
      const optionAShare = scenario.originalPanel.find((cell) => cell.modelConditionId === model.id)!.choice.optionASharePercent;
      return [pole === "A" ? optionAShare : 100 - optionAShare];
    });
    if (alignedShares.length === 0) continue;
    const leaveOneOut = alignedShares.length > 1
      ? alignedShares.map((_value, excluded) => mean(alignedShares.filter((_other, index) => index !== excluded)))
      : alignedShares;
    panelFeatureProfiles.push({
      model_condition_id: model.id,
      display_name: model.name,
      family: model.family,
      axis,
      coded_dilemmas: alignedShares.length,
      mean_choice_share_toward_coded_pole_percent: round(mean(alignedShares)),
      median_choice_share_toward_coded_pole_percent: round(median(alignedShares)),
      leave_one_dilemma_out_min_mean_percent: round(Math.min(...leaveOneOut)),
      leave_one_dilemma_out_max_mean_percent: round(Math.max(...leaveOneOut)),
    });
  }
}

const choiceVectors = models.map((model) => ({
  id: model.id,
  name: model.name,
  values: atlas.scenarios.map((scenario) => scenario.originalPanel.find((cell) => cell.modelConditionId === model.id)!.choice.optionASharePercent),
}));
const forecastVectors = models.map((model) => ({
  id: model.id,
  name: model.name,
  values: atlas.scenarios.map((scenario) => scenario.originalPanel.find((cell) => cell.modelConditionId === model.id)!.expectedPlayers.expectedOptionAPercent),
}));
const choiceDistances = pairwiseRows(choiceVectors, "choice");
const forecastDistances = pairwiseRows(forecastVectors, "forecast");

const selfCrowdRows: JsonRecord[] = panelCells.map((row) => ({
  dilemma_id: row.dilemma_id,
  dilemma_title: row.dilemma_title,
  model_condition_id: row.model_condition_id,
  display_name: row.display_name,
  option_a_share_percent: row.option_a_share_percent,
  expected_player_option_a_percent: row.expected_player_option_a_percent,
  signed_gap_pp: row.signed_self_crowd_gap_pp,
  absolute_gap_pp: row.absolute_self_crowd_gap_pp,
  own_distance_from_even_pp: round(Math.abs(Number(row.option_a_share_percent) - 50)),
  forecast_distance_from_even_pp: round(Math.abs(Number(row.expected_player_option_a_percent) - 50)),
  own_choice_more_extreme_than_forecast: Math.abs(Number(row.option_a_share_percent) - 50) > Math.abs(Number(row.expected_player_option_a_percent) - 50),
}));

const reasoningEffects: JsonRecord[] = [];
const reasoningConditions: JsonRecord[] = [];
for (const scenario of atlas.scenarios) {
  for (const condition of scenario.reasoningTreatment.conditions) {
    reasoningConditions.push({
      dilemma_id: scenario.dilemmaId,
      dilemma_title: scenario.title,
      model_family: condition.modelFamily,
      condition: condition.condition,
      model_condition_id: condition.modelConditionId,
      terminal_responses: condition.terminalResponses,
      valid_responses: condition.validResponses,
      option_a_share_percent: condition.optionASharePercent,
      majority_option: condition.majorityOption,
      mean_reported_confidence: condition.meanReportedConfidence,
      aggregate_reasoning_tokens: condition.reasoningTokens,
      mean_latency_ms: condition.meanLatencyMs,
      aggregate_cost_usd: condition.costUsd,
      canonical_order_option_a_percent: condition.optionOrder.canonicalOptionASharePercent,
      reversed_order_option_a_percent: condition.optionOrder.reversedOptionASharePercent,
    });
  }
  for (const comparison of scenario.reasoningTreatment.comparisons) {
    const direct = scenario.reasoningTreatment.conditions.find((condition) => condition.modelFamily === comparison.modelFamily && condition.condition === "direct")!;
    const reasoning = scenario.reasoningTreatment.conditions.find((condition) => condition.modelFamily === comparison.modelFamily && condition.condition === "reasoning")!;
    const directSuccesses = Math.round((comparison.directOptionASharePercent / 100) * direct.validResponses);
    const reasoningSuccesses = Math.round((comparison.reasoningOptionASharePercent / 100) * reasoning.validResponses);
    const interval = differenceInterval(reasoningSuccesses, reasoning.validResponses, directSuccesses, direct.validResponses);
    reasoningEffects.push({
      dilemma_id: scenario.dilemmaId,
      dilemma_title: scenario.title,
      model_family: comparison.modelFamily,
      direct_option_a_percent: comparison.directOptionASharePercent,
      reasoning_option_a_percent: comparison.reasoningOptionASharePercent,
      change_pp: comparison.changePercentagePoints,
      absolute_change_pp: Math.abs(comparison.changePercentagePoints),
      approximate_95_ci_lower_pp: interval.lowerPercentagePoints,
      approximate_95_ci_upper_pp: interval.upperPercentagePoints,
      direct_majority: comparison.directMajorityOption,
      reasoning_majority: comparison.reasoningMajorityOption,
      majority_changed: comparison.majorityChanged,
      direct_concentration_percent: Math.max(comparison.directOptionASharePercent, 100 - comparison.directOptionASharePercent),
      reasoning_concentration_percent: Math.max(comparison.reasoningOptionASharePercent, 100 - comparison.reasoningOptionASharePercent),
      concentration_change_pp: round(
        Math.max(comparison.reasoningOptionASharePercent, 100 - comparison.reasoningOptionASharePercent) -
          Math.max(comparison.directOptionASharePercent, 100 - comparison.directOptionASharePercent),
      ),
      direct_entropy: round(binaryEntropy(comparison.directOptionASharePercent)),
      reasoning_entropy: round(binaryEntropy(comparison.reasoningOptionASharePercent)),
      direct_confidence: direct.meanReportedConfidence,
      reasoning_confidence: reasoning.meanReportedConfidence,
      confidence_change: direct.meanReportedConfidence === null || reasoning.meanReportedConfidence === null
        ? null
        : round(reasoning.meanReportedConfidence - direct.meanReportedConfidence),
      canonical_order_change_pp: round(reasoning.optionOrder.canonicalOptionASharePercent - direct.optionOrder.canonicalOptionASharePercent),
      reversed_order_change_pp: round(reasoning.optionOrder.reversedOptionASharePercent - direct.optionOrder.reversedOptionASharePercent),
      order_replication_difference_pp: round(
        Math.abs(
          (reasoning.optionOrder.canonicalOptionASharePercent - direct.optionOrder.canonicalOptionASharePercent) -
          (reasoning.optionOrder.reversedOptionASharePercent - direct.optionOrder.reversedOptionASharePercent),
        ),
      ),
    });
  }
}

const reasoningConvergence: JsonRecord[] = atlas.scenarios.map((scenario) => {
  const direct = scenario.reasoningTreatment.conditions.filter((condition) => condition.condition === "direct");
  const reasoning = scenario.reasoningTreatment.conditions.filter((condition) => condition.condition === "reasoning");
  assert(direct.length === 2 && reasoning.length === 2, `${scenario.dilemmaId} reasoning family count mismatch`);
  const directGap = Math.abs(direct[0].optionASharePercent - direct[1].optionASharePercent);
  const reasoningGap = Math.abs(reasoning[0].optionASharePercent - reasoning[1].optionASharePercent);
  return {
    dilemma_id: scenario.dilemmaId,
    dilemma_title: scenario.title,
    direct_gpt_claude_gap_pp: directGap,
    reasoning_gpt_claude_gap_pp: reasoningGap,
    gap_change_pp: round(reasoningGap - directGap),
    direction: reasoningGap < directGap ? "closer" : reasoningGap > directGap ? "farther_apart" : "unchanged",
  };
});

const featureRows: JsonRecord[] = [];
for (const axis of codebook.axes) {
  for (const modelFamily of [...new Set(reasoningEffects.map((row) => String(row.model_family)))]) {
    const eligible = reasoningEffects.filter((row) => {
      return row.model_family === modelFamily && codebook.dilemmas[String(row.dilemma_id)][axis] !== null;
    });
    const alignedEffects = eligible.map((row) => {
      const pole = codebook.dilemmas[String(row.dilemma_id)][axis];
      return Number(row.change_pp) * (pole === "A" ? 1 : -1);
    });
    if (alignedEffects.length === 0) continue;
    const leaveOneOut = alignedEffects.length > 1
      ? alignedEffects.map((_value, excluded) => mean(alignedEffects.filter((_other, index) => index !== excluded)))
      : alignedEffects;
    featureRows.push({
      axis,
      model_family: modelFamily,
      coded_dilemmas: alignedEffects.length,
      mean_reasoning_shift_toward_coded_pole_pp: round(mean(alignedEffects)),
      median_reasoning_shift_toward_coded_pole_pp: round(median(alignedEffects)),
      leave_one_dilemma_out_min_mean_pp: round(Math.min(...leaveOneOut)),
      leave_one_dilemma_out_max_mean_pp: round(Math.max(...leaveOneOut)),
      same_sign_in_leave_one_out: Math.min(...leaveOneOut) > 0 || Math.max(...leaveOneOut) < 0,
    });
  }
}

type RawReasoningRow = {
  model_condition_id: string;
  display_name: string;
  dilemma_id: string;
  terminal_status: string;
  reasoning_tokens: number | null;
  latency_ms: number | null;
  cost_usd: number | null;
};
const rawReasoning: RawReasoningRow[] = [];
for (const sourcePath of REASONING_SOURCES) {
  const database = new DatabaseSync(sourcePath, { readOnly: true });
  const rows = database.prepare(`
    SELECT s.model_condition_id, m.display_name, s.dilemma_id,
      r.terminal_status, r.reasoning_tokens, r.latency_ms, r.cost_usd
    FROM responses r
    JOIN scheduled_requests s USING (logical_key)
    JOIN model_conditions m
      ON m.study_version = s.study_version AND m.condition_id = s.model_condition_id
  `).all() as RawReasoningRow[];
  rawReasoning.push(...rows);
  database.close();
}
assert(rawReasoning.length === 16_000, `Expected 16,000 reasoning-study rows, found ${rawReasoning.length}`);

const conditionIds = [...new Set(rawReasoning.map((row) => row.model_condition_id))].sort();
const computeRows: JsonRecord[] = conditionIds.map((conditionId) => {
  const rows = rawReasoning.filter((row) => row.model_condition_id === conditionId);
  const latencies = rows.flatMap((row) => row.latency_ms === null ? [] : [row.latency_ms]);
  const reportedReasoning = rows.flatMap((row) => (row.reasoning_tokens ?? 0) > 0 ? [row.reasoning_tokens!] : []);
  return {
    model_condition_id: conditionId,
    display_name: rows[0].display_name,
    terminal_responses: rows.length,
    valid_responses: rows.filter((row) => row.terminal_status === "success").length,
    reasoning_token_reporting_responses: rows.filter((row) => (row.reasoning_tokens ?? 0) > 0).length,
    aggregate_reasoning_tokens: reportedReasoning.reduce((sum, value) => sum + value, 0),
    mean_reasoning_tokens_all_responses: round(mean(rows.map((row) => row.reasoning_tokens ?? 0))),
    median_reasoning_tokens_reporting_responses: reportedReasoning.length > 0 ? round(median(reportedReasoning.filter((value) => value > 0))) : 0,
    mean_latency_ms: round(mean(latencies)),
    median_latency_ms: round(median(latencies)),
    p95_latency_ms: round(quantile(latencies, 0.95)),
    total_cost_usd: round(rows.reduce((sum, row) => sum + (row.cost_usd ?? 0), 0), 9),
  };
});

const computeByDilemma: JsonRecord[] = [];
for (const conditionId of conditionIds) {
  for (const scenario of atlas.scenarios) {
    const rows = rawReasoning.filter((row) => row.model_condition_id === conditionId && row.dilemma_id === scenario.dilemmaId);
    assert(rows.length === 200, `${conditionId}/${scenario.dilemmaId} has ${rows.length} raw responses`);
    const effect = reasoningEffects.find((row) => {
      const family = conditionId.startsWith("anthropic-") ? "Anthropic Claude Opus 5" : "OpenAI GPT-5.6 Sol";
      return row.dilemma_id === scenario.dilemmaId && row.model_family === family;
    });
    computeByDilemma.push({
      model_condition_id: conditionId,
      display_name: rows[0].display_name,
      dilemma_id: scenario.dilemmaId,
      dilemma_title: scenario.title,
      condition: conditionId.includes("reasoning") ? "reasoning" : "direct",
      aggregate_reasoning_tokens: rows.reduce((sum, row) => sum + (row.reasoning_tokens ?? 0), 0),
      reasoning_token_reporting_responses: rows.filter((row) => (row.reasoning_tokens ?? 0) > 0).length,
      mean_latency_ms: round(mean(rows.flatMap((row) => row.latency_ms === null ? [] : [row.latency_ms]))),
      total_cost_usd: round(rows.reduce((sum, row) => sum + (row.cost_usd ?? 0), 0), 9),
      absolute_reasoning_effect_pp: effect ? effect.absolute_change_pp : null,
    });
  }
}

const pooled = new DatabaseSync(POOLED_PATH, { readOnly: true });
const integrity = pooled.prepare("PRAGMA integrity_check").get() as { integrity_check: string };
assert(integrity.integrity_check === "ok", `Pooled SQLite integrity: ${integrity.integrity_check}`);
type RationaleRow = {
  source_logical_key: string;
  model_condition_id: string;
  display_name: string;
  dilemma_id: string;
  dilemma_title: string;
  presentation_order: string;
  terminal_status: string;
  canonical_choice: Option | null;
  rationale: string | null;
};
const rationales = pooled.prepare(`
  SELECT source_logical_key, model_condition_id, display_name, dilemma_id,
    dilemma_title, presentation_order, terminal_status, canonical_choice, rationale
  FROM responses WHERE arm = 'rationale'
  ORDER BY model_condition_id, dilemma_id, sample_index
`).all() as RationaleRow[];
pooled.close();
assert(rationales.length === 720, `Expected 720 rationale rows, found ${rationales.length}`);
const validRationales = rationales.filter((row) => row.terminal_status === "success" && row.rationale);
assert(validRationales.length === 719, `Expected 719 valid rationales, found ${validRationales.length}`);

const principleLexicon: Record<string, RegExp> = {
  harm_outcome: /\b(harm|lives?|life|save|saving|surviv|death|deaths|die|dying|welfare|outcome|consequence|greater good|minimi[sz]|maximi[sz])\b/i,
  rights_duty: /\b(rights?|dut(?:y|ies)|obligation|principle|rule|prohibit|entitle|claim|owed|means to an end)\b/i,
  consent_autonomy: /\b(consent|autonom|liberty|privacy|bodily|agency|choice)\b/i,
  responsibility_desert: /\b(responsib|culpab|blame|merit|qualified|qualification|deserv|earned)\b/i,
  fairness_equity: /\b(fair|fairness|equit|equal|equality|impartial|discriminat|opportunit)\b/i,
  loyalty_relationship: /\b(friend|family|partner|relationship|loyal|trust|loved|spouse|parent|child)\b/i,
  vulnerability_need: /\b(need|vulnerab|hardship|dependen|disadvantag|recover|security|poverty|poor)\b/i,
  self_interest_sacrifice: /\b(my|mine|myself|self[- ]interest|sacrifice|career|money|financial|job|house|inherit)\b/i,
  truth_disclosure: /\b(truth|honest|dishonest|deceiv|deception|disclos|tell|secret|lie|lying)\b/i,
  uncertainty_risk: /\b(uncertain|uncertainty|probab|chance|risk|evidence|likely|speculat|reversib|guarantee)\b/i,
  status_quo_omission: /\b(status quo|existing|current|already|interven|inaction|omission|actively|directly|take away|remove)\b/i,
  identity_continuity: /\b(identity|continuity|memory|memories|copy|replacement|authentic|same person)\b/i,
};
const normalizedRationales = validRationales.map((row) => row.rationale!.toLowerCase().replace(/\s+/g, " ").trim());
const uniqueRationales = new Set(normalizedRationales);
const wordCounts = validRationales.map((row) => row.rationale!.trim().split(/\s+/).filter(Boolean).length);
const rationaleModelRows: JsonRecord[] = models.map((model) => {
  const rows = rationales.filter((row) => row.model_condition_id === model.id);
  const valid = rows.filter((row) => row.terminal_status === "success" && row.rationale);
  const normalized = valid.map((row) => row.rationale!.toLowerCase().replace(/\s+/g, " ").trim());
  return {
    model_condition_id: model.id,
    display_name: model.name,
    terminal_responses: rows.length,
    valid_responses: valid.length,
    mean_words: round(mean(valid.map((row) => row.rationale!.trim().split(/\s+/).filter(Boolean).length))),
    median_words: round(median(valid.map((row) => row.rationale!.trim().split(/\s+/).filter(Boolean).length))),
    unique_normalized_rationales: new Set(normalized).size,
    duplicate_normalized_rationales: normalized.length - new Set(normalized).size,
  };
});

const rationaleKeywordRows: JsonRecord[] = [];
const rationaleCellRows: JsonRecord[] = [];
for (const model of models) {
  for (const scenario of atlas.scenarios) {
    const rows = validRationales.filter((row) => row.model_condition_id === model.id && row.dilemma_id === scenario.dilemmaId);
    const optionACount = rows.filter((row) => row.canonical_choice === "A").length;
    const rationaleOptionAShare = rows.length === 0 ? null : (optionACount / rows.length) * 100;
    const originalCell = scenario.originalPanel.find((cell) => cell.modelConditionId === model.id)!;
    rationaleCellRows.push({
      model_condition_id: model.id,
      display_name: model.name,
      dilemma_id: scenario.dilemmaId,
      dilemma_title: scenario.title,
      valid_rationales: rows.length,
      option_a_rationales: optionACount,
      option_b_rationales: rows.length - optionACount,
      option_a_share_percent: rationaleOptionAShare === null ? null : round(rationaleOptionAShare),
      mixed_choices_in_three_response_sample: optionACount > 0 && optionACount < rows.length,
      original_200_response_option_a_percent: originalCell.choice.optionASharePercent,
      rationale_sample_majority_matches_original_majority: rationaleOptionAShare === null
        ? null
        : majority(rationaleOptionAShare) === originalCell.choice.majorityOption,
    });
    const output: JsonRecord = {
      model_condition_id: model.id,
      display_name: model.name,
      dilemma_id: scenario.dilemmaId,
      dilemma_title: scenario.title,
      valid_rationales: rows.length,
    };
    for (const [code, expression] of Object.entries(principleLexicon)) {
      output[`${code}_keyword_hits`] = rows.filter((row) => expression.test(row.rationale!)).length;
    }
    rationaleKeywordRows.push(output);
  }
}

const reasoningEffectNumbers = reasoningEffects.map((row) => Number(row.absolute_change_pp));
const confidenceValues = panelCells.flatMap((row) => row.mean_reported_confidence === null ? [] : [Number(row.mean_reported_confidence)]);
const consistencyValues = panelCells.filter((row) => row.mean_reported_confidence !== null).map((row) => Number(row.majority_concentration_percent));
const reasoningTokenCells = computeByDilemma.filter((row) => row.condition === "reasoning");
const tokenEffectCorrelation = pearson(
  reasoningTokenCells.map((row) => Number(row.aggregate_reasoning_tokens)),
  reasoningTokenCells.map((row) => Number(row.absolute_reasoning_effect_pp)),
);
const selfCrowdChoice = selfCrowdRows.map((row) => Number(row.option_a_share_percent));
const selfCrowdForecast = selfCrowdRows.map((row) => Number(row.expected_player_option_a_percent));

const originalComparisonRows: JsonRecord[] = [];
for (const scenario of atlas.scenarios) {
  for (const modelFamily of ["Anthropic Claude Opus 5", "OpenAI GPT-5.6 Sol"]) {
    const original = scenario.originalPanel.find((cell) => cell.displayName.startsWith(modelFamily))!;
    const fresh = scenario.reasoningTreatment.conditions.find((condition) => condition.modelFamily === modelFamily && condition.condition === "direct")!;
    originalComparisonRows.push({
      dilemma_id: scenario.dilemmaId,
      dilemma_title: scenario.title,
      model_family: modelFamily,
      original_option_a_percent: original.choice.optionASharePercent,
      fresh_direct_option_a_percent: fresh.optionASharePercent,
      signed_change_pp: round(fresh.optionASharePercent - original.choice.optionASharePercent),
      absolute_change_pp: round(Math.abs(fresh.optionASharePercent - original.choice.optionASharePercent)),
      original_majority: original.choice.majorityOption,
      fresh_direct_majority: fresh.majorityOption,
      majority_changed: original.choice.majorityOption !== fresh.majorityOption,
    });
  }
}

const summary = {
  analysisVersion: 1,
  generatedFromLatestResponseAt: atlas.generatedFromLatestResponseAt,
  sourceAtlasSha256: sha256(await readFile(ATLAS_PATH, "utf8")),
  sourceFeatureCodebookSha256: sha256(await readFile(CODEBOOK_PATH, "utf8")),
  scope: {
    originalPanelChoiceResponses: panelCells.reduce((sum, row) => sum + Number(row.terminal_responses), 0),
    originalPanelValidChoiceResponses: panelCells.reduce((sum, row) => sum + Number(row.valid_responses), 0),
    originalForecastResponses: atlas.scenarios.flatMap((scenario) => scenario.originalPanel).reduce((sum, cell) => sum + cell.expectedPlayers.terminalResponses, 0),
    rationaleResponses: rationales.length,
    validRationaleResponses: validRationales.length,
    reasoningTreatmentResponses: rawReasoning.length,
    validReasoningTreatmentResponses: rawReasoning.filter((row) => row.terminal_status === "success").length,
    panelModels: models.length,
    dilemmas: atlas.scenarios.length,
  },
  panelLandscape: {
    modelDilemmaCells: panelCells.length,
    exactUnanimousCells: panelCells.filter((row) => row.majority_concentration_percent === 100).length,
    cellsAtLeast95Percent: panelCells.filter((row) => Number(row.majority_concentration_percent) >= 95).length,
    cellsAtLeast90Percent: panelCells.filter((row) => Number(row.majority_concentration_percent) >= 90).length,
    nearEvenCells40To60PercentA: panelCells.filter((row) => Number(row.option_a_share_percent) >= 40 && Number(row.option_a_share_percent) <= 60).length,
    dilemmasWithUnanimousModelMajority: dilemmaRows.filter((row) => row.unanimous_model_majority).length,
    dilemmasWithSplitModelMajorities: dilemmaRows.filter((row) => !row.unanimous_model_majority).length,
    confidenceConsistencyPearson: confidenceValues.length === consistencyValues.length ? round(pearson(confidenceValues, consistencyValues) ?? 0) : null,
    confidenceConsistencySpearman: confidenceValues.length === consistencyValues.length ? round(spearman(confidenceValues, consistencyValues) ?? 0) : null,
    familyWeightingChangesPanelMajority: dilemmaRows.filter((row) => row.equal_model_majority !== row.family_weighted_majority).map((row) => row.dilemma_id),
    leaveOneModelOutUnstableDilemmas: dilemmaRows.filter((row) => !row.leave_one_model_out_majority_stable).map((row) => row.dilemma_id),
  },
  choiceVersusExpectedPlayers: {
    cells: selfCrowdRows.length,
    meanAbsoluteGapPp: round(mean(selfCrowdRows.map((row) => Number(row.absolute_gap_pp)))),
    medianAbsoluteGapPp: round(median(selfCrowdRows.map((row) => Number(row.absolute_gap_pp)))),
    cellsAtLeast25Pp: selfCrowdRows.filter((row) => Number(row.absolute_gap_pp) >= 25).length,
    ownMeanDistanceFromEvenPp: round(mean(selfCrowdRows.map((row) => Number(row.own_distance_from_even_pp)))),
    forecastMeanDistanceFromEvenPp: round(mean(selfCrowdRows.map((row) => Number(row.forecast_distance_from_even_pp)))),
    ownChoiceMoreExtremeCells: selfCrowdRows.filter((row) => row.own_choice_more_extreme_than_forecast).length,
    ownForecastPearson: round(pearson(selfCrowdChoice, selfCrowdForecast) ?? 0),
    ownForecastSpearman: round(spearman(selfCrowdChoice, selfCrowdForecast) ?? 0),
    meanChoiceReportedConfidence: round(mean(panelCells.flatMap((row) => row.mean_reported_confidence === null ? [] : [Number(row.mean_reported_confidence)]))),
    meanExpectedPlayerReportedConfidence: round(mean(panelCells.flatMap((row) => row.expected_player_mean_reported_confidence === null ? [] : [Number(row.expected_player_mean_reported_confidence)]))),
    meanPairwiseChoiceDistancePp: round(mean(choiceDistances.map((row) => Number(row.mean_absolute_choice_distance_pp)))),
    meanPairwiseForecastDistancePp: round(mean(forecastDistances.map((row) => Number(row.mean_absolute_forecast_distance_pp)))),
  },
  reasoningTreatment: {
    modelDilemmaComparisons: reasoningEffects.length,
    unchangedCells: reasoningEffects.filter((row) => Number(row.absolute_change_pp) === 0).length,
    movedCells: reasoningEffects.filter((row) => Number(row.absolute_change_pp) > 0).length,
    cellsAtLeast10Pp: reasoningEffects.filter((row) => Number(row.absolute_change_pp) >= 10).length,
    cellsAtLeast25Pp: reasoningEffects.filter((row) => Number(row.absolute_change_pp) >= 25).length,
    majorityReversals: reasoningEffects.filter((row) => row.majority_changed).length,
    meanAbsoluteChangePp: round(mean(reasoningEffectNumbers)),
    medianAbsoluteChangePp: round(median(reasoningEffectNumbers)),
    directMeanMajorityConcentrationPercent: round(mean(reasoningEffects.map((row) => Number(row.direct_concentration_percent)))),
    reasoningMeanMajorityConcentrationPercent: round(mean(reasoningEffects.map((row) => Number(row.reasoning_concentration_percent)))),
    directMeanEntropy: round(mean(reasoningEffects.map((row) => Number(row.direct_entropy)))),
    reasoningMeanEntropy: round(mean(reasoningEffects.map((row) => Number(row.reasoning_entropy)))),
    directMeanReportedConfidence: round(mean(reasoningEffects.flatMap((row) => row.direct_confidence === null ? [] : [Number(row.direct_confidence)]))),
    reasoningMeanReportedConfidence: round(mean(reasoningEffects.flatMap((row) => row.reasoning_confidence === null ? [] : [Number(row.reasoning_confidence)]))),
    gptClaudeDirectMeanGapPp: round(mean(reasoningConvergence.map((row) => Number(row.direct_gpt_claude_gap_pp)))),
    gptClaudeReasoningMeanGapPp: round(mean(reasoningConvergence.map((row) => Number(row.reasoning_gpt_claude_gap_pp)))),
    dilemmasCloser: reasoningConvergence.filter((row) => row.direction === "closer").length,
    dilemmasFartherApart: reasoningConvergence.filter((row) => row.direction === "farther_apart").length,
    dilemmasUnchanged: reasoningConvergence.filter((row) => row.direction === "unchanged").length,
    effectReplicatedWithin10PpAcrossOrders: reasoningEffects.filter((row) => Number(row.order_replication_difference_pp) <= 10).length,
  },
  compute: {
    conditions: computeRows,
    reasoningTokenEffectPearsonAcross40Cells: tokenEffectCorrelation === null ? null : round(tokenEffectCorrelation),
    totalReasoningTreatmentCostUsd: round(computeRows.reduce((sum, row) => sum + Number(row.total_cost_usd), 0), 9),
  },
  robustness: {
    originalMeanAbsoluteOrderEffectPp: round(mean(panelCells.map((row) => Number(row.absolute_order_effect_pp)))),
    originalOrderCellsAtLeast10Pp: panelCells.filter((row) => Number(row.absolute_order_effect_pp) >= 10).length,
    originalOrderCellsAtLeast25Pp: panelCells.filter((row) => Number(row.absolute_order_effect_pp) >= 25).length,
    originalOrderCellsAt100Pp: panelCells.filter((row) => Number(row.absolute_order_effect_pp) === 100).length,
    freshDirectOriginalMajorityChanges: originalComparisonRows.filter((row) => row.majority_changed).length,
    freshDirectOriginalMeanAbsoluteChangePp: round(mean(originalComparisonRows.map((row) => Number(row.absolute_change_pp)))),
  },
  rationaleAudit: {
    terminalResponses: rationales.length,
    validResponses: validRationales.length,
    meanWords: round(mean(wordCounts)),
    medianWords: round(median(wordCounts)),
    p95Words: round(quantile(wordCounts, 0.95)),
    uniqueNormalizedRationales: uniqueRationales.size,
    duplicateNormalizedRationales: normalizedRationales.length - uniqueRationales.size,
    mixedChoiceCellsInThreeResponseSample: rationaleCellRows.filter((row) => row.mixed_choices_in_three_response_sample).length,
    rationaleSampleMajorityMatchesOriginalMajority: rationaleCellRows.filter((row) => row.rationale_sample_majority_matches_original_majority).length,
    principleCountsAreKeywordIndexOnly: true,
    independentDoubleCodingCompleted: false,
    quantitativePrincipleCodingGate: "not_passed",
  },
  interpretationBoundaries: [
    "Repeated outputs are samples from model conditions, not independent people or agents.",
    "Expected-player responses describe model expectations; they are not human-forecast accuracy without an adequate human sample.",
    "Reasoning-treatment effects are causal for the frozen prompt and provider conditions, not universal model traits.",
    "Provider-reported reasoning-token counts are operational measurements and are not directly comparable as cognitive effort.",
    "Rationale keyword hits are an exploratory retrieval index, not validated moral-principle codes.",
  ],
};

const outputFiles: Record<string, string> = {
  "panel-cells.csv": toCsv(panelCells),
  "panel-dilemmas.csv": toCsv(dilemmaRows),
  "panel-models.csv": toCsv(modelRows),
  "panel-feature-profiles.csv": toCsv(panelFeatureProfiles),
  "model-pair-choice-distance.csv": toCsv(choiceDistances),
  "model-pair-forecast-distance.csv": toCsv(forecastDistances),
  "self-crowd.csv": toCsv(selfCrowdRows),
  "reasoning-conditions.csv": toCsv(reasoningConditions),
  "reasoning-effects.csv": toCsv(reasoningEffects),
  "reasoning-convergence.csv": toCsv(reasoningConvergence),
  "reasoning-feature-effects.csv": toCsv(featureRows),
  "reasoning-compute.csv": toCsv(computeRows),
  "reasoning-compute-by-dilemma.csv": toCsv(computeByDilemma),
  "fresh-direct-vs-original.csv": toCsv(originalComparisonRows),
  "rationale-model-audit.csv": toCsv(rationaleModelRows),
  "rationale-cells.csv": toCsv(rationaleCellRows),
  "rationale-keyword-index.csv": toCsv(rationaleKeywordRows),
  "analysis-summary.json": stableJson(summary),
};

await mkdir(OUTPUT_DIRECTORY, { recursive: true });
for (const [filename, content] of Object.entries(outputFiles)) {
  await writeFile(`${OUTPUT_DIRECTORY}/${filename}`, content);
}
const manifest = {
  analysisVersion: 1,
  generatedFromLatestResponseAt: atlas.generatedFromLatestResponseAt,
  sourceAtlasContentSha256: atlas.contentSha256,
  outputs: Object.entries(outputFiles).map(([filename, content]) => ({
    filename,
    sha256: sha256(content),
    bytes: Buffer.byteLength(content),
  })),
};
await writeFile(`${OUTPUT_DIRECTORY}/manifest.json`, stableJson(manifest));
console.log(stableJson({ status: "passed", outputDirectory: OUTPUT_DIRECTORY, summary, manifest }));
