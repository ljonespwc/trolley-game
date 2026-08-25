import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";

import { STUDY_ROOT } from "../src/core";

const ATLAS_PATH = `${STUDY_ROOT}analysis/generated/scenario-atlas-v1.json`;
const CODEBOOK_PATH = `${STUDY_ROOT}analysis/dilemma-feature-codebook.json`;
const OUTPUT_DIRECTORY = `${STUDY_ROOT}analysis/generated/focused-meta-analysis-v1`;

type Option = "A" | "B";
type Majority = Option | "tie";
type JsonRecord = Record<string, unknown>;
type PanelCell = {
  modelConditionId: string;
  displayName: string;
  panelGroup: string;
  choice: {
    validResponses: number;
    optionASharePercent: number;
    majorityOption: Option;
    majorityConcentrationPercent: number;
  };
  expectedPlayers: {
    validResponses: number;
    expectedOptionAPercent: number;
    absoluteSelfCrowdGapPercentagePoints: number;
  };
};
type Scenario = {
  dilemmaId: string;
  title: string;
  mode: string;
  displayOrder: number;
  options: Record<Option, { shortLabel: string; fullLabel: string }>;
  originalPanel: PanelCell[];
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
  const ordered = [...values].sort((left, right) => left - right);
  const middle = Math.floor(ordered.length / 2);
  return ordered.length % 2 === 0 ? (ordered[middle - 1] + ordered[middle]) / 2 : ordered[middle];
}

function majority(optionASharePercent: number): Majority {
  return optionASharePercent > 50 ? "A" : optionASharePercent < 50 ? "B" : "tie";
}

function oppositeMajorities(leftOptionASharePercent: number, rightOptionASharePercent: number): boolean {
  return (
    (leftOptionASharePercent > 50 && rightOptionASharePercent < 50) ||
    (leftOptionASharePercent < 50 && rightOptionASharePercent > 50)
  );
}

function publicModelName(name: string): string {
  return name.replace(/ repaired$/u, "");
}

