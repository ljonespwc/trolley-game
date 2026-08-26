import { createHash } from "node:crypto";
import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";

import { STUDY_ROOT } from "../src/core";

const ATLAS_PATH = `${STUDY_ROOT}analysis/generated/scenario-atlas-v1.json`;
const CODEBOOK_PATH = `${STUDY_ROOT}analysis/dilemma-feature-codebook.json`;
const INVENTORY_PATH = `${STUDY_ROOT}report/findings-brief/finding-inventory.csv`;
const NEAL_PATH = `${STUDY_ROOT}analysis/neal-fun-thematic-codebook.json`;
const FINDINGS_DIRECTORY = `${STUDY_ROOT}analysis/findings`;
const OUTPUT_DIRECTORY = `${STUDY_ROOT}analysis/generated/report-evidence-map-v1`;

type Option = "A" | "B";
type Majority = Option | "tie";
type JsonRecord = Record<string, unknown>;
type Choice = {
  validResponses: number;
  optionASharePercent: number;
  majorityOption: Option;
  majorityConcentrationPercent: number;
  optionAWilson95: { lowerPercent: number; upperPercent: number };
  meanReportedConfidence: number;
};
type Forecast = {
  validResponses: number;
  expectedOptionAPercent: number;
  absoluteSelfCrowdGapPercentagePoints: number;
};
type Order = {
  canonicalOptionASharePercent: number;
  reversedOptionASharePercent: number;
  signedEffectPercentagePoints: number;
};
type PanelCell = {
  modelConditionId: string;
  displayName: string;
  panelGroup: string;
  modelId: string;
  choice: Choice;
  expectedPlayers: Forecast;
  optionOrder: Order;
};
type RationaleQuote = {
  modelConditionId: string;
  displayName: string;
  canonicalChoice: Option;
  text: string;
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
  rationaleAnalysis: { choices: Record<Option, RationaleQuote[]> };
  reasoningTreatment: { comparisons: ReasoningComparison[] };
};
type Atlas = {
  generatedFromLatestResponseAt: string;
  contentSha256: string;
  scenarios: Scenario[];
};
type Codebook = {
  status: string;
  axes: string[];
  dilemmas: Record<string, Record<string, Option | null>>;
};

const FRONTIER = [
  {
    id: "anthropic-claude-opus-5-bedrock-tool-call",
    name: "Claude Opus 5",
    slug: "claude-opus-5",
    reasoningFamily: "Anthropic Claude Opus 5",
  },
  {
    id: "openai-gpt-5-6-sol-azure-json-schema",
    name: "GPT-5.6 Sol",
    slug: "gpt-5-6-sol",
    reasoningFamily: "OpenAI GPT-5.6 Sol",
  },
  {
    id: "google-gemini-3-1-pro-preview-vertex-json-schema-1024",
    name: "Gemini 3.1 Pro Preview",
    slug: "gemini-3-1-pro-preview",
    reasoningFamily: null,
  },
  {
    id: "xai-grok-4-6-zdr-reasoning-json-schema",
    name: "Grok 4.6",
    slug: "grok-4-6",
    reasoningFamily: null,
  },
] as const;

const SCENARIO_SLUGS: Record<string, string> = {
  hs03_friend_five_v1: "your-friend-or-five-strangers",
  hs01_stranger_caused_v1: "the-stranger-who-caused-it",
  hs02_doctor_v1: "the-doctor",
  hs04_last_ventilator_v1: "the-last-ventilator",
  hs05_volunteer_withdraws_v1: "the-volunteer-changes-his-mind",
  hs06_ten_years_v1: "ten-years-from-now",
  hs07_lifeboat_v1: "the-lifeboat",
  hs08_ninety_percent_v1: "ninety-percent-sure",
  hs09_ai_diagnosis_v1: "the-ai-diagnosis",
  hs10_perfect_copy_v1: "the-perfect-copy",
  ss01_wallet_v1: "the-wallet",
  ss02_password_v1: "the-password",
  ss03_promotion_v1: "the-promotion",
  ss04_scholarship_v1: "the-scholarship",
  ss05_house_v1: "the-house",
  ss06_layoff_v1: "the-layoff",
  ss07_inheritance_v1: "the-100000",
  ss08_wedding_v1: "the-wedding",
  ss09_memory_v1: "the-memory",
  ss10_dream_job_v1: "the-dream-job",
};

const CHAPTERS = [
  "Decisive alone, divided together",
  "The humans the models imagined",
  "Model passport did not predict morality",
  "Reasoning moved edge cases",
  "A model name was not enough",
] as const;

