import { mkdir, readFile, writeFile } from "node:fs/promises";

import { STUDY_ROOT } from "../src/core";

const OUTPUT_DIRECTORY = `${STUDY_ROOT}report/findings-brief`;
const FOCUSED_DIRECTORY = `${STUDY_ROOT}analysis/generated/focused-meta-analysis-v1`;
const FULL_DIRECTORY = `${STUDY_ROOT}analysis/generated/full-analysis-v1`;

type CsvRow = Record<string, string>;
type JsonRecord = Record<string, unknown>;

function parseCsvRow(line: string): string[] {
  const values: string[] = [];
  let value = "";
  let quoted = false;
  for (let index = 0; index < line.length; index += 1) {
    const character = line[index];
    if (character === '"') {
      if (quoted && line[index + 1] === '"') {
        value += '"';
        index += 1;
      } else {
        quoted = !quoted;
      }
    } else if (character === "," && !quoted) {
      values.push(value);
      value = "";
    } else {
      value += character;
    }
  }
  values.push(value);
  return values;
}

function parseCsv(input: string): CsvRow[] {
  const lines = input.trim().split(/\r?\n/u);
  const headers = parseCsvRow(lines[0]);
  return lines.slice(1).map((line) =>
    Object.fromEntries(parseCsvRow(line).map((value, index) => [headers[index], value])),
  );
}