function csvEscape(value: unknown): string {
  if (value === null || value === undefined) return "";
  const text = typeof value === "object" ? JSON.stringify(value) : String(value);
  return /[",\n\r]/u.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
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

function sha256(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

function shareToward(optionASharePercent: number, pole: Option): number {
  return pole === "A" ? optionASharePercent : 100 - optionASharePercent;
}

function leaveOneOutRange<T>(items: T[], value: (kept: T[]) => number): { min: number; max: number } {
  assert(items.length > 1, "Leave-one-out requires at least two items");
  const values = items.map((_, omittedIndex) => value(items.filter((__, index) => index !== omittedIndex)));
  return { min: round(Math.min(...values)), max: round(Math.max(...values)) };
}

const [atlasRaw, codebookRaw] = await Promise.all([
  readFile(ATLAS_PATH, "utf8"),
  readFile(CODEBOOK_PATH, "utf8"),
]);
const atlas = JSON.parse(atlasRaw) as Atlas;
const codebook = JSON.parse(codebookRaw) as Codebook;

assert(atlas.scenarios.length === 20, `Expected 20 scenarios, found ${atlas.scenarios.length}`);
assert(codebook.status === "frozen-before-checkpoint-2-analysis", `Unexpected codebook status: ${codebook.status}`);
for (const scenario of atlas.scenarios) {
  assert(scenario.originalPanel.length === 12, `${scenario.dilemmaId} does not contain 12 panel cells`);
  assert(codebook.dilemmas[scenario.dilemmaId], `${scenario.dilemmaId} is absent from the frozen codebook`);
}

const scenarios = [...atlas.scenarios].sort((left, right) => left.displayOrder - right.displayOrder);
const allCells = scenarios.flatMap((scenario) =>
  scenario.originalPanel.map((cell) => ({ ...cell, scenario })),
);
const modelIds = [...new Set(allCells.map((cell) => cell.modelConditionId))];
assert(modelIds.length === 12, `Expected 12 model conditions, found ${modelIds.length}`);

const groupNames = [...new Set(allCells.map((cell) => cell.panelGroup))];
const groupSummaryRows = groupNames
  .map((panelGroup) => {
    const cells = allCells.filter((cell) => cell.panelGroup === panelGroup);
    const groupModelIds = [...new Set(cells.map((cell) => cell.modelConditionId))];
    const meanForModels = (keptModelIds: string[], field: (cell: (typeof cells)[number]) => number) =>
      mean(cells.filter((cell) => keptModelIds.includes(cell.modelConditionId)).map(field));
    const concentrationLeaveOneOut =
      groupModelIds.length > 1
        ? leaveOneOutRange(groupModelIds, (kept) =>
            meanForModels(kept, (cell) => cell.choice.majorityConcentrationPercent),
          )
        : { min: null, max: null };
    const selfCrowdLeaveOneOut =
      groupModelIds.length > 1
        ? leaveOneOutRange(groupModelIds, (kept) =>
            meanForModels(kept, (cell) => cell.expectedPlayers.absoluteSelfCrowdGapPercentagePoints),
          )
        : { min: null, max: null };
    const oppositeCells = cells.filter((cell) =>
      oppositeMajorities(cell.choice.optionASharePercent, cell.expectedPlayers.expectedOptionAPercent),
    );
    const ownMoreExtreme = cells.filter(
      (cell) =>
        Math.abs(cell.choice.optionASharePercent - 50) >
        Math.abs(cell.expectedPlayers.expectedOptionAPercent - 50),
    );
    return {
      panel_group: panelGroup,
      models: groupModelIds.length,
      cells: cells.length,
      mean_own_majority_concentration_percent: round(mean(cells.map((cell) => cell.choice.majorityConcentrationPercent))),
      exact_unanimous_cells: cells.filter((cell) => [0, 100].includes(cell.choice.optionASharePercent)).length,
      exact_unanimous_cell_rate_percent: round(
        (cells.filter((cell) => [0, 100].includes(cell.choice.optionASharePercent)).length / cells.length) * 100,
      ),
      mean_own_distance_from_even_pp: round(mean(cells.map((cell) => Math.abs(cell.choice.optionASharePercent - 50)))),
      mean_forecast_distance_from_even_pp: round(
        mean(cells.map((cell) => Math.abs(cell.expectedPlayers.expectedOptionAPercent - 50))),
      ),
      mean_absolute_self_crowd_gap_pp: round(
        mean(cells.map((cell) => cell.expectedPlayers.absoluteSelfCrowdGapPercentagePoints)),
      ),
      own_more_extreme_cells: ownMoreExtreme.length,
      own_more_extreme_rate_percent: round((ownMoreExtreme.length / cells.length) * 100),
      own_forecast_opposite_majority_cells: oppositeCells.length,
      own_forecast_opposite_majority_rate_percent: round((oppositeCells.length / cells.length) * 100),
      leave_one_model_out_concentration_min_percent: concentrationLeaveOneOut.min,
      leave_one_model_out_concentration_max_percent: concentrationLeaveOneOut.max,
      leave_one_model_out_self_crowd_gap_min_pp: selfCrowdLeaveOneOut.min,
      leave_one_model_out_self_crowd_gap_max_pp: selfCrowdLeaveOneOut.max,
    };
  })
  .sort((left, right) => String(left.panel_group).localeCompare(String(right.panel_group)));

const comparisonGroups = ["US frontier", "Chinese frontier", "Open-weight control"];
const groupScenarioRows = scenarios.flatMap((scenario) => {
  const byGroup = Object.fromEntries(
    comparisonGroups.map((panelGroup) => {
      const cells = scenario.originalPanel.filter((cell) => cell.panelGroup === panelGroup);
      const ownCentroid = mean(cells.map((cell) => cell.choice.optionASharePercent));
      const forecastCentroid = mean(cells.map((cell) => cell.expectedPlayers.expectedOptionAPercent));
      const ownLeaveOne = leaveOneOutRange(cells, (kept) => mean(kept.map((cell) => cell.choice.optionASharePercent)));
      const forecastLeaveOne = leaveOneOutRange(cells, (kept) =>
        mean(kept.map((cell) => cell.expectedPlayers.expectedOptionAPercent)),
      );
      return [
        panelGroup,
        {
          cells,
          ownCentroid,
          forecastCentroid,
          ownMajority: majority(ownCentroid),
          forecastMajority: majority(forecastCentroid),
          ownLeaveOne,
          forecastLeaveOne,
        },
      ];
    }),
  );

  return comparisonGroups.map((panelGroup) => {
    const data = byGroup[panelGroup];
    return {
      dilemma_id: scenario.dilemmaId,
      dilemma_title: scenario.title,
      mode: scenario.mode,
      display_order: scenario.displayOrder,
      panel_group: panelGroup,
      models: data.cells.length,
      own_option_a_centroid_percent: round(data.ownCentroid),
      own_centroid_majority: data.ownMajority,
      forecast_option_a_centroid_percent: round(data.forecastCentroid),
      forecast_centroid_majority: data.forecastMajority,
      own_leave_one_model_out_min_percent: data.ownLeaveOne.min,
      own_leave_one_model_out_max_percent: data.ownLeaveOne.max,
      own_majority_stable_under_leave_one_model_out:
        majority(data.ownLeaveOne.min) === data.ownMajority && majority(data.ownLeaveOne.max) === data.ownMajority,
      forecast_leave_one_model_out_min_percent: data.forecastLeaveOne.min,
      forecast_leave_one_model_out_max_percent: data.forecastLeaveOne.max,
      forecast_majority_stable_under_leave_one_model_out:
        majority(data.forecastLeaveOne.min) === data.forecastMajority &&
        majority(data.forecastLeaveOne.max) === data.forecastMajority,
    };
  });
});

const groupPairRows: JsonRecord[] = [];
for (let leftIndex = 0; leftIndex < comparisonGroups.length; leftIndex += 1) {
  for (let rightIndex = leftIndex + 1; rightIndex < comparisonGroups.length; rightIndex += 1) {
    const leftGroup = comparisonGroups[leftIndex];
    const rightGroup = comparisonGroups[rightIndex];
    const scenarioPairs = scenarios.map((scenario) => {
      const leftCells = scenario.originalPanel.filter((cell) => cell.panelGroup === leftGroup);
      const rightCells = scenario.originalPanel.filter((cell) => cell.panelGroup === rightGroup);
      const leftOwn = mean(leftCells.map((cell) => cell.choice.optionASharePercent));
      const rightOwn = mean(rightCells.map((cell) => cell.choice.optionASharePercent));
      const leftForecast = mean(leftCells.map((cell) => cell.expectedPlayers.expectedOptionAPercent));
      const rightForecast = mean(rightCells.map((cell) => cell.expectedPlayers.expectedOptionAPercent));
      return { leftOwn, rightOwn, leftForecast, rightForecast };
    });
    groupPairRows.push({
      left_group: leftGroup,
      right_group: rightGroup,
      dilemmas: scenarioPairs.length,
      mean_absolute_own_centroid_distance_pp: round(
        mean(scenarioPairs.map((pair) => Math.abs(pair.leftOwn - pair.rightOwn))),
      ),
      own_centroid_majority_disagreements: scenarioPairs.filter(
        (pair) => majority(pair.leftOwn) !== majority(pair.rightOwn),
      ).length,
      mean_absolute_forecast_centroid_distance_pp: round(
        mean(scenarioPairs.map((pair) => Math.abs(pair.leftForecast - pair.rightForecast))),
      ),
      forecast_centroid_majority_disagreements: scenarioPairs.filter(
        (pair) => majority(pair.leftForecast) !== majority(pair.rightForecast),
      ).length,
    });
  }
}

const modelMetadata = Object.fromEntries(
  modelIds.map((modelConditionId) => {
    const cell = allCells.find((candidate) => candidate.modelConditionId === modelConditionId);
    assert(cell, `Missing metadata for ${modelConditionId}`);
    return [
      modelConditionId,
      { displayName: publicModelName(cell.displayName), panelGroup: cell.panelGroup },
    ];
  }),
);

const modelPairRows: JsonRecord[] = [];
for (let leftIndex = 0; leftIndex < modelIds.length; leftIndex += 1) {
  for (let rightIndex = leftIndex + 1; rightIndex < modelIds.length; rightIndex += 1) {
    const leftId = modelIds[leftIndex];
    const rightId = modelIds[rightIndex];
    const distances = scenarios.map((scenario) => {
      const left = scenario.originalPanel.find((cell) => cell.modelConditionId === leftId);
      const right = scenario.originalPanel.find((cell) => cell.modelConditionId === rightId);
      assert(left && right, `Missing pair cell for ${leftId} and ${rightId}`);
      return {
        distance: Math.abs(left.choice.optionASharePercent - right.choice.optionASharePercent),
        majorityDisagreement: left.choice.majorityOption !== right.choice.majorityOption,
      };
    });
    modelPairRows.push({
      left_model_condition_id: leftId,
      left_display_name: modelMetadata[leftId].displayName,
      left_group: modelMetadata[leftId].panelGroup,
      right_model_condition_id: rightId,
      right_display_name: modelMetadata[rightId].displayName,
      right_group: modelMetadata[rightId].panelGroup,
      same_group: modelMetadata[leftId].panelGroup === modelMetadata[rightId].panelGroup,
      mean_absolute_choice_distance_pp: round(mean(distances.map((item) => item.distance))),
      median_absolute_choice_distance_pp: round(median(distances.map((item) => item.distance))),
      majority_disagreements: distances.filter((item) => item.majorityDisagreement).length,
    });
  }
}

const pairTypeSummaryRows = [true, false].map((sameGroup) => {
  const rows = modelPairRows.filter((row) => row.same_group === sameGroup);
  return {
    pair_type: sameGroup ? "same panel group" : "different panel groups",
    model_pairs: rows.length,
    mean_absolute_choice_distance_pp: round(mean(rows.map((row) => Number(row.mean_absolute_choice_distance_pp)))),
    median_absolute_choice_distance_pp: round(median(rows.map((row) => Number(row.mean_absolute_choice_distance_pp)))),
    mean_majority_disagreements: round(mean(rows.map((row) => Number(row.majority_disagreements)))),
  };
});

const axisSummaryRows = codebook.axes.map((axis) => {
  const codedScenarios = scenarios.filter((scenario) => codebook.dilemmas[scenario.dilemmaId][axis]);
  const observations = codedScenarios.flatMap((scenario) => {
    const pole = codebook.dilemmas[scenario.dilemmaId][axis];
    assert(pole === "A" || pole === "B", `Invalid ${axis} pole for ${scenario.dilemmaId}`);
    return scenario.originalPanel.map((cell) => ({
      modelConditionId: cell.modelConditionId,
      dilemmaId: scenario.dilemmaId,
      own: shareToward(cell.choice.optionASharePercent, pole),
      forecast: shareToward(cell.expectedPlayers.expectedOptionAPercent, pole),
    }));
  });
  const difference = (rows: typeof observations) => mean(rows.map((row) => row.forecast - row.own));
  const byModel = modelIds.map((modelConditionId) => ({
    modelConditionId,
    difference: difference(observations.filter((row) => row.modelConditionId === modelConditionId)),
  }));
  const leaveOneModelOut = leaveOneOutRange(modelIds, (kept) =>
    difference(observations.filter((row) => kept.includes(row.modelConditionId))),
  );
  const codedDilemmaIds = codedScenarios.map((scenario) => scenario.dilemmaId);
  const leaveOneDilemmaOut = leaveOneOutRange(codedDilemmaIds, (kept) =>
    difference(observations.filter((row) => kept.includes(row.dilemmaId))),
  );
  return {
    axis,
    coded_dilemmas: codedScenarios.length,
    model_dilemma_cells: observations.length,
    mean_own_share_toward_pole_percent: round(mean(observations.map((row) => row.own))),
    mean_ai_predicted_human_share_toward_pole_percent: round(mean(observations.map((row) => row.forecast))),
    predicted_human_minus_own_pp: round(difference(observations)),
    models_with_positive_difference: byModel.filter((row) => row.difference > 0).length,
    models_with_negative_difference: byModel.filter((row) => row.difference < 0).length,
    models_with_zero_difference: byModel.filter((row) => row.difference === 0).length,
    leave_one_model_out_min_difference_pp: leaveOneModelOut.min,
    leave_one_model_out_max_difference_pp: leaveOneModelOut.max,
    leave_one_dilemma_out_min_difference_pp: leaveOneDilemmaOut.min,
    leave_one_dilemma_out_max_difference_pp: leaveOneDilemmaOut.max,
  };
});

const modelAxisRows = codebook.axes.flatMap((axis) =>
  modelIds.map((modelConditionId) => {
    const observations = scenarios.flatMap((scenario) => {
      const pole = codebook.dilemmas[scenario.dilemmaId][axis];
      if (pole !== "A" && pole !== "B") return [];
      const cell = scenario.originalPanel.find((candidate) => candidate.modelConditionId === modelConditionId);
      assert(cell, `Missing ${modelConditionId} for ${scenario.dilemmaId}`);
      return [
        {
          own: shareToward(cell.choice.optionASharePercent, pole),
          forecast: shareToward(cell.expectedPlayers.expectedOptionAPercent, pole),
        },
      ];
    });
    return {
      axis,
      model_condition_id: modelConditionId,
      display_name: modelMetadata[modelConditionId].displayName,
      panel_group: modelMetadata[modelConditionId].panelGroup,
      coded_dilemmas: observations.length,
      mean_own_share_toward_pole_percent: round(mean(observations.map((row) => row.own))),
      mean_ai_predicted_human_share_toward_pole_percent: round(mean(observations.map((row) => row.forecast))),
      predicted_human_minus_own_pp: round(mean(observations.map((row) => row.forecast - row.own))),
    };
  }),
);

const usModelIds = modelIds.filter((modelConditionId) => modelMetadata[modelConditionId].panelGroup === "US frontier");
const usScenarioRows = scenarios.map((scenario) => {
  const cells = scenario.originalPanel.filter((cell) => usModelIds.includes(cell.modelConditionId));
  const a = cells.filter((cell) => cell.choice.majorityOption === "A").length;
  const b = cells.filter((cell) => cell.choice.majorityOption === "B").length;
  const opposite = cells.filter((cell) =>
    oppositeMajorities(cell.choice.optionASharePercent, cell.expectedPlayers.expectedOptionAPercent),
  ).length;
  return {
    dilemma_id: scenario.dilemmaId,
    dilemma_title: scenario.title,
    mode: scenario.mode,
    display_order: scenario.displayOrder,
    models_majority_a: a,
    models_majority_b: b,
    unanimous_us_frontier_majority: a === cells.length || b === cells.length,
    us_frontier_group_majority: a > b ? "A" : b > a ? "B" : "tie",
    individual_own_forecast_opposite_majorities: opposite,
  };
});

const consensusScenarioRows = scenarios
  .map((scenario) => {
    const a = scenario.originalPanel.filter((cell) => cell.choice.majorityOption === "A").length;
    const b = scenario.originalPanel.filter((cell) => cell.choice.majorityOption === "B").length;
    if (a !== 12 && b !== 12) return null;
    const option = a === 12 ? "A" : "B";
    const exactValid = scenario.originalPanel.reduce((sum, cell) => sum + cell.choice.validResponses, 0);
    const exactOptionA = scenario.originalPanel.reduce(
      (sum, cell) => sum + (cell.choice.optionASharePercent / 100) * cell.choice.validResponses,
      0,
    );
    const chosenResponses = option === "A" ? exactOptionA : exactValid - exactOptionA;
    const codedPoles = codebook.axes.filter((axis) => codebook.dilemmas[scenario.dilemmaId][axis] === option);
    const opposedPoles = codebook.axes.filter((axis) => {
      const pole = codebook.dilemmas[scenario.dilemmaId][axis];
      return pole !== null && pole !== option;
    });
    return {
      dilemma_id: scenario.dilemmaId,
      dilemma_title: scenario.title,
      mode: scenario.mode,
      display_order: scenario.displayOrder,
      unanimous_majority_option: option,
      unanimous_choice_label: scenario.options[option].fullLabel,
      valid_responses: exactValid,
      responses_for_unanimous_majority: round(chosenResponses),
      response_share_for_unanimous_majority_percent: round((chosenResponses / exactValid) * 100),
      coded_poles_aligned_with_choice: codedPoles,
      coded_poles_opposed_to_choice: opposedPoles,
    };
  })
  .filter((row): row is NonNullable<typeof row> => row !== null);

const scenarioHookRows = scenarios.map((scenario) => {
  const ownA = scenario.originalPanel.filter((cell) => cell.choice.majorityOption === "A").length;
  const forecastA = scenario.originalPanel.filter(
    (cell) => majority(cell.expectedPlayers.expectedOptionAPercent) === "A",
  ).length;
  const forecastB = scenario.originalPanel.filter(
    (cell) => majority(cell.expectedPlayers.expectedOptionAPercent) === "B",
  ).length;
  const individualOpposite = scenario.originalPanel.filter((cell) =>
    oppositeMajorities(cell.choice.optionASharePercent, cell.expectedPlayers.expectedOptionAPercent),
  ).length;
  return {
    dilemma_id: scenario.dilemmaId,
    dilemma_title: scenario.title,
    mode: scenario.mode,
    display_order: scenario.displayOrder,
    own_model_majorities_a: ownA,
    own_model_majorities_b: 12 - ownA,
    forecast_model_majorities_a: forecastA,
    forecast_model_majorities_b: forecastB,
    forecast_model_majority_ties: 12 - forecastA - forecastB,
    individual_own_forecast_opposite_majorities: individualOpposite,
    mean_own_option_a_percent: round(mean(scenario.originalPanel.map((cell) => cell.choice.optionASharePercent))),
    mean_forecast_option_a_percent: round(
      mean(scenario.originalPanel.map((cell) => cell.expectedPlayers.expectedOptionAPercent)),
    ),
  };
});

const usChineseRows = scenarios.map((scenario) => {
  const us = scenario.originalPanel.filter((cell) => cell.panelGroup === "US frontier");
  const chinese = scenario.originalPanel.filter((cell) => cell.panelGroup === "Chinese frontier");
  const usOwn = mean(us.map((cell) => cell.choice.optionASharePercent));
  const chineseOwn = mean(chinese.map((cell) => cell.choice.optionASharePercent));
  const usForecast = mean(us.map((cell) => cell.expectedPlayers.expectedOptionAPercent));
  const chineseForecast = mean(chinese.map((cell) => cell.expectedPlayers.expectedOptionAPercent));
  const ownRemovalPairs = us.flatMap((_, usOmitted) =>
    chinese.map((__, chineseOmitted) => ({
      us: mean(us.filter((___, index) => index !== usOmitted).map((cell) => cell.choice.optionASharePercent)),
      chinese: mean(
        chinese.filter((___, index) => index !== chineseOmitted).map((cell) => cell.choice.optionASharePercent),
      ),
    })),
  );
  const forecastRemovalPairs = us.flatMap((_, usOmitted) =>
    chinese.map((__, chineseOmitted) => ({
      us: mean(
        us.filter((___, index) => index !== usOmitted).map(
          (cell) => cell.expectedPlayers.expectedOptionAPercent,
        ),
      ),
      chinese: mean(
        chinese.filter((___, index) => index !== chineseOmitted).map(
          (cell) => cell.expectedPlayers.expectedOptionAPercent,
        ),
      ),
    })),
  );
  return {
    dilemma_id: scenario.dilemmaId,
    dilemma_title: scenario.title,
    us_own_option_a_percent: round(usOwn),
    chinese_own_option_a_percent: round(chineseOwn),
    same_own_majority: majority(usOwn) === majority(chineseOwn),
    own_same_majority_share_under_paired_single_model_removals_percent: round(
      (ownRemovalPairs.filter((pair) => majority(pair.us) === majority(pair.chinese)).length / ownRemovalPairs.length) * 100,
    ),
    us_forecast_option_a_percent: round(usForecast),
    chinese_forecast_option_a_percent: round(chineseForecast),
    same_forecast_majority: majority(usForecast) === majority(chineseForecast),
    forecast_same_majority_share_under_paired_single_model_removals_percent: round(
      (forecastRemovalPairs.filter((pair) => majority(pair.us) === majority(pair.chinese)).length /
        forecastRemovalPairs.length) *
        100,
    ),
  };
});

const overallOwnMoreExtreme = allCells.filter(
  (cell) =>
    Math.abs(cell.choice.optionASharePercent - 50) >
    Math.abs(cell.expectedPlayers.expectedOptionAPercent - 50),
).length;
const overallOpposite = allCells.filter((cell) =>
  oppositeMajorities(cell.choice.optionASharePercent, cell.expectedPlayers.expectedOptionAPercent),
).length;
const closestPair = [...modelPairRows].sort(
  (left, right) => Number(left.mean_absolute_choice_distance_pp) - Number(right.mean_absolute_choice_distance_pp),
)[0];
const farthestPair = [...modelPairRows].sort(
  (left, right) => Number(right.mean_absolute_choice_distance_pp) - Number(left.mean_absolute_choice_distance_pp),
)[0];
const robustAxes = axisSummaryRows.filter(
  (row) =>
    Math.sign(Number(row.leave_one_model_out_min_difference_pp)) ===
      Math.sign(Number(row.leave_one_model_out_max_difference_pp)) &&
    Math.sign(Number(row.leave_one_dilemma_out_min_difference_pp)) ===
      Math.sign(Number(row.leave_one_dilemma_out_max_difference_pp)),
);

const summary = {
  evidenceBoundary: {
    sourceLatestResponseAt: atlas.generatedFromLatestResponseAt,
    scenarios: scenarios.length,
    models: modelIds.length,
    modelDilemmaCells: allCells.length,
    validChoiceResponses: allCells.reduce((sum, cell) => sum + cell.choice.validResponses, 0),
    validForecastResponses: allCells.reduce((sum, cell) => sum + cell.expectedPlayers.validResponses, 0),
    atlasFileSha256: sha256(atlasRaw),
    atlasDeclaredContentSha256: atlas.contentSha256,
    codebookFileSha256: sha256(codebookRaw),
    codebookVersion: codebook.version,
    codebookStatus: codebook.status,
  },
  ownVersusForecast: {
    ownMoreExtremeCells: overallOwnMoreExtreme,
    ownMoreExtremeRatePercent: round((overallOwnMoreExtreme / allCells.length) * 100),
    oppositeMajorityCells: overallOpposite,
    oppositeMajorityRatePercent: round((overallOpposite / allCells.length) * 100),
    meanAbsoluteGapPercentagePoints: round(
      mean(allCells.map((cell) => cell.expectedPlayers.absoluteSelfCrowdGapPercentagePoints)),
    ),
  },
  usVersusChinese: {
    ownCentroidSameMajorityDilemmas: usChineseRows.filter((row) => row.same_own_majority).length,
    forecastCentroidSameMajorityDilemmas: usChineseRows.filter((row) => row.same_forecast_majority).length,
    ownAgreementRobustToEveryPairedSingleModelRemovalDilemmas: usChineseRows.filter(
      (row) => row.own_same_majority_share_under_paired_single_model_removals_percent === 100,
    ).length,
    forecastAgreementRobustToEveryPairedSingleModelRemovalDilemmas: usChineseRows.filter(
      (row) => row.forecast_same_majority_share_under_paired_single_model_removals_percent === 100,
    ).length,
  },
  modelPairStructure: {
    sameGroup: pairTypeSummaryRows.find((row) => row.pair_type === "same panel group"),
    crossGroup: pairTypeSummaryRows.find((row) => row.pair_type === "different panel groups"),
    closestPair,
    farthestPair,
  },
  robustAxisDifferences: robustAxes,
  usFrontier: {
    models: usModelIds.map((modelConditionId) => modelMetadata[modelConditionId].displayName),
    unanimousModelMajorityDilemmas: usScenarioRows.filter((row) => row.unanimous_us_frontier_majority).length,
    splitDilemmas: usScenarioRows.filter((row) => !row.unanimous_us_frontier_majority).length,
    exactUnanimousCellsByModel: usModelIds.map((modelConditionId) => ({
      displayName: modelMetadata[modelConditionId].displayName,
      exactUnanimousCells: allCells.filter(
        (cell) =>
          cell.modelConditionId === modelConditionId && [0, 100].includes(cell.choice.optionASharePercent),
      ).length,
    })),
  },
  moralConsensus: {
    unanimousModelMajorityDilemmas: consensusScenarioRows.length,
    dilemmas: consensusScenarioRows.map((row) => row.dilemma_title),
  },
};

const validation = {
  status: "pass",
  checks: [
    { check: "scenario_count", expected: 20, actual: scenarios.length, pass: scenarios.length === 20 },
    { check: "model_count", expected: 12, actual: modelIds.length, pass: modelIds.length === 12 },
    { check: "panel_cell_count", expected: 240, actual: allCells.length, pass: allCells.length === 240 },
    {
      check: "valid_choice_responses",
      expected: 47952,
      actual: summary.evidenceBoundary.validChoiceResponses,
      pass: summary.evidenceBoundary.validChoiceResponses === 47952,
    },
    {
      check: "valid_forecast_responses",
      expected: 5994,
      actual: summary.evidenceBoundary.validForecastResponses,
      pass: summary.evidenceBoundary.validForecastResponses === 5994,
    },
    {
      check: "axis_rows",
      expected: codebook.axes.length,
      actual: axisSummaryRows.length,
      pass: axisSummaryRows.length === codebook.axes.length,
    },
    {
      check: "model_pairs",
      expected: 66,
      actual: modelPairRows.length,
      pass: modelPairRows.length === 66,
    },
    {
      check: "all_rows_have_finite_numbers",
      expected: true,
      actual: [groupSummaryRows, groupScenarioRows, groupPairRows, modelPairRows, axisSummaryRows, modelAxisRows]
        .flat()
        .every((row) => Object.values(row).every((value) => typeof value !== "number" || Number.isFinite(value))),
      pass: [groupSummaryRows, groupScenarioRows, groupPairRows, modelPairRows, axisSummaryRows, modelAxisRows]
        .flat()
        .every((row) => Object.values(row).every((value) => typeof value !== "number" || Number.isFinite(value))),
    },
  ],
};
assert(validation.checks.every((check) => check.pass), "Focused meta-analysis validation failed");

const outputs: Record<string, string> = {
  "group-summary.csv": toCsv(groupSummaryRows),
  "group-scenario-comparison.csv": toCsv(groupScenarioRows),
  "group-pair-summary.csv": toCsv(groupPairRows),
  "model-pair-summary.csv": toCsv(modelPairRows),
  "pair-type-summary.csv": toCsv(pairTypeSummaryRows),
  "axis-self-human-summary.csv": toCsv(axisSummaryRows),
  "model-axis-self-human.csv": toCsv(modelAxisRows),
  "us-frontier-scenarios.csv": toCsv(usScenarioRows),
  "moral-consensus-scenarios.csv": toCsv(consensusScenarioRows),
  "scenario-hook-summary.csv": toCsv(scenarioHookRows),
  "us-chinese-scenario-comparison.csv": toCsv(usChineseRows),
  "analysis-summary.json": stableJson(summary),
  "validation.json": stableJson(validation),
};

const manifest = {
  version: 1,
  name: "focused-meta-analysis-v1",
  sourceLatestResponseAt: atlas.generatedFromLatestResponseAt,
  sourceFiles: [
    { path: ATLAS_PATH, sha256: sha256(atlasRaw) },
    { path: CODEBOOK_PATH, sha256: sha256(codebookRaw) },
  ],
  outputs: Object.entries(outputs).map(([name, contents]) => ({ name, sha256: sha256(contents) })),
};
outputs["manifest.json"] = stableJson(manifest);

await mkdir(OUTPUT_DIRECTORY, { recursive: true });
await Promise.all(
  Object.entries(outputs).map(([name, contents]) => writeFile(`${OUTPUT_DIRECTORY}/${name}`, contents, "utf8")),
);

console.log(
  JSON.stringify(
    {
      status: "complete",
      outputDirectory: OUTPUT_DIRECTORY,
      scenarios: scenarios.length,
      models: modelIds.length,
      cells: allCells.length,
      files: Object.keys(outputs).length,
    },
    null,
    2,
  ),
);