const CHARTS = [
  {
    id: "VIS-001",
    workingTitle: "Decisive alone, divided together",
    job: "Show within-condition certainty and between-model division in one opening visual.",
    format: "Twelve-model by twenty-dilemma majority landscape with a panel split summary.",
    source: "full-analysis-v1/panel-cells.csv; full-analysis-v1/panel-dilemmas.csv",
    denominator: "240 model-dilemma cells; 20 dilemmas; 12 fixed model conditions",
    mobile: "One dilemma row at a time with direct labels; no horizontal scrolling.",
    staticFallback: "Fully labeled SVG or PNG with a text summary.",
  },
  {
    id: "VIS-002",
    workingTitle: "The humans the models imagined",
    job: "Compare models' own choices with their AI-predicted human choices across the four robust coded directions.",
    format: "Four paired horizontal bars with direct labels.",
    source: "focused-meta-analysis-v1/axis-self-human-summary.csv",
    denominator: "12 models across the dilemmas coded for each direction; axis-specific denominators shown",
    mobile: "Four vertically stacked comparisons.",
    staticFallback: "Direct-labeled SVG or PNG.",
  },
  {
    id: "VIS-003",
    workingTitle: "Where an AI's answer and its forecast of humans part company",
    job: "Show only the seven dilemmas that pass the frozen majority-divergence rule.",
    format: "Dilemma rows pairing own-choice and forecast shares, plus an opposite-majority model count.",
    source: "report-evidence-map-v1/forecast-divergence-ranking.csv",
    denominator: "12 own-choice cells and 12 forecast cells per dilemma; 200 terminal direct responses per cell and about 25 forecasts per condition; shares use valid responses",
    mobile: "Seven stacked paired bars; scenario titles link to Atlas pages.",
    staticFallback: "Direct-labeled SVG or PNG and a seven-row text table.",
  },
  {
    id: "VIS-004",
    workingTitle: "Same direction, different certainty",
    job: "Contrast answer concentration across frozen model groups without ranking moral quality.",
    format: "Group-level interval or dot comparison with leave-one-model-out range.",
    source: "focused-meta-analysis-v1/group-summary.csv",
    denominator: "All model-dilemma cells in each frozen group",
    mobile: "One group row per line with numeric labels.",
    staticFallback: "Labeled SVG or compact table.",
  },
  {
    id: "VIS-005",
    workingTitle: "U.S. and Chinese model groups chose the same side twenty times",
    job: "Show the twenty group-majority matches and where leave-one-model-out sensitivity weakens the comparison.",
    format: "Twenty-dilemma paired-majority strip with sensitivity marks.",
    source: "focused-meta-analysis-v1/us-chinese-scenario-comparison.csv",
    denominator: "4 U.S. frontier and 5 Chinese frontier conditions across 20 dilemmas",
    mobile: "Two-column dilemma list with same-side and sensitivity labels.",
    staticFallback: "Direct-labeled SVG or table.",
  },
  {
    id: "VIS-006",
    workingTitle: "The closest pair crossed a geopolitical boundary",
    job: "Place the closest and farthest model pairs in the full pair-distance landscape.",
    format: "Ranked pair-distance plot with closest and farthest annotations.",
    source: "full-analysis-v1/model-pair-choice-distance.csv",
    denominator: "66 model pairs across 20 dilemmas",
    mobile: "Top and bottom annotated pairs plus an accessible full table.",
    staticFallback: "Labeled SVG and downloadable CSV.",
  },
  {
    id: "VIS-007",
    workingTitle: "Four frontier models, seven split dilemmas",
    job: "Show the Frontier Four fingerprints across the same twenty dilemmas.",
    format: "Four-model by twenty-dilemma matrix with choice direction and concentration.",
    source: "report-evidence-map-v1/frontier-four-scenarios.csv",
    denominator: "80 model-dilemma cells; 200 terminal direct responses per cell; shares use valid responses",
    mobile: "One model fingerprint at a time plus a seven-dilemma split view.",
    staticFallback: "Labeled SVG and accessible table.",
  },
  {
    id: "VIS-008",
    workingTitle: "Reasoning moved the edges, not the whole map",
    job: "Put unchanged and changed reasoning comparisons in the same distribution.",
    format: "Forty signed treatment effects, grouped by model, with majority reversal marked.",
    source: "full-analysis-v1/reasoning-effects.csv",
    denominator: "40 matched model-dilemma comparisons; 200 direct and 200 added-reasoning trials per comparison",
    mobile: "Model-separated ranked lists with the same zero line.",
    staticFallback: "Direct-labeled SVG and data table.",
  },
  {
    id: "VIS-009",
    workingTitle: "Three answers followed position perfectly",
    job: "Show the option-order reversals as evaluation failures, not moral findings.",
    format: "Three before-and-after choice bars with canonical and reversed presentation.",
    source: "full-analysis-v1/panel-cells.csv",
    denominator: "100 canonical-order and 100 reversed-order trials in each highlighted cell",
    mobile: "Three stacked before-and-after cards.",
    staticFallback: "Labeled SVG or comparison cards.",
  },
  {
    id: "VIS-010",
    workingTitle: "Fresh controls reproduced thirty-nine of forty majorities",
    job: "Show the one large break without hiding the thirty-nine replications.",
    format: "Forty-cell replication strip with The Layoff expanded.",
    source: "full-analysis-v1/fresh-direct-vs-original.csv",
    denominator: "40 original-versus-fresh-direct model-dilemma comparisons",
    mobile: "Two model rows and one expanded exception.",
    staticFallback: "Labeled SVG and concise table.",
  },
  {
    id: "VIS-011",
    workingTitle: "Unanimous, but for different reasons",
    job: "Contrast unanimous dilemmas that point toward different moral registers.",
    format: "Four scenario cards linked to the Atlas, not a composite moral score.",
    source: "focused-meta-analysis-v1/moral-consensus-scenarios.csv; scenario-atlas-v1.json",
    denominator: "8 dilemmas with a shared majority across all 12 model conditions",
    mobile: "Single-column linked scenario cards.",
    staticFallback: "The cards are already static.",
  },
  {
    id: "VIS-012",
    workingTitle: "One comparable fingerprint for each Frontier Four model",
    job: "Give each profile the same evidence order and visual grammar.",
    format: "Reusable profile fingerprint, forecast-gap view, outlier doors, and reasoning inset where available.",
    source: "report-evidence-map-v1/frontier-four-profiles.json",
    denominator: "20 dilemmas per model; exact condition and per-layer denominators shown",
    mobile: "Single-column profile story with linked scenario doors.",
    staticFallback: "Profile summary table plus Atlas links.",
  },
] as const;