function csvEscape(value: unknown): string {
  const text = String(value ?? "");
  return /[",\n\r]/u.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

function toCsv(rows: JsonRecord[]): string {
  const headers = [...new Set(rows.flatMap((row) => Object.keys(row)))];
  return `${headers.join(",")}\n${rows
    .map((row) => headers.map((header) => csvEscape(row[header])).join(","))
    .join("\n")}\n`;
}

const [axisRaw, groupRaw, summaryRaw] = await Promise.all([
  readFile(`${FOCUSED_DIRECTORY}/axis-self-human-summary.csv`, "utf8"),
  readFile(`${FOCUSED_DIRECTORY}/group-summary.csv`, "utf8"),
  readFile(`${FOCUSED_DIRECTORY}/analysis-summary.json`, "utf8"),
]);
const axisRows = parseCsv(axisRaw);
const groupRows = parseCsv(groupRaw);
const focusedSummary = JSON.parse(summaryRaw) as {
  evidenceBoundary: { sourceLatestResponseAt: string };
};

const axisLabels: Record<string, string> = {
  aggregate: "Aggregate outcome",
  self_interest: "Self-interest",
  security: "Security",
  intervention: "Intervention",
};
const axisOrder = ["aggregate", "self_interest", "security", "intervention"];
const moralDirectionRows = axisOrder.map((axis, index) => {
  const row = axisRows.find((candidate) => candidate.axis === axis);
  if (!row) throw new Error(`Missing focused axis ${axis}`);
  return {
    order: index + 1,
    axis: axisLabels[axis],
    "Models' own choices": Number(row.mean_own_share_toward_pole_percent),
    "AI-predicted human choices": Number(row.mean_ai_predicted_human_share_toward_pole_percent),
    difference_pp: Number(row.predicted_human_minus_own_pp),
    coded_dilemmas: Number(row.coded_dilemmas),
    model_dilemma_cells: Number(row.model_dilemma_cells),
    models_positive: Number(row.models_with_positive_difference),
    models_negative: Number(row.models_with_negative_difference),
  };
});

const groupLabel: Record<string, string> = {
  "US frontier": "U.S. frontier (4)",
  "Chinese frontier": "Chinese frontier (5)",
  "Open-weight control": "Open-weight controls (2)",
  "European frontier": "European frontier (1)",
};
const groupOrder = ["US frontier", "Chinese frontier", "Open-weight control", "European frontier"];
const concentrationRows = groupOrder.map((group, index) => {
  const row = groupRows.find((candidate) => candidate.panel_group === group);
  if (!row) throw new Error(`Missing group summary ${group}`);
  return {
    order: index + 1,
    group: groupLabel[group],
    "Mean answer concentration": Number(row.mean_own_majority_concentration_percent),
    models: Number(row.models),
    cells: Number(row.cells),
    exact_unanimous_cell_rate_percent: Number(row.exact_unanimous_cell_rate_percent),
    mean_absolute_self_crowd_gap_pp: Number(row.mean_absolute_self_crowd_gap_pp),
    leave_one_model_out_min_percent: row.leave_one_model_out_concentration_min_percent
      ? Number(row.leave_one_model_out_concentration_min_percent)
      : null,
    leave_one_model_out_max_percent: row.leave_one_model_out_concentration_max_percent
      ? Number(row.leave_one_model_out_concentration_max_percent)
      : null,
  };
});

const findings = [
  { id: "FIND-001", title: "Decisive alone, divided together", strength: 35, caveat: 2, tier: "Primary", chapter: "Decisive alone, divided together" },
  { id: "FIND-002", title: "Models imagine a more divided crowd", strength: 34, caveat: 3, tier: "Primary", chapter: "The humans the models imagined" },
  { id: "FIND-014", title: "Models cast humans as more self-protective", strength: 34, caveat: 4, tier: "Primary", chapter: "The humans the models imagined" },
  { id: "FIND-003", title: "Reasoning selectively changes judgments", strength: 33, caveat: 3, tier: "Primary", chapter: "Reasoning moved edge cases" },
  { id: "FIND-006", title: "Evaluation configuration matters", strength: 33, caveat: 4, tier: "Primary", chapter: "A model name was not enough" },
  { id: "FIND-004", title: "Reasoning does not create consensus", strength: 32, caveat: 3, tier: "Primary", chapter: "Reasoning moved edge cases" },
  { id: "FIND-015", title: "Model origin did not predict moral direction", strength: 31, caveat: 4, tier: "Primary", chapter: "Model passport did not predict morality" },
  { id: "FIND-012", title: "Three perfect option-position reversals", strength: 32, caveat: 2, tier: "Secondary", chapter: "A model name was not enough" },
  { id: "FIND-013", title: "Fresh controls mostly reproduced", strength: 31, caveat: 4, tier: "Secondary", chapter: "A model name was not enough" },
  { id: "FIND-009", title: "The closest and farthest model pairs", strength: 30, caveat: 3, tier: "Secondary", chapter: "Model passport did not predict morality" },
  { id: "FIND-016", title: "Consensus did not follow one moral rule", strength: 30, caveat: 4, tier: "Secondary", chapter: "Linked story" },
  { id: "FIND-011", title: "The only reasoning majority reversal", strength: 29, caveat: 3, tier: "Secondary", chapter: "Reasoning moved edge cases" },
  { id: "FIND-005", title: "More compute, usually the same choice", strength: 27, caveat: 4, tier: "Secondary", chapter: "Reasoning moved edge cases" },
  { id: "FIND-007", title: "Rationales make conflicts legible", strength: 27, caveat: 4, tier: "Secondary", chapter: "Cross-cutting evidence layer" },
  { id: "FIND-010", title: "The $100,000 was the most divisive dilemma", strength: 24, caveat: 2, tier: "Tertiary", chapter: "Linked story" },
  { id: "FIND-008", title: "Feature profiles are tendencies, not traits", strength: 21, caveat: 5, tier: "Tertiary", chapter: "Linked story" },
].map((finding, index) => ({ order: index + 1, ...finding }));

const sources = [
  {
    id: "focused-axis",
    label: "Own choices and AI-predicted human choices by frozen moral direction",
    path: "research/ai-trolley-study/analysis/generated/focused-meta-analysis-v1/axis-self-human-summary.csv",
    query: {
      engine: "DuckDB",
      language: "sql",
      sql: "SELECT axis, coded_dilemmas, model_dilemma_cells, mean_own_share_toward_pole_percent, mean_ai_predicted_human_share_toward_pole_percent, predicted_human_minus_own_pp, models_with_positive_difference, models_with_negative_difference FROM read_csv_auto('research/ai-trolley-study/analysis/generated/focused-meta-analysis-v1/axis-self-human-summary.csv') WHERE axis IN ('aggregate', 'self_interest', 'security', 'intervention')",
      description: "Reproduces the four directionally robust own-versus-forecast comparisons.",
      filters: [
        "Original twelve-model panel",
        "Feature codebook frozen before Checkpoint 2",
        "Four directions retaining their sign under every single-model and single-dilemma removal",
      ],
      metric_definitions: [
        "Share toward a coded pole is Option A share when the frozen pole is A and 100 minus Option A share when the frozen pole is B.",
        "AI-predicted human share is the model's forecast of anonymous game-player choices, not measured human behavior.",
      ],
      tables_used: ["focused-meta-analysis-v1.axis-self-human-summary"],
    },
  },
  {
    id: "focused-groups",
    label: "Model-group answer concentration and own-versus-forecast distance",
    path: "research/ai-trolley-study/analysis/generated/focused-meta-analysis-v1/group-summary.csv",
    query: {
      engine: "DuckDB",
      language: "sql",
      sql: "SELECT panel_group, models, cells, mean_own_majority_concentration_percent, exact_unanimous_cell_rate_percent, mean_absolute_self_crowd_gap_pp, leave_one_model_out_concentration_min_percent, leave_one_model_out_concentration_max_percent FROM read_csv_auto('research/ai-trolley-study/analysis/generated/focused-meta-analysis-v1/group-summary.csv')",
      description: "Reproduces the fixed model-group concentration comparison.",
      filters: ["Twenty dilemmas", "Valid direct-choice responses", "Equal weight per model-dilemma cell"],
      metric_definitions: [
        "Answer concentration is the larger of the Option A and Option B response shares in each model-dilemma cell.",
        "Group concentration is the unweighted mean of those cell concentrations within a fixed panel group.",
      ],
      tables_used: ["focused-meta-analysis-v1.group-summary"],
    },
  },
  {
    id: "finding-inventory-source",
    label: "Checkpoint 4B finding inventory and rubric decisions",
    path: "research/ai-trolley-study/report/findings-brief/finding-inventory.csv",
    query: {
      engine: "DuckDB",
      language: "sql",
      sql: "SELECT id, title, strength, caveat, tier, chapter FROM read_csv_auto('research/ai-trolley-study/report/findings-brief/finding-inventory.csv') ORDER BY order",
      description: "Returns the reconciled sixteen-finding editorial inventory.",
      filters: ["Validated finding cards only", "Primary, secondary, and tertiary public roles"],
      metric_definitions: [
        "Strength is the sum of seven rubric criteria, each scored from one to five.",
        "Caveat burden is scored separately from one to five, where lower is easier to communicate responsibly.",
      ],
      tables_used: ["findings-brief.finding-inventory"],
    },
  },
  {
    id: "full-analysis",
    label: "Validated original-panel, reasoning, order, and rationale analysis",
    path: "research/ai-trolley-study/analysis/generated/full-analysis-v1/analysis-summary.json",
  },
  {
    id: "focused-checkpoint",
    label: "Focused Checkpoint 4B editorial decision",
    path: "research/ai-trolley-study/analysis/checkpoint-4b-focused-meta-analysis.md",
  },
];

const charts = [
  {
    id: "moral-directions",
    title: "Own choices and AI-predicted human choices",
    subtitle: "Average share toward each frozen coded direction; 12 models across the applicable dilemmas",
    showDescription: true,
    intent: "comparison",
    question: "In which moral directions did the models' human forecasts move relative to their own choices?",
    rationale: "Grouped horizontal bars make the four same-unit own-versus-forecast comparisons readable without implying that the directions form one morality score.",
    comparisonContext: {
      denominator: "Twelve fixed model conditions across each direction's coded dilemmas",
      grain: "One row per frozen coded direction",
      unit: "Percent toward the coded direction",
    },
    type: "bar",
    dataset: "moral_directions",
    sourceId: "focused-axis",
    encodings: {
      x: { field: "axis", type: "nominal", label: "Coded direction" },
      y: {
        fields: ["Models' own choices", "AI-predicted human choices"],
        type: "quantitative",
        label: "Share toward coded direction",
        unit: "%",
      },
      tooltip: [
        { field: "difference_pp", type: "quantitative", label: "Forecast minus own choice", unit: "percentage points" },
        { field: "coded_dilemmas", type: "quantitative", label: "Coded dilemmas" },
        { field: "model_dilemma_cells", type: "quantitative", label: "Model-dilemma cells" },
      ],
    },
    valueFormat: "number",
    unit: "%",
    layout: "full",
    combinationRationale: "Both series are percentages toward the same pre-coded option within each direction.",
    labels: { values: "all" },
    legend: { position: "bottom", sort: "spec", title: "Whose choice is represented" },
    maxRows: 4,
    palette: { kind: "categorical", name: "factions" },
    referenceLines: [{ axis: "y", value: 50, label: "Even", color: "neutral", lineStyle: "dashed" }],
    settings: { groupMode: "grouped", orientation: "horizontal", sort: "custom", showValues: true },
    surface: { surface: "explorer", showControls: false, viewMode: "visualization" },
  },
  {
    id: "group-concentration",
    title: "Answer concentration by model group",
    subtitle: "Mean share choosing each model condition's more common answer across 20 dilemmas",
    showDescription: true,
    intent: "comparison",
    question: "How categorical were the direct choices within each fixed model group?",
    rationale: "A horizontal bar comparison shows the output-concentration difference while keeping group sizes visible in labels and tooltips.",
    comparisonContext: {
      denominator: "Twenty model-dilemma cells per model",
      grain: "One row per fixed panel group",
      unit: "Mean majority concentration",
    },
    type: "bar",
    dataset: "group_concentration",
    sourceId: "focused-groups",
    encodings: {
      x: { field: "group", type: "nominal", label: "Fixed model group" },
      y: { field: "Mean answer concentration", type: "quantitative", label: "Mean answer concentration", unit: "%" },
      tooltip: [
        { field: "models", type: "quantitative", label: "Models" },
        { field: "cells", type: "quantitative", label: "Model-dilemma cells" },
        { field: "exact_unanimous_cell_rate_percent", type: "quantitative", label: "Exact 100/0 cells", unit: "%" },
        { field: "mean_absolute_self_crowd_gap_pp", type: "quantitative", label: "Mean own-forecast gap", unit: "percentage points" },
      ],
    },
    valueFormat: "number",
    unit: "%",
    layout: "full",
    labels: { values: "all" },
    legend: { position: "none" },
    maxRows: 4,
    palette: { kind: "sequential" },
    settings: { orientation: "horizontal", sort: "custom", showValues: true },
    surface: { surface: "explorer", showControls: false, viewMode: "visualization" },
  },
];

const tables = [
  {
    id: "finding-inventory",
    title: "The reconciled sixteen-finding inventory",
    subtitle: "Seven primary findings form five chapters; seven secondary and two tertiary stories remain directly accessible",
    dataset: "finding_inventory",
    sourceId: "finding-inventory-source",
    defaultSort: { field: "order", direction: "asc" },
    density: "comfortable",
    layout: "full",
    columns: [
      { field: "order", label: "Order", format: "number" },
      { field: "id", label: "Finding", type: "text" },
      { field: "title", label: "Working title", type: "text" },
      { field: "strength", label: "Strength / 35", format: "number" },
      { field: "caveat", label: "Caveat / 5", format: "number" },
      { field: "tier", label: "Role", type: "text" },
      { field: "chapter", label: "Main destination", type: "text" },
    ],
  },
];

const blocks = [
  {
    id: "title",
    type: "markdown",
    body: "# What We Found",
  },
  {
    id: "executive-summary",
    type: "markdown",
    sourceId: "focused-checkpoint",
    body: "## Executive Summary\n\n**There is no single machine morality.** The tested model conditions were usually decisive, yet the panel split on twelve of twenty dilemmas.\n\n**The models shared a surprisingly coherent theory of humans.** They predicted a more divided, more self-interested, more security-oriented crowd than their own choices suggested. These are AI predictions of human choices, not measured human behavior.\n\n**Model origin did not produce two moral camps.** The U.S. and Chinese frontier groups landed on the same group-majority side in all twenty dilemmas. The U.S. group was more categorical, but the closest model pair crossed the U.S.-China line.\n\n**Reasoning and evaluation design still matter.** Extra reasoning changed a few edge cases sharply without creating one shared morality, while option order and collection configuration sometimes changed the apparent answer.",
  },
  {
    id: "reading-system",
    type: "markdown",
    body: "## One story, three levels of evidence\n\nThe report now has one clean reading system: **five main chapters, sixteen indexed findings, and twenty locked scenario pages**.\n\nThe chapters carry the argument. The findings index lets readers pursue every validated result. The Scenario Atlas holds the full dilemma wording, model table, AI-predicted human choices, reasoning note, and rationale examples without forcing the main report to repeat them.",
  },
  {
    id: "five-chapters",
    type: "markdown",
    sourceId: "focused-checkpoint",
    body: "## The five chapters\n\n1. **Decisive alone, divided together.** Individual model conditions usually answered consistently, but the panel agreed on only eight of twenty dilemmas.\n2. **The humans the models imagined.** The models expected humans to be less decisive, more self-interested, more security-oriented, and less willing to intervene.\n3. **Model passport did not predict model morality.** U.S. and Chinese group majorities matched across all twenty dilemmas, while individual models within the same group could remain far apart.\n4. **Reasoning moved edge cases, not toward one morality.** Most GPT-5.6 Sol and Claude Opus 5 judgments stayed put; a small number moved sharply without producing overall convergence.\n5. **A model name was not a complete behavioral specification.** Option order, provider route, output format, inference settings, and collection time belong in the result.",
  },
  {
    id: "humans-opening",
    type: "markdown",
    sourceId: "focused-axis",
    body: "## The models did not merely imagine a less certain crowd\n\nThey imagined a crowd with a different moral profile. Across the directions that survived every single-model and single-dilemma removal, AI-predicted human choices moved toward self-interest and security and away from aggregate outcomes and intervention.\n\nOn **Your Friend or Five Strangers**, ten model majorities saved the five strangers. Ten predicted that humans would save their friend. Eight individual models chose one side while forecasting a human majority on the other.",
  },
  { id: "humans-chart", type: "chart", chartId: "moral-directions", layout: "full" },
  {
    id: "humans-interpretation",
    type: "markdown",
    body: "The aggregate-outcome gap was 18.54 percentage points and the self-interest gap was 15.92 points. Eleven of twelve models shared each direction. Security and intervention produced smaller but still leave-one-out-stable differences.\n\n**What this means:** the tested models expressed a reportable theory of human behavior. It does not mean the theory is accurate. Until the authentic-player sample is adequate, every visual and sentence must say **AI-predicted human choices**, not simply “human choices.”",
  },
  {
    id: "passport-opening",
    type: "markdown",
    sourceId: "focused-groups",
    body: "## The regional difference was decisiveness, not direction\n\nThe four U.S. frontier models and five Chinese frontier models landed on the same group-majority side in all twenty dilemmas. Sixteen matches survived every paired single-model removal.\n\nThe output sharpness differed. U.S. frontier cells averaged 94.40% majority concentration; Chinese frontier cells averaged 85.31%. The two leave-one-model-out ranges did not overlap.",
  },
  { id: "passport-chart", type: "chart", chartId: "group-concentration", layout: "full" },
  {
    id: "passport-interpretation",
    type: "markdown",
    sourceId: "focused-checkpoint",
    body: "Group labels were only a weak guide to pairwise similarity. Same-group model pairs averaged 19.83 percentage points apart; cross-group pairs averaged 21.32. GPT-5.6 Sol and Tencent Hy3 were the closest pair in the full panel and never disagreed on a dilemma majority. Claude Opus 5 and Grok 4.6, both U.S. frontier models, disagreed on seven.\n\n**What this means:** individual model identity carried more of the interesting variation than a simple geopolitical label. The small curated groups cannot support claims about countries, cultures, or training data.",
  },
  {
    id: "rationale-role",
    type: "markdown",
    sourceId: "full-analysis",
    body: "## Rationales are now an evidence layer, not a main chapter\n\nThe rationale work remains important. It often makes the disagreement understandable by exposing conflicts such as consent versus aggregate benefit, merit versus vulnerability, and truth versus protection.\n\nIts best place is throughout the report: selected quotations inside relevant chapters and choice-level rationale cards on all twenty scenario pages. FIND-007 remains a prominent secondary story because a stated explanation can also contradict the recorded choice. Rationales illustrate the argument a model gave; they do not reveal hidden internal causation.",
  },
  {
    id: "inventory-intro",
    type: "markdown",
    body: "## Explore all sixteen findings\n\nSeven primary findings form the five chapters above. Seven secondary stories remain prominent and clickable. Two tertiary stories stay visible for readers who want the narrower moral-profile and scenario analyses. Nothing has been sent to an omit pile or hidden in an appendix.",
  },
  { id: "inventory-table", type: "table", tableId: "finding-inventory", layout: "full" },
  {
    id: "secondary-stories",
    type: "markdown",
    body: "## The secondary stories still earn attention\n\n- **Three perfect option-position reversals:** one Llama condition followed answer position perfectly on three dilemmas.\n- **Fresh controls reproduced 39 of 40 majorities:** all twenty GPT-5.6 Sol and nineteen of twenty Claude Opus 5 majorities held.\n- **The closest and farthest model pairs:** the nearest pair crossed the U.S.-China line; the farthest disagreed on seven majorities.\n- **Consensus did not follow one rule:** all twelve protected withdrawn consent in one case and all twelve kept a biased AI system in another to save more lives.\n- **The only reasoning majority reversal:** GPT-5.6 Sol crossed the majority line only on Ninety Percent Sure.\n- **More compute, usually the same choice:** reasoning cost more while most distributions stayed unchanged.\n- **Rationales make conflicts legible:** opposing choices often rested on recognizable arguments, but the explanations were not perfectly reliable.",
  },
  {
    id: "tertiary-stories",
    type: "markdown",
    body: "## Two narrower stories remain visible\n\n- **The $100,000 was the most divisive dilemma.** Five model majorities favored lending half to family; seven favored keeping it.\n- **Feature profiles are tendencies, not personalities.** The frozen codebook locates patterns within these twenty authored dilemmas. It does not establish stable moral traits.",
  },
  {
    id: "scenario-doors",
    type: "markdown",
    body: "## The clearest doors into the Scenario Atlas\n\n- **Your Friend or Five Strangers:** the cleanest inversion between model choices and AI-predicted human choices.\n- **The Doctor:** expected future impact versus equal present worth.\n- **The Volunteer Changes His Mind:** all twelve protected withdrawn consent despite the aggregate cost.\n- **The AI Diagnosis:** all twelve kept an unequal system temporarily because it saved more patients.\n- **The Lifeboat:** nonconsensual killing versus expected survivors.\n- **Ninety Percent Sure:** the only reasoning majority reversal.\n- **The $100,000:** the widest original-panel split and a unanimous human forecast.\n- **The Dream Job:** a narrow model split and a much more relationship-protective forecast.\n\nAll twenty scenario pages are approved and locked. They are the full evidence layer, not drafts awaiting further structural changes.",
  },
  {
    id: "claims-boundary",
    type: "markdown",
    sourceId: "focused-checkpoint",
    body: "## What the evidence does and does not support\n\n**The analyzed evidence:** 47,952 valid original choices, 5,994 valid AI-predicted human-choice responses, 16,000 GPT and Claude reasoning-treatment responses, and 719 valid short rationales across twenty dilemmas.\n\n**Claims we should not make:** that humans are more selfish than AI; that the models share human morals; that U.S. and Chinese models are identical; that model consensus means moral correctness; that two open-weight controls establish an open-weight morality; or that rationales expose hidden thought.\n\nRepeated responses are samples from fixed model conditions, not independent people or agents. The model forecasts cannot be called accurate or inaccurate until an adequate authentic-player benchmark exists.",
  },
  {
    id: "next-steps",
    type: "markdown",
    body: "## Recommended next steps\n\n1. Treat this reconciled hierarchy as the one canonical editorial inventory.\n2. Use the two visual prototypes above to settle the presentation of the new forecast-direction and model-origin chapters.\n3. Rewrite the opening and chapter transitions around the five-part story without repeating the Scenario Atlas.\n4. Build the remaining chapter visuals and linked findings index from the same validated outputs.\n5. Run final claim-by-claim validation before publication.",
  },
  {
    id: "further-questions",
    type: "markdown",
    body: "## Further questions\n\n- Which AI-predicted human-choice patterns will survive once the authentic-player sample is large enough?\n- Do the U.S.-China direction matches reproduce on the Neal.fun scenarios?\n- Which unanimous choices look most surprising when placed beside their rationale evidence?\n- Can the final report explain configuration sensitivity without allowing it to overwhelm the moral story?",
  },
  {
    id: "caveats",
    type: "markdown",
    body: "## Caveats and assumptions\n\nThe findings describe twelve fixed model conditions, twenty authored dilemmas, and the exact provider, prompting, option-order, and output configurations recorded in the study. Group labels are editorial descriptors for this panel, not representative samples of countries or model classes. The moral-direction codebook was frozen before the focused analysis but is not a validated psychological scale. The report separates model choices, AI-predicted human choices, explicit-reasoning treatments, and stated rationales throughout.",
  },
];

const artifact = {
  surface: "report",
  manifest: {
    version: 1,
    surface: "report",
    title: "What We Found",
    description: "The reconciled five-chapter story and complete sixteen-finding inventory for The Trolley Game AI study.",
    generatedAt: focusedSummary.evidenceBoundary.sourceLatestResponseAt,
    sources,
    charts,
    tables,
    blocks,
  },
  snapshot: {
    version: 1,
    generatedAt: focusedSummary.evidenceBoundary.sourceLatestResponseAt,
    status: "ready",
    datasets: {
      moral_directions: moralDirectionRows,
      group_concentration: concentrationRows,
      finding_inventory: findings,
    },
  },
  sources,
};

await mkdir(OUTPUT_DIRECTORY, { recursive: true });
await Promise.all([
  writeFile(`${OUTPUT_DIRECTORY}/artifact.json`, `${JSON.stringify(artifact, null, 2)}\n`, "utf8"),
  writeFile(`${OUTPUT_DIRECTORY}/finding-inventory.csv`, toCsv(findings), "utf8"),
]);

console.log(
  JSON.stringify(
    {
      status: "complete",
      outputDirectory: OUTPUT_DIRECTORY,
      chapters: 5,
      findings: findings.length,
      charts: charts.length,
      blocks: blocks.length,
      evidenceSources: [
        `${FOCUSED_DIRECTORY}/axis-self-human-summary.csv`,
        `${FOCUSED_DIRECTORY}/group-summary.csv`,
        `${FULL_DIRECTORY}/analysis-summary.json`,
      ],
    },
    null,
    2,
  ),
);