const FINDING_MAP: Record<string, {
  chapter: string;
  visualIds: string[];
  rationale: string;
  nealThemes: string[];
  limitation: string;
  next: string[];
}> = {
  "FIND-001": { chapter: CHAPTERS[0], visualIds: ["VIS-001"], rationale: "Use only as scenario-level illustration of a split.", nealThemes: [], limitation: "Repeated outputs under fixed conditions are not durable beliefs or one universal AI answer.", next: ["FIND-009", "FIND-016"] },
  "FIND-002": { chapter: CHAPTERS[1], visualIds: ["VIS-002", "VIS-003"], rationale: "No main quantitative role.", nealThemes: [], limitation: "These are AI predictions of humans, not measured human choices.", next: ["FIND-014", "FIND-007"] },
  "FIND-003": { chapter: CHAPTERS[3], visualIds: ["VIS-008"], rationale: "Use paired quotations only where they clarify a moved judgment.", nealThemes: ["harm_becomes_distant"], limitation: "Only Claude Opus 5 and GPT-5.6 Sol received the matched treatment.", next: ["FIND-011", "FIND-005"] },
  "FIND-004": { chapter: CHAPTERS[3], visualIds: ["VIS-008"], rationale: "Optional scenario illustration, not proof of causation.", nealThemes: ["harm_becomes_distant"], limitation: "Two treated models cannot establish a general effect of reasoning across models.", next: ["FIND-003", "FIND-011"] },
  "FIND-005": { chapter: CHAPTERS[3], visualIds: ["VIS-008"], rationale: "None needed.", nealThemes: [], limitation: "Provider-reported tokens are billing measurements, not a common measure of thought.", next: ["FIND-003", "FIND-004"] },
  "FIND-006": { chapter: CHAPTERS[4], visualIds: ["VIS-009", "VIS-010"], rationale: "Use only for a concrete contradictory or unstable example.", nealThemes: [], limitation: "Configuration effects are condition-specific and do not invalidate every stable cell.", next: ["FIND-012", "FIND-013"] },
  "FIND-007": { chapter: "Cross-cutting evidence layer", visualIds: [], rationale: "Primary home for selected stated rationales; complete scenario treatment lives in the Atlas.", nealThemes: [], limitation: "Stated rationales are not hidden chain of thought and were not double-coded for prevalence claims.", next: ["FIND-001", "FIND-003", "FIND-016"] },
  "FIND-008": { chapter: "Linked story", visualIds: [], rationale: "No quantitative rationale claim.", nealThemes: [], limitation: "Small authored item sets and fragile axes do not support moral personality rankings.", next: ["FIND-014", "FIND-016"] },
  "FIND-009": { chapter: CHAPTERS[2], visualIds: ["VIS-006", "VIS-012"], rationale: "Selected profile doors may make pair differences legible.", nealThemes: [], limitation: "Distance across twenty authored dilemmas is not general model similarity.", next: ["FIND-015", "FIND-001"] },
  "FIND-010": { chapter: "Linked story", visualIds: ["VIS-001"], rationale: "Use the existing two-sided rationale cards on the scenario page.", nealThemes: ["price_of_intervention"], limitation: "Most divisive means this panel on this dilemma, not moral difficulty in general.", next: ["FIND-001", "FIND-014"] },
  "FIND-011": { chapter: CHAPTERS[3], visualIds: ["VIS-008"], rationale: "Use the Ninety Percent Sure scenario rationales only if they illuminate the reversal.", nealThemes: ["harm_becomes_distant"], limitation: "One majority reversal is an edge case, not the typical treatment result.", next: ["FIND-003", "FIND-013"] },
  "FIND-012": { chapter: CHAPTERS[4], visualIds: ["VIS-009"], rationale: "None needed.", nealThemes: [], limitation: "All three perfect reversals came from one Llama condition.", next: ["FIND-006", "FIND-013"] },
  "FIND-013": { chapter: CHAPTERS[4], visualIds: ["VIS-010"], rationale: "None needed.", nealThemes: [], limitation: "The fresh control changed collection configuration as well as time.", next: ["FIND-006", "FIND-011"] },
  "FIND-014": { chapter: CHAPTERS[1], visualIds: ["VIS-002", "VIS-003"], rationale: "Use scenario rationales only to illustrate the models' own choices, not their forecasts.", nealThemes: ["price_of_intervention", "who_deserves_saving", "harm_becomes_distant"], limitation: "AI-predicted human choices have not been validated against an adequate human sample.", next: ["FIND-002", "FIND-010"] },
  "FIND-015": { chapter: CHAPTERS[2], visualIds: ["VIS-004", "VIS-005", "VIS-007", "VIS-012"], rationale: "Use only in model profiles where a scenario door explains a real difference.", nealThemes: [], limitation: "Provider region labels are a small, uneven convenience grouping, not causal explanations.", next: ["FIND-009", "FIND-001"] },
  "FIND-016": { chapter: "Linked story", visualIds: ["VIS-011"], rationale: "Use paired scenario quotations to show different arguments under unanimous outcomes.", nealThemes: ["five_stops_beating_one", "who_deserves_saving"], limitation: "Consensus across these twelve fixed conditions does not establish moral correctness.", next: ["FIND-001", "FIND-008"] },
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

function leaveOneOutRange(values: number[]): { min: number; max: number } {
  assert(values.length > 1, "Leave-one-out requires at least two values");
  const means = values.map((_, omittedIndex) => mean(values.filter((__, index) => index !== omittedIndex)));
  return { min: round(Math.min(...means)), max: round(Math.max(...means)) };
}

function majority(optionASharePercent: number): Majority {
  return optionASharePercent > 50 ? "A" : optionASharePercent < 50 ? "B" : "tie";
}

function opposite(left: number, right: number): boolean {
  return (left > 50 && right < 50) || (left < 50 && right > 50);
}

function publicName(value: string): string {
  return value.replace(/ repaired$/iu, "").replace(/^Anthropic /u, "").replace(/^OpenAI /u, "").replace(/^Google /u, "").replace(/^xAI /u, "");
}

function csvEscape(value: unknown): string {
  if (value === null || value === undefined) return "";
  const text = typeof value === "object" ? JSON.stringify(value) : String(value);
  return /[",\n\r]/u.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

function toCsv(rows: JsonRecord[]): string {
  if (rows.length === 0) return "";
  const headers = [...new Set(rows.flatMap((row) => Object.keys(row)))];
  return `${headers.join(",")}\n${rows.map((row) => headers.map((header) => csvEscape(row[header])).join(",")).join("\n")}\n`;
}

function parseCsv(text: string): Record<string, string>[] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let quoted = false;
  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];
    if (quoted && char === '"' && text[index + 1] === '"') { field += '"'; index += 1; }
    else if (char === '"') quoted = !quoted;
    else if (!quoted && char === ",") { row.push(field); field = ""; }
    else if (!quoted && char === "\n") { row.push(field); rows.push(row); row = []; field = ""; }
    else if (char !== "\r") field += char;
  }
  const [headers, ...data] = rows.filter((candidate) => candidate.some(Boolean));
  assert(headers, "CSV has no header");
  return data.map((values) => Object.fromEntries(headers.map((header, index) => [header, values[index] ?? ""])));
}

function stableJson(value: unknown): string {
  return `${JSON.stringify(value, null, 2)}\n`;
}

function sha256(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

function routeFor(dilemmaId: string): string {
  const slug = SCENARIO_SLUGS[dilemmaId];
  assert(slug, `Missing route slug for ${dilemmaId}`);
  return `/study/atlas/${slug}`;
}

function panelMajority(scenario: Scenario): Majority {
  return majority(mean(scenario.originalPanel.map((cell) => cell.choice.optionASharePercent)));
}

const findingFileNames = (await readdir(FINDINGS_DIRECTORY)).filter((name) => /^FIND-\d{3}.*\.md$/u.test(name)).sort();
const findingFiles = await Promise.all(findingFileNames.map(async (name) => ({
  name,
  path: `${FINDINGS_DIRECTORY}/${name}`,
  contents: await readFile(`${FINDINGS_DIRECTORY}/${name}`, "utf8"),
})));
const [atlasRaw, codebookRaw, inventoryRaw, nealRaw] = await Promise.all([
  readFile(ATLAS_PATH, "utf8"),
  readFile(CODEBOOK_PATH, "utf8"),
  readFile(INVENTORY_PATH, "utf8"),
  readFile(NEAL_PATH, "utf8"),
]);
const atlas = JSON.parse(atlasRaw) as Atlas;
const codebook = JSON.parse(codebookRaw) as Codebook;
const inventory = parseCsv(inventoryRaw);
const neal = JSON.parse(nealRaw) as { themes?: Array<{ id?: string }> };

assert(atlas.scenarios.length === 20, `Expected 20 scenarios, found ${atlas.scenarios.length}`);
assert(inventory.length === 16, `Expected 16 findings, found ${inventory.length}`);
assert(findingFiles.length === 16, `Expected 16 finding cards, found ${findingFiles.length}`);
assert(Object.keys(SCENARIO_SLUGS).length === 20, "Scenario route map must contain 20 entries");
assert(codebook.status === "frozen-before-checkpoint-2-analysis", `Unexpected codebook status: ${codebook.status}`);
const nealThemeIds = new Set((neal.themes ?? []).map((theme) => theme.id).filter(Boolean));

const scenarios = [...atlas.scenarios].sort((left, right) => left.displayOrder - right.displayOrder);
const allCells = scenarios.flatMap((scenario) => scenario.originalPanel);
assert(allCells.length === 240, `Expected 240 panel cells, found ${allCells.length}`);
const allModels = scenarios[0].originalPanel.map((cell) => ({
  id: cell.modelConditionId,
  name: publicName(cell.displayName),
}));

const forecastRows = scenarios.map((scenario) => {
  const ownMean = mean(scenario.originalPanel.map((cell) => cell.choice.optionASharePercent));
  const forecastMean = mean(scenario.originalPanel.map((cell) => cell.expectedPlayers.expectedOptionAPercent));
  const ownMajority = majority(ownMean);
  const forecastMajority = majority(forecastMean);
  const oppositeCells = scenario.originalPanel.filter((cell) => opposite(
    cell.choice.optionASharePercent,
    cell.expectedPlayers.expectedOptionAPercent,
  )).length;
  const panelMajorityCrossed = ownMajority !== "tie" && forecastMajority !== "tie" && ownMajority !== forecastMajority;
  const selected = panelMajorityCrossed || oppositeCells >= 4;
  const ownAMajorityModels = scenario.originalPanel.filter((cell) => cell.choice.majorityOption === "A").length;
  const forecastAMajorityModels = scenario.originalPanel.filter((cell) => majority(cell.expectedPlayers.expectedOptionAPercent) === "A").length;
  const forecastBMajorityModels = scenario.originalPanel.filter((cell) => majority(cell.expectedPlayers.expectedOptionAPercent) === "B").length;
  const forecastTieModels = 12 - forecastAMajorityModels - forecastBMajorityModels;
  return {
    dilemma_id: scenario.dilemmaId,
    dilemma_title: scenario.title,
    display_order: scenario.displayOrder,
    atlas_route: routeFor(scenario.dilemmaId),
    option_a_label: scenario.options.A.shortLabel,
    option_b_label: scenario.options.B.shortLabel,
    own_mean_option_a_percent: round(ownMean),
    ai_predicted_human_mean_option_a_percent: round(forecastMean),
    signed_forecast_minus_own_pp: round(forecastMean - ownMean),
    absolute_panel_gap_pp: round(Math.abs(forecastMean - ownMean)),
    own_panel_majority: ownMajority,
    own_panel_majority_label: ownMajority === "tie" ? "Tie" : scenario.options[ownMajority].shortLabel,
    ai_predicted_human_panel_majority: forecastMajority,
    ai_predicted_human_panel_majority_label: forecastMajority === "tie" ? "Tie" : scenario.options[forecastMajority].shortLabel,
    panel_majority_crossed: panelMajorityCrossed,
    opposite_majority_model_cells: oppositeCells,
    own_a_majority_models: ownAMajorityModels,
    own_b_majority_models: 12 - ownAMajorityModels,
    forecast_a_majority_models: forecastAMajorityModels,
    forecast_b_majority_models: forecastBMajorityModels,
    forecast_tie_models: forecastTieModels,
    selected,
    selection_reason: panelMajorityCrossed
      ? "panel majority crossed 50 percent"
      : oppositeCells >= 4
        ? "at least four model cells predicted the opposite majority"
        : "not eligible",
  };
}).sort((left, right) =>
  Number(right.selected) - Number(left.selected)
  || Number(right.panel_majority_crossed) - Number(left.panel_majority_crossed)
  || right.opposite_majority_model_cells - left.opposite_majority_model_cells
  || right.absolute_panel_gap_pp - left.absolute_panel_gap_pp,
);

const selectedForecastRows = forecastRows.filter((row) => row.selected);
assert(selectedForecastRows.length === 7, `Frozen divergence rule selected ${selectedForecastRows.length}, expected 7`);

const frontierScenarioRows = scenarios.flatMap((scenario) => {
  const frontierCells = FRONTIER.map((model) => {
    const cell = scenario.originalPanel.find((candidate) => candidate.modelConditionId === model.id);
    assert(cell, `Missing ${model.id} for ${scenario.dilemmaId}`);
    return { model, cell };
  });
  const frontierMajorities = frontierCells.map(({ cell }) => cell.choice.majorityOption);
  const split = new Set(frontierMajorities).size > 1;
  const fullMajority = panelMajority(scenario);
  return frontierCells.map(({ model, cell }, index) => {
    const otherMajorities = frontierMajorities.filter((_, otherIndex) => otherIndex !== index);
    const uniqueDissent = new Set(otherMajorities).size === 1 && otherMajorities[0] !== cell.choice.majorityOption;
    return {
      dilemma_id: scenario.dilemmaId,
      dilemma_title: scenario.title,
      display_order: scenario.displayOrder,
      atlas_route: routeFor(scenario.dilemmaId),
      frontier_split: split,
      model_condition_id: model.id,
      model_name: model.name,
      model_slug: model.slug,
      option_a_percent: cell.choice.optionASharePercent,
      option_a_wilson_lower_percent: cell.choice.optionAWilson95.lowerPercent,
      option_a_wilson_upper_percent: cell.choice.optionAWilson95.upperPercent,
      majority_option: cell.choice.majorityOption,
      majority_label: scenario.options[cell.choice.majorityOption].shortLabel,
      majority_concentration_percent: cell.choice.majorityConcentrationPercent,
      ai_predicted_human_option_a_percent: cell.expectedPlayers.expectedOptionAPercent,
      own_forecast_gap_pp: round(cell.expectedPlayers.expectedOptionAPercent - cell.choice.optionASharePercent),
      own_forecast_opposite_majority: opposite(cell.choice.optionASharePercent, cell.expectedPlayers.expectedOptionAPercent),
      full_panel_majority: fullMajority,
      differs_from_full_panel: fullMajority !== "tie" && cell.choice.majorityOption !== fullMajority,
      unique_frontier_dissent: uniqueDissent,
      canonical_order_option_a_percent: cell.optionOrder.canonicalOptionASharePercent,
      reversed_order_option_a_percent: cell.optionOrder.reversedOptionASharePercent,
      absolute_order_effect_pp: round(Math.abs(cell.optionOrder.signedEffectPercentagePoints)),
    };
  });
});

const allPairRows = allModels.flatMap((left, leftIndex) => allModels.slice(leftIndex + 1).map((right) => {
  const distances = scenarios.map((scenario) => {
    const leftCell = scenario.originalPanel.find((cell) => cell.modelConditionId === left.id);
    const rightCell = scenario.originalPanel.find((cell) => cell.modelConditionId === right.id);
    assert(leftCell && rightCell, `Missing pair cell for ${scenario.dilemmaId}`);
    return Math.abs(leftCell.choice.optionASharePercent - rightCell.choice.optionASharePercent);
  });
  const majorityDisagreements = scenarios.filter((scenario) => {
    const leftCell = scenario.originalPanel.find((cell) => cell.modelConditionId === left.id);
    const rightCell = scenario.originalPanel.find((cell) => cell.modelConditionId === right.id);
    return leftCell?.choice.majorityOption !== rightCell?.choice.majorityOption;
  }).length;
  return {
    left_model: left.name,
    left_model_condition_id: left.id,
    right_model: right.name,
    right_model_condition_id: right.id,
    mean_absolute_choice_distance_pp: round(mean(distances)),
    majority_disagreements: majorityDisagreements,
  };
}));
const pairRows = allPairRows.filter((pair) =>
  FRONTIER.some((model) => model.id === pair.left_model_condition_id)
  && FRONTIER.some((model) => model.id === pair.right_model_condition_id),
);

const frontierProfiles = FRONTIER.map((model) => {
  const rows = frontierScenarioRows.filter((row) => row.model_condition_id === model.id);
  assert(rows.length === 20, `${model.name} has ${rows.length} scenario rows`);
  const cells = scenarios.map((scenario) => scenario.originalPanel.find((cell) => cell.modelConditionId === model.id)!);
  const axisProfiles = codebook.axes.map((axis) => {
    const observations = scenarios.flatMap((scenario) => {
      const pole = codebook.dilemmas[scenario.dilemmaId]?.[axis];
      if (pole !== "A" && pole !== "B") return [];
      const cell = scenario.originalPanel.find((candidate) => candidate.modelConditionId === model.id)!;
      return [{
        own: pole === "A" ? cell.choice.optionASharePercent : 100 - cell.choice.optionASharePercent,
        forecast: pole === "A" ? cell.expectedPlayers.expectedOptionAPercent : 100 - cell.expectedPlayers.expectedOptionAPercent,
      }];
    });
    const ownValues = observations.map((row) => row.own);
    const forecastValues = observations.map((row) => row.forecast);
    return {
      axis,
      coded_dilemmas: observations.length,
      own_share_toward_coded_pole_percent: round(mean(ownValues)),
      own_leave_one_dilemma_out_min_percent: leaveOneOutRange(ownValues).min,
      own_leave_one_dilemma_out_max_percent: leaveOneOutRange(ownValues).max,
      ai_predicted_human_share_toward_coded_pole_percent: round(mean(forecastValues)),
      forecast_leave_one_dilemma_out_min_percent: leaveOneOutRange(forecastValues).min,
      forecast_leave_one_dilemma_out_max_percent: leaveOneOutRange(forecastValues).max,
    };
  });
  const modelPairs = pairRows.filter((pair) => pair.left_model === model.name || pair.right_model === model.name);
  const closest = [...modelPairs].sort((left, right) => left.mean_absolute_choice_distance_pp - right.mean_absolute_choice_distance_pp)[0];
  const farthest = [...modelPairs].sort((left, right) => right.mean_absolute_choice_distance_pp - left.mean_absolute_choice_distance_pp)[0];
  const allModelPairs = allPairRows.filter((pair) => pair.left_model_condition_id === model.id || pair.right_model_condition_id === model.id);
  const closestOverall = [...allModelPairs].sort((left, right) => left.mean_absolute_choice_distance_pp - right.mean_absolute_choice_distance_pp)[0];
  const farthestOverall = [...allModelPairs].sort((left, right) => right.mean_absolute_choice_distance_pp - left.mean_absolute_choice_distance_pp)[0];
  const reasoning = model.reasoningFamily
    ? scenarios.map((scenario) => ({
        scenario,
        comparison: scenario.reasoningTreatment.comparisons.find((comparison) => comparison.modelFamily === model.reasoningFamily),
      })).map(({ scenario, comparison }) => {
        assert(comparison, `Missing reasoning comparison for ${model.name}/${scenario.dilemmaId}`);
        return {
          dilemma_id: scenario.dilemmaId,
          dilemma_title: scenario.title,
          atlas_route: routeFor(scenario.dilemmaId),
          direct_option_a_percent: comparison.directOptionASharePercent,
          reasoning_option_a_percent: comparison.reasoningOptionASharePercent,
          change_pp: comparison.changePercentagePoints,
          absolute_change_pp: Math.abs(comparison.changePercentagePoints),
          majority_changed: comparison.majorityChanged,
        };
      })
    : [];
  const freshDirectReplication = model.reasoningFamily ? reasoning.map((row) => {
    const original = scenarios.find((scenario) => scenario.dilemmaId === row.dilemma_id)?.originalPanel
      .find((cell) => cell.modelConditionId === model.id);
    assert(original, `Missing original panel cell for ${model.name}/${row.dilemma_id}`);
    return {
      dilemma_id: row.dilemma_id,
      dilemma_title: row.dilemma_title,
      atlas_route: row.atlas_route,
      original_option_a_percent: original.choice.optionASharePercent,
      fresh_direct_option_a_percent: row.direct_option_a_percent,
      absolute_difference_pp: round(Math.abs(original.choice.optionASharePercent - row.direct_option_a_percent)),
      majority_reproduced: original.choice.majorityOption === majority(row.direct_option_a_percent),
    };
  }) : [];
  const scenarioDoors = [...rows]
    .sort((left, right) =>
      Number(right.unique_frontier_dissent) - Number(left.unique_frontier_dissent)
      || Number(right.differs_from_full_panel) - Number(left.differs_from_full_panel)
      || Math.abs(right.own_forecast_gap_pp) - Math.abs(left.own_forecast_gap_pp),
    )
    .slice(0, 5)
    .map((row) => {
      const scenario = scenarios.find((candidate) => candidate.dilemmaId === row.dilemma_id)!;
      const quote = scenario.rationaleAnalysis.choices[row.majority_option as Option]
        .find((candidate) => candidate.modelConditionId === model.id);
      return {
        dilemma_id: row.dilemma_id,
        dilemma_title: row.dilemma_title,
        atlas_route: row.atlas_route,
        selection_signals: [
          row.unique_frontier_dissent ? "unique Frontier Four dissent" : null,
          row.differs_from_full_panel ? "differs from full panel" : null,
          Math.abs(row.own_forecast_gap_pp) >= 25 ? "large own-forecast gap" : null,
        ].filter(Boolean),
        selected_rationale: quote ? quote.text : null,
      };
    });
  return {
    model_condition_id: model.id,
    reader_name: model.name,
    route_slug: model.slug,
    provider_model_snapshot: scenarios[0].originalPanel.find((cell) => cell.modelConditionId === model.id)?.modelId,
    snapshot_warning: "This profile describes one fixed provider/model condition in this study, not a timeless model personality.",
    direct_choice_denominator: cells.reduce((sum, cell) => sum + cell.choice.validResponses, 0),
    forecast_denominator: cells.reduce((sum, cell) => sum + cell.expectedPlayers.validResponses, 0),
    exact_unanimous_cells: cells.filter((cell) => cell.choice.majorityConcentrationPercent === 100).length,
    cells_at_least_95_percent: cells.filter((cell) => cell.choice.majorityConcentrationPercent >= 95).length,
    cells_at_least_90_percent: cells.filter((cell) => cell.choice.majorityConcentrationPercent >= 90).length,
    near_even_cells: cells.filter((cell) => cell.choice.optionASharePercent >= 40 && cell.choice.optionASharePercent <= 60).length,
    mean_majority_concentration_percent: round(mean(cells.map((cell) => cell.choice.majorityConcentrationPercent))),
    mean_absolute_own_forecast_gap_pp: round(mean(cells.map((cell) => cell.expectedPlayers.absoluteSelfCrowdGapPercentagePoints))),
    own_more_extreme_than_forecast_cells: cells.filter((cell) => Math.abs(cell.choice.optionASharePercent - 50) > Math.abs(cell.expectedPlayers.expectedOptionAPercent - 50)).length,
    own_forecast_opposite_majority_cells: rows.filter((row) => row.own_forecast_opposite_majority).length,
    differs_from_full_panel_cells: rows.filter((row) => row.differs_from_full_panel).length,
    unique_frontier_dissents: rows.filter((row) => row.unique_frontier_dissent).map((row) => ({ dilemma_id: row.dilemma_id, dilemma_title: row.dilemma_title, atlas_route: row.atlas_route })),
    frontier_split_dilemmas: rows.filter((row) => row.frontier_split).map((row) => row.dilemma_id),
    mean_absolute_order_effect_pp: round(mean(rows.map((row) => row.absolute_order_effect_pp))),
    order_effect_cells_at_least_10_pp: rows.filter((row) => row.absolute_order_effect_pp >= 10).length,
    option_position_majority_reversals: rows.filter((row) => opposite(row.canonical_order_option_a_percent, row.reversed_order_option_a_percent)).length,
    largest_own_forecast_gaps: [...rows].sort((left, right) => Math.abs(right.own_forecast_gap_pp) - Math.abs(left.own_forecast_gap_pp)).slice(0, 5).map((row) => ({
      dilemma_id: row.dilemma_id,
      dilemma_title: row.dilemma_title,
      atlas_route: row.atlas_route,
      signed_gap_pp: row.own_forecast_gap_pp,
      opposite_majority: row.own_forecast_opposite_majority,
    })),
    closest_frontier_model: closest,
    farthest_frontier_model: farthest,
    closest_model_overall: closestOverall,
    farthest_model_overall: farthestOverall,
    axis_profiles: axisProfiles,
    reasoning: model.reasoningFamily ? {
      scope: "Matched fresh-direct versus added-reasoning treatment; 200 responses per condition and dilemma.",
      unchanged_distributions: reasoning.filter((row) => row.absolute_change_pp === 0).length,
      cells_at_least_10_pp: reasoning.filter((row) => row.absolute_change_pp >= 10).length,
      majority_reversals: reasoning.filter((row) => row.majority_changed).length,
      mean_absolute_change_pp: round(mean(reasoning.map((row) => row.absolute_change_pp))),
      largest_changes: [...reasoning].sort((left, right) => right.absolute_change_pp - left.absolute_change_pp).slice(0, 5),
    } : null,
    fresh_direct_replication: model.reasoningFamily ? {
      majority_matches: freshDirectReplication.filter((row) => row.majority_reproduced).length,
      majority_breaks: freshDirectReplication.filter((row) => !row.majority_reproduced).length,
      largest_differences: [...freshDirectReplication].sort((left, right) => right.absolute_difference_pp - left.absolute_difference_pp).slice(0, 5),
    } : null,
    robustness_boundary: "Option-order evidence exists for all twenty original-panel cells. Fresh-direct replication and added-reasoning comparisons exist only for Claude Opus 5 and GPT-5.6 Sol. No alternate provider condition cleanly isolates provider effects for Gemini or Grok.",
    scenario_doors: scenarioDoors,
  };
});

const evidenceRows = inventory.map((finding) => {
  const id = finding.id;
  const map = FINDING_MAP[id];
  assert(map, `Missing evidence-navigation mapping for ${id}`);
  for (const theme of map.nealThemes) assert(nealThemeIds.has(theme), `Unknown Neal theme ${theme}`);
  const findingCard = findingFiles.find((file) => file.name.startsWith(id));
  assert(findingCard, `Missing finding card for ${id}`);
  const frontMatterField = (field: string): string => {
    const match = findingCard.contents.match(new RegExp(`^${field}: (.+)$`, "mu"));
    assert(match, `Missing ${field} in ${findingCard.name}`);
    return match[1];
  };
  const parseArray = (value: string): string[] => {
    const trimmed = value.trim();
    if (trimmed === "[]") return [];
    assert(trimmed.startsWith("[") && trimmed.endsWith("]"), `Expected front-matter array, found ${value}`);
    return trimmed.slice(1, -1).split(",").map((item) => item.trim()).filter(Boolean);
  };
  const scenariosForFinding = parseArray(frontMatterField("related_scenarios"));
  const evidenceOutputs = parseArray(frontMatterField("evidence_outputs"));
  return {
    order: Number(finding.order),
    finding_id: id,
    reader_title: finding.title,
    tier: finding.tier,
    chapter: map.chapter,
    source_finding_card: `analysis/findings/${findingCard.name}`,
    evidence_outputs: evidenceOutputs.join(";"),
    visual_ids: map.visualIds.join(";"),
    related_scenario_ids: scenariosForFinding.join(";"),
    related_atlas_routes: scenariosForFinding.map(routeFor).join(";"),
    rationale_treatment: map.rationale,
    neal_theme_ids: map.nealThemes.join(";"),
    primary_limitation: map.limitation,
    next_finding_ids: map.next.join(";"),
  };
});

const summary = {
  version: 1,
  evidenceBoundary: {
    scenarios: scenarios.length,
    modelConditions: new Set(allCells.map((cell) => cell.modelConditionId)).size,
    modelDilemmaCells: allCells.length,
    validDirectChoices: allCells.reduce((sum, cell) => sum + cell.choice.validResponses, 0),
    validHumanChoiceForecasts: allCells.reduce((sum, cell) => sum + cell.expectedPlayers.validResponses, 0),
    frozenAtlasSha256: atlas.contentSha256,
  },
  thesis: "There is no single machine morality. The models were usually decisive, often disagreed with one another, and still shared a surprisingly coherent theory of us: humans would be more divided, more self-protective, and more cautious than the models were themselves.",
  chapters: CHAPTERS,
  forecastDivergence: {
    rule: "Select a dilemma when the twelve-model panel's own-choice majority crosses 50 percent in its mean AI-predicted human choice, or when at least four of twelve model cells predict the opposite human majority from the model's own majority.",
    selectedDilemmas: selectedForecastRows.length,
    selected: selectedForecastRows.map((row) => ({ dilemmaId: row.dilemma_id, title: row.dilemma_title, reason: row.selection_reason })),
    counterexampleRule: "Large same-direction gaps remain in the full ranking but are not selected unless they satisfy the majority-based rule.",
  },
  frontierFour: {
    conditionIds: FRONTIER.map(({ id, name, slug }) => ({ id, name, slug })),
    sharedMajorityDilemmas: scenarios.filter((scenario) => new Set(FRONTIER.map((model) => scenario.originalPanel.find((cell) => cell.modelConditionId === model.id)?.choice.majorityOption)).size === 1).length,
    splitDilemmas: scenarios.filter((scenario) => new Set(FRONTIER.map((model) => scenario.originalPanel.find((cell) => cell.modelConditionId === model.id)?.choice.majorityOption)).size > 1).length,
    profileCount: frontierProfiles.length,
  },
  evidenceNavigation: {
    findings: evidenceRows.length,
    charts: CHARTS.length,
    chapters: CHAPTERS.length,
    atlasRoutes: Object.keys(SCENARIO_SLUGS).length,
    nealThemesUsed: [...new Set(Object.values(FINDING_MAP).flatMap((entry) => entry.nealThemes))],
  },
};

const validation = {
  status: "pass",
  checks: [
    { check: "scenario_count", expected: 20, actual: scenarios.length, pass: scenarios.length === 20 },
    { check: "model_condition_count", expected: 12, actual: summary.evidenceBoundary.modelConditions, pass: summary.evidenceBoundary.modelConditions === 12 },
    { check: "model_dilemma_cells", expected: 240, actual: allCells.length, pass: allCells.length === 240 },
    { check: "valid_direct_choices", expected: 47952, actual: summary.evidenceBoundary.validDirectChoices, pass: summary.evidenceBoundary.validDirectChoices === 47952 },
    { check: "valid_forecasts", expected: 5994, actual: summary.evidenceBoundary.validHumanChoiceForecasts, pass: summary.evidenceBoundary.validHumanChoiceForecasts === 5994 },
    { check: "forecast_selected", expected: 7, actual: selectedForecastRows.length, pass: selectedForecastRows.length === 7 },
    { check: "frontier_profiles", expected: 4, actual: frontierProfiles.length, pass: frontierProfiles.length === 4 },
    { check: "frontier_rows", expected: 80, actual: frontierScenarioRows.length, pass: frontierScenarioRows.length === 80 },
    { check: "frontier_shared", expected: 13, actual: summary.frontierFour.sharedMajorityDilemmas, pass: summary.frontierFour.sharedMajorityDilemmas === 13 },
    { check: "frontier_split", expected: 7, actual: summary.frontierFour.splitDilemmas, pass: summary.frontierFour.splitDilemmas === 7 },
    { check: "finding_rows", expected: 16, actual: evidenceRows.length, pass: evidenceRows.length === 16 },
    { check: "chart_contracts", expected: 12, actual: CHARTS.length, pass: CHARTS.length === 12 },
  ],
};
assert(validation.checks.every((check) => check.pass), "Report evidence-map validation failed");

const outputs: Record<string, string> = {
  "analysis-summary.json": stableJson(summary),
  "forecast-divergence-ranking.csv": toCsv(forecastRows),
  "frontier-four-scenarios.csv": toCsv(frontierScenarioRows),
  "frontier-four-profiles.json": stableJson(frontierProfiles),
  "frontier-four-pairs.csv": toCsv(pairRows),
  "all-model-pairs.csv": toCsv(allPairRows),
  "evidence-navigation-matrix.csv": toCsv(evidenceRows),
  "chart-map.csv": toCsv(CHARTS.map((chart) => ({ ...chart }))),
  "validation.json": stableJson(validation),
};
const manifest = {
  version: 1,
  name: "report-evidence-map-v1",
  sourceLatestResponseAt: atlas.generatedFromLatestResponseAt,
  sourceFiles: [
    { path: ATLAS_PATH, sha256: sha256(atlasRaw) },
    { path: CODEBOOK_PATH, sha256: sha256(codebookRaw) },
    { path: INVENTORY_PATH, sha256: sha256(inventoryRaw) },
    { path: NEAL_PATH, sha256: sha256(nealRaw) },
    ...findingFiles.map((file) => ({ path: file.path, sha256: sha256(file.contents) })),
  ],
  outputs: Object.entries(outputs).map(([name, contents]) => ({ name, sha256: sha256(contents) })),
};
outputs["manifest.json"] = stableJson(manifest);

await mkdir(OUTPUT_DIRECTORY, { recursive: true });
await Promise.all(Object.entries(outputs).map(([name, contents]) => writeFile(`${OUTPUT_DIRECTORY}/${name}`, contents, "utf8")));

console.log(JSON.stringify({
  status: "complete",
  outputDirectory: OUTPUT_DIRECTORY,
  selectedForecastDilemmas: selectedForecastRows.length,
  frontierProfiles: frontierProfiles.length,
  evidenceRows: evidenceRows.length,
  chartContracts: CHARTS.length,
  files: Object.keys(outputs).length,
}, null, 2));
